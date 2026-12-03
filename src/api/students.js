import { clearSession, getSession } from './auth';

const BASE = `${import.meta.env.VITE_API_URL ?? ''}/api/students`;

export class ApiError extends Error {
  constructor(message, status, errors = {}) {
    super(message);
    this.status = status;
    this.errors = errors; // field -> message, from server validation
  }
}

export async function request(url, options = {}) {
  let res;
  try {
    res = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(getSession()?.token && { Authorization: `Bearer ${getSession().token}` }),
      },
      ...options,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Is the backend running?', 0);
  }

  if (res.status === 401) {
    clearSession(); // token missing/expired: back to the login page
    throw new ApiError('Your session has expired. Please sign in again.', 401);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(data.message || `Request failed (${res.status})`, res.status, data.errors);
  }
  return data;
}

export const getStudents = () => request(BASE);

export const createStudent = (student) =>
  request(BASE, { method: 'POST', body: JSON.stringify(student) });

export const updateStudent = (id, student) =>
  request(`${BASE}/${id}`, { method: 'PUT', body: JSON.stringify(student) });

export const deleteStudent = (id) => request(`${BASE}/${id}`, { method: 'DELETE' });
