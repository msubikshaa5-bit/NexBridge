// Central API helper. Auth is connected to the backend; other modules remain demo-backed until their APIs are implemented.
export const DEMO = true;
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export async function request(path, { method = 'GET', body, token } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
  return data;
}
