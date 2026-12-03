import { Router } from 'express';
import Student from '../models/Student.js';
import { checkPassword, createToken, hashPassword, requireAuth } from '../middleware/auth.js';

// Student self-service: register, sign in, view and update own profile.
const router = Router();

const PROFILE_FIELDS = ['name', 'email', 'age', 'course', 'phone'];
const pick = (body) =>
  Object.fromEntries(Object.entries(body ?? {}).filter(([k]) => PROFILE_FIELDS.includes(k)));

const PASSWORD_MIN = 8;
const passwordError = (p) =>
  typeof p !== 'string' || p.length < PASSWORD_MIN
    ? `Password must be at least ${PASSWORD_MIN} characters`
    : p.length > 128
      ? 'Password is too long'
      : null;

const session = (student) => ({
  token: createToken({ sub: String(student._id), role: 'student', name: student.name }),
  role: 'student',
  name: student.name,
});

// POST /api/auth/student/register
router.post('/register', async (req, res, next) => {
  try {
    const pwErr = passwordError(req.body?.password);
    if (pwErr) return res.status(400).json({ message: 'Validation failed', errors: { password: pwErr } });
    const student = await Student.create({ ...pick(req.body), password: hashPassword(req.body.password) });
    res.status(201).json(session(student));
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        message: 'An account with this email already exists. Please sign in instead.',
        errors: { email: 'This email is already registered' },
      });
    }
    next(err);
  }
});

// POST /api/auth/student/login
router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const student = email ? await Student.findOne({ email }).select('+password') : null;
    if (!student || !checkPassword(req.body?.password ?? '', student.password)) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    res.json(session(student));
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/student/me
router.get('/me', requireAuth('student'), async (req, res, next) => {
  try {
    const student = await Student.findById(req.user.sub);
    if (!student) return res.status(401).json({ message: 'Your account no longer exists' });
    res.json(student);
  } catch (err) {
    next(err);
  }
});

// PUT /api/auth/student/me
router.put('/me', requireAuth('student'), async (req, res, next) => {
  try {
    const student = await Student.findByIdAndUpdate(req.user.sub, pick(req.body), { new: true, runValidators: true });
    if (!student) return res.status(401).json({ message: 'Your account no longer exists' });
    res.json(student);
  } catch (err) {
    next(err);
  }
});

export default router;
