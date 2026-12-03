import crypto from 'node:crypto';

// Single-admin auth. Credentials and signing secret come from env vars:
//   ADMIN_USERNAME, ADMIN_PASSWORD, AUTH_SECRET
// Tokens are HMAC-signed "<payload>.<signature>" strings (no extra dependency).

const IS_PROD = process.env.NODE_ENV === 'production' || !!process.env.VERCEL;
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

// Local development falls back to admin / admin123; production must set real values.
const config = () => ({
  username: process.env.ADMIN_USERNAME || (IS_PROD ? '' : 'admin'),
  password: process.env.ADMIN_PASSWORD || (IS_PROD ? '' : 'admin123'),
  secret: process.env.AUTH_SECRET || (IS_PROD ? '' : 'dev-only-secret'),
});

const sign = (data, secret) => crypto.createHmac('sha256', secret).update(data).digest('base64url');

// Constant-time string comparison (hashing first makes lengths equal).
const safeEqual = (a, b) => {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
};

// claims: { sub, role: 'admin' | 'student', name }
export function createToken(claims) {
  const { secret } = config();
  const payload = Buffer.from(JSON.stringify({ ...claims, exp: Date.now() + TOKEN_TTL_MS })).toString('base64url');
  return `${payload}.${sign(payload, secret)}`;
}

export function verifyToken(token) {
  const { secret } = config();
  if (!secret || typeof token !== 'string') return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig || !safeEqual(sig, sign(payload, secret))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return data.exp > Date.now() ? data : null;
  } catch {
    return null;
  }
}

// POST /api/auth/login  { username, password } -> { token, username }
export function login(req, res) {
  const { username, password, secret } = config();
  if (!username || !password || !secret) {
    return res.status(500).json({ message: 'Login is not configured on the server (set ADMIN_USERNAME, ADMIN_PASSWORD and AUTH_SECRET).' });
  }
  const { username: u = '', password: p = '' } = req.body ?? {};
  const ok = safeEqual(String(u).trim().toLowerCase(), username.toLowerCase()) & safeEqual(p, password);
  if (!ok) return res.status(401).json({ message: 'Invalid username or password' });
  res.json({ token: createToken({ sub: username, role: 'admin', name: username }), role: 'admin', name: username });
}

// GET /api/auth/me -> the signed-in user's claims
export function me(req, res) {
  res.json({ role: req.user.role, name: req.user.name });
}

// requireAuth() lets any signed-in user through; requireAuth('admin') only admins.
export const requireAuth = (role) => (req, res, next) => {
  const header = req.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  const user = verifyToken(token);
  if (!user || !user.role) return res.status(401).json({ message: 'Please sign in to continue' });
  if (role && user.role !== role) return res.status(403).json({ message: 'You do not have access to this page' });
  req.user = user;
  next();
};

// --- Password hashing (scrypt, built into Node) ---
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('base64url');
  const hash = crypto.scryptSync(password, salt, 64).toString('base64url');
  return `scrypt$${salt}$${hash}`;
}

export function checkPassword(password, stored) {
  const [scheme, salt, hash] = String(stored || '').split('$');
  if (scheme !== 'scrypt' || !salt || !hash) return false;
  const actual = crypto.scryptSync(String(password), salt, 64);
  const expected = Buffer.from(hash, 'base64url');
  return expected.length === actual.length && crypto.timingSafeEqual(actual, expected);
}
