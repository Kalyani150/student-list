import crypto from 'node:crypto';
import { Router } from 'express';
import Student from '../models/Student.js';
import { checkPassword, createToken, hashPassword, requireAuth } from '../middleware/auth.js';
import { appUrl, mailConfigured, sendPasswordResetEmail } from '../utils/mailer.js';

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

const RESET_TTL_MS = 60 * 60 * 1000; // 1 hour
const sha256 = (v) => crypto.createHash('sha256').update(v).digest('hex');

// POST /api/auth/student/forgot  { email }
// Always answers the same way, so it never reveals which emails are registered.
router.post('/forgot', async (req, res, next) => {
  const reply = () =>
    res.json({ message: "If an account exists for that email, we've sent a link to reset the password. Check your inbox (and spam folder)." });
  try {
    if (!mailConfigured()) {
      return res.status(503).json({ message: 'Password reset by email is not set up yet. Please contact the admin.' });
    }
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    const student = email ? await Student.findOne({ email }) : null;
    if (!student) return reply();

    const token = crypto.randomBytes(32).toString('base64url');
    await Student.updateOne(
      { _id: student._id },
      { resetTokenHash: sha256(token), resetTokenExpires: new Date(Date.now() + RESET_TTL_MS) }
    );
    await sendPasswordResetEmail({
      to: student.email,
      name: student.name,
      link: `${appUrl()}/reset-password?token=${token}`,
    });
    reply();
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/student/reset  { token, password }
router.post('/reset', async (req, res, next) => {
  try {
    const pwErr = passwordError(req.body?.password);
    if (pwErr) return res.status(400).json({ message: pwErr, errors: { password: pwErr } });
    const token = String(req.body?.token ?? '');
    const student = token
      ? await Student.findOne({ resetTokenHash: sha256(token), resetTokenExpires: { $gt: new Date() } })
      : null;
    if (!student) {
      return res.status(400).json({ message: 'This reset link is invalid or has expired. Please request a new one.' });
    }
    await Student.updateOne(
      { _id: student._id },
      { password: hashPassword(req.body.password), $unset: { resetTokenHash: 1, resetTokenExpires: 1 } }
    );
    res.json({ message: 'Your password has been reset. You can now sign in.' });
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
