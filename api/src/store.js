// State store. Default: in memory (fine for one running instance).
// If KV_REST_API_URL and KV_REST_API_TOKEN are set (Upstash Redis on Vercel), the state is kept there,
// so it survives cold starts and is shared between serverless instances.
import { seedResources } from './seed.js';

const KEY = 'crs-loans:state:v1';
const fresh = () => ({ resources: seedResources(), bookings: [], nextBooking: 1 });

let memory = fresh();
const kvUrl = process.env.KV_REST_API_URL;
const kvToken = process.env.KV_REST_API_TOKEN;
export const storeKind = kvUrl && kvToken ? 'redis' : 'memory';

async function kv(command) {
  const res = await fetch(kvUrl, {
    method: 'POST',
    headers: { Authorization: `Bearer ${kvToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
  });
  if (!res.ok) throw new Error(`state store error ${res.status}`);
  return (await res.json()).result;
}

async function load() {
  if (storeKind === 'memory') return memory;
  const raw = await kv(['GET', KEY]);
  return raw ? JSON.parse(raw) : fresh();
}

async function save(state) {
  if (storeKind === 'memory') { memory = state; return; }
  await kv(['SET', KEY, JSON.stringify(state)]);
}

// Run fn on the state. Writes are serialised inside this instance so two loans can never take the same units.
let queue = Promise.resolve();
export function withState(fn, { write = false } = {}) {
  if (!write) return load().then(fn);
  const run = queue.then(async () => {
    const state = await load();
    const result = await fn(state);
    await save(state);
    return result;
  });
  queue = run.catch(() => {});
  return run;
}

export async function resetState() {
  await save(fresh());
}
