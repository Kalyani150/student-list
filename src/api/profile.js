import { request } from './students';

const BASE = `${import.meta.env.VITE_API_URL ?? ''}/api/auth/student/me`;

export const getProfile = () => request(BASE);
export const updateProfile = (details) => request(BASE, { method: 'PUT', body: JSON.stringify(details) });
