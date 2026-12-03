// Vercel serverless entry: every /api/* request is routed here (see vercel.json).
import app, { errorHandler } from '../server/app.js';

app.use(errorHandler);

export default app;
