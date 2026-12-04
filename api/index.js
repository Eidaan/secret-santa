// Vercel serverless entry. Vercel serves the static SPA (web/dist) itself and routes
// /api/* here (see vercel.json). The Express app loads state from Upstash Redis per request.
import '../server/env.js';
import app from '../server/app.js';

export default app;
