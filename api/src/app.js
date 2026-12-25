// CUI Campus Resource Booking Service API, Variant 0: lab equipment (A) and loans (B).
// Contract from the lab final paper, rules from the midterm:
//  - students read equipment and create / read their own loans
//  - staff list all loans and move a loan forward: pending -> confirmed -> completed, or cancelled
//  - asking for more units than are left returns 409
import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { users } from './seed.js';
import { withState, storeKind, resetState } from './store.js';

const SECRET = process.env.JWT_SECRET || 'dev-only-secret-change-me';
const startedAt = Date.now();

class ApiError extends Error {
  constructor(status, code, message, details = []) { super(message); Object.assign(this, { status, code, details }); }
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '20kb' }));

// correlation id: reuse the caller's (the Next.js app forwards its own), or make one
app.use((req, res, next) => {
  const incoming = req.get('x-correlation-id');
  req.id = incoming && /^[A-Za-z0-9._-]{1,64}$/.test(incoming) ? incoming : crypto.randomUUID();
  res.set('x-correlation-id', req.id);
  next();
});

// ---------- auth ----------
function auth(...roles) {
  return (req, res, next) => {
    const header = req.get('authorization') || '';
    if (!header.startsWith('Bearer ')) return next(new ApiError(401, 'UNAUTHORIZED', 'Log in first'));
    try {
      const p = jwt.verify(header.slice(7), SECRET);
      req.user = { id: p.sub, username: p.username, role: p.role };
    } catch (e) {
      return next(new ApiError(401, e.name === 'TokenExpiredError' ? 'TOKEN_EXPIRED' : 'INVALID_TOKEN', 'Your session is no longer valid, log in again'));
    }
    if (roles.length && !roles.includes(req.user.role)) return next(new ApiError(403, 'FORBIDDEN', `Only ${roles.join(' or ')} can do this`));
    next();
  };
}

app.post('/api/v1/auth/login', async (req, res) => {
  const { username, password } = req.body ?? {};
  if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
    throw new ApiError(422, 'VALIDATION_FAILED', 'Username and password are required');
  }
  const user = users.find(u => u.username === username.trim().toLowerCase());
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new ApiError(401, 'INVALID_CREDENTIALS', 'Wrong username or password');
  }
  const accessToken = jwt.sign({ sub: user.id, username: user.username, role: user.role }, SECRET, { expiresIn: '8h' });
  res.json({ accessToken, user: { id: user.id, username: user.username, name: user.name, role: user.role } });
});

// ---------- resources (A: lab equipment) ----------
app.get('/api/v1/resources', async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 6));
  const q = String(req.query.q ?? '').trim().toLowerCase();
  const all = await withState(s => s.resources);
  const hits = q ? all.filter(r => `${r.name} ${r.category} ${r.location}`.toLowerCase().includes(q)) : all;
  const totalPages = Math.max(1, Math.ceil(hits.length / limit));
  res.set('Cache-Control', 'public, max-age=30');           // browsing A is the most frequent read (midterm rule 6)
  res.json({ data: hits.slice((page - 1) * limit, page * limit), meta: { page, limit, total: hits.length, totalPages } });
});

app.get('/api/v1/resources/:id', async (req, res) => {
  const r = await withState(s => s.resources.find(x => x.id === req.params.id));
  if (!r) throw new ApiError(404, 'NOT_FOUND', `Equipment '${req.params.id}' not found`);
  res.json({ data: r });
});

// ---------- bookings (B: loans) ----------
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const today = () => new Date().toISOString().slice(0, 10);
const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

function validateLoan(body) {
  const errors = [];
  const { resourceId, quantity, startDate, endDate } = body ?? {};
  if (typeof resourceId !== 'string' || !resourceId) errors.push({ field: 'resourceId', message: 'Choose the equipment' });
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) errors.push({ field: 'quantity', message: 'Quantity must be a whole number from 1 to 10' });
  if (typeof startDate !== 'string' || !DAY.test(startDate)) errors.push({ field: 'startDate', message: 'Start date is required (YYYY-MM-DD)' });
  else if (startDate < today()) errors.push({ field: 'startDate', message: 'Start date cannot be in the past' });
  if (typeof endDate !== 'string' || !DAY.test(endDate)) errors.push({ field: 'endDate', message: 'Return date is required (YYYY-MM-DD)' });
  else if (DAY.test(startDate ?? '') && endDate < startDate) errors.push({ field: 'endDate', message: 'Return date must be on or after the start date' });
  else if (DAY.test(startDate ?? '') && days(startDate, endDate) > 14) errors.push({ field: 'endDate', message: 'A loan can be at most 14 days' });
  if (errors.length) throw new ApiError(422, 'VALIDATION_FAILED', 'Some fields are invalid', errors);
}

