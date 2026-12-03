const API = import.meta.env.VITE_API_URL ?? '';
const KEY = 'eduadmin_session';

// Session = { token, role: 'admin' | 'student', name }, kept in localStorage so a refresh stays signed in.
export function getSession() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    return s?.token && s?.role ? s : null;
  } catch {
    return null;
  }
}

function saveSession(session) {
  try {
    localStorage.setItem(KEY, JSON.stringify(session));
  } catch {
    /* storage unavailable: session lasts until the page reloads */
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event('auth:logout'));
}

export class AuthError extends Error {
  constructor(message, errors) {
    super(message);
    this.errors = errors; // field -> message (registration validation)
  }
}

async function postJson(path, body) {
  let res;
  try {
    res = await fetch(`${API}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new AuthError('Cannot reach the server. Please try again.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new AuthError(data.message || `Request failed (${res.status})`, data.errors);
  return data;
}

async function post(path, body) {
  const data = await postJson(path, body);
  const session = { token: data.token, role: data.role, name: data.name };
  saveSession(session);
  return session;
}

export const adminLogin = (username, password) => post('/api/auth/login', { username, password });
export const studentLogin = (email, password) => post('/api/auth/student/login', { email, password });
export const studentRegister = (details) => post('/api/auth/student/register', details);

// Password reset (students). Both resolve to { message }.
export const forgotPassword = (email) => postJson('/api/auth/student/forgot', { email });
export const resetPassword = (token, password) => postJson('/api/auth/student/reset', { token, password });
