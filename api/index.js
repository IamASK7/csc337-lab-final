// Entry point. On Vercel the exported app is served as a function; locally it listens on PORT.
import app from './src/app.js';

if (!process.env.VERCEL) {
  const port = Number(process.env.PORT) || 4000;
  app.listen(port, () => console.log(`CRS loans API on http://localhost:${port}`));
}

export default app;