app.post('/api/v1/bookings', auth('student'), async (req, res) => {
  validateLoan(req.body);
  const { resourceId, quantity, startDate, endDate } = req.body;
  const loan = await withState(s => {
    const r = s.resources.find(x => x.id === resourceId);
    if (!r) throw new ApiError(404, 'NOT_FOUND', `Equipment '${resourceId}' not found`);
    if (quantity > r.availableUnits) {
      throw new ApiError(409, 'NOT_ENOUGH_UNITS', r.availableUnits === 0
        ? `Not enough units left: every ${r.name} is on loan right now.`
        : `Not enough units left: only ${r.availableUnits} of ${r.name} available, you asked for ${quantity}.`);
    }
    r.availableUnits -= quantity;                              // units are held while the loan is pending or confirmed
    const now = new Date().toISOString();
    const b = { id: `ln-${String(s.nextBooking++).padStart(4, '0')}`, resourceId, resourceName: r.name, studentId: req.user.id,
      studentUsername: req.user.username, quantity, startDate, endDate, status: 'pending', createdAt: now, updatedAt: now };
    s.bookings.push(b);
    return b;
  }, { write: true });
  res.status(201).location(`/api/v1/bookings/${loan.id}`).json({ data: loan });
});

app.get('/api/v1/bookings/mine', auth('student'), async (req, res) => {
  const mine = await withState(s => s.bookings.filter(b => b.studentId === req.user.id));
  res.json({ data: mine.sort((a, b) => b.createdAt.localeCompare(a.createdAt)) });
});

app.get('/api/v1/bookings', auth('staff'), async (req, res) => {       // staff: every loan (midterm rule 3)
  const all = await withState(s => s.bookings);
  res.json({ data: [...all].sort((a, b) => b.createdAt.localeCompare(a.createdAt)) });
});

const NEXT = { pending: ['confirmed', 'cancelled'], confirmed: ['completed', 'cancelled'], completed: [], cancelled: [] };

app.patch('/api/v1/bookings/:id/status', auth('staff'), async (req, res) => {
  const { status } = req.body ?? {};
  if (!Object.keys(NEXT).includes(status)) {
    throw new ApiError(422, 'VALIDATION_FAILED', 'status must be one of pending, confirmed, completed, cancelled', [{ field: 'status', message: 'Invalid status' }]);
  }
  const loan = await withState(s => {
    const b = s.bookings.find(x => x.id === req.params.id);
    if (!b) throw new ApiError(404, 'NOT_FOUND', `Loan '${req.params.id}' not found`);
    if (!NEXT[b.status].includes(status)) {
      throw new ApiError(409, 'INVALID_TRANSITION', `A loan can only move forward: ${b.status} cannot become ${status}`);
    }
    if (status === 'completed' || status === 'cancelled') {         // units come back when returned or cancelled
      const r = s.resources.find(x => x.id === b.resourceId);
      if (r) r.availableUnits = Math.min(r.totalUnits, r.availableUnits + b.quantity);
    }
    Object.assign(b, { status, updatedAt: new Date().toISOString() });
    return b;
  }, { write: true });
  res.json({ data: loan });
});

// ---------- health ----------
const health = (req, res) => res.json({ status: 'ok', uptime: Math.round((Date.now() - startedAt) / 1000), timestamp: new Date().toISOString(), store: storeKind });
app.get('/health', health);
app.get('/api/v1/health', health);

// test helper, never available in production
if (process.env.NODE_ENV !== 'production') {
  app.post('/api/v1/test/reset', async (req, res) => { await resetState(); res.status(204).end(); });
}

app.get('/', (req, res) => res.json({ name: 'CRS loans API (Variant 0)', docs: 'See README', health: '/health' }));

// ---------- errors ----------
app.use((req, res, next) => next(new ApiError(404, 'NOT_FOUND', `Route ${req.method} ${req.originalUrl} does not exist`)));
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') err = new ApiError(400, 'BAD_REQUEST', 'Body is not valid JSON');
  if (!(err instanceof ApiError)) { console.error(JSON.stringify({ level: 'error', correlationId: req.id, msg: err.message })); err = new ApiError(500, 'INTERNAL_ERROR', 'Something went wrong'); }
  res.status(err.status).json({ error: { status: err.status, code: err.code, message: err.message, details: err.details } });
});

export default app;
