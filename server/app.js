import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import studentRoutes from './routes/students.js';
import studentAuthRoutes from './routes/studentAuth.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { login, me, requireAuth } from './middleware/auth.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/student_list';
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

// Reuse one connection across requests (and across warm serverless invocations).
let connecting;
export function connectDB() {
  if (mongoose.connection.readyState === 1) return Promise.resolve();
  connecting ??= mongoose.connect(MONGODB_URI).catch((err) => {
    connecting = undefined;
    throw err;
  });
  return connecting;
}

const app = express();
app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

app.get('/api/health', (req, res) =>
  res.json({ status: 'ok', db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' })
);
app.post('/api/auth/login', login);
app.get('/api/auth/me', requireAuth(), me);

const withDB = async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
};
app.use('/api/auth/student', withDB, studentAuthRoutes);
app.use('/api/students', requireAuth('admin'), withDB, studentRoutes);
app.use('/api', notFound); // unknown API routes -> JSON 404

export { notFound, errorHandler };
export default app;
