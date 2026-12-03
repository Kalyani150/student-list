const API = import.meta.env.VITE_API_URL ?? '';
const KEY = 'eduadmin_session';

// Session = { token, username }, kept in localStorage so a refresh stays signed in.
export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || null;
  } catch {
    return null;
  }
}

function saveSession(session) {
  try {
    localStorage.setItem(KEY, JSON.stringify(session));
  } catch {
    /* storage unavailable: session lasts until the tab closes */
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

export async function login(username, password) {
  let res;
  try {
    res = await fetch(`${API}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
  } catch {
    throw new Error('Cannot reach the server. Please try again.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `Sign in failed (${res.status})`);
  const session = { token: data.token, username: data.username };
  saveSession(session);
  return session;
}
