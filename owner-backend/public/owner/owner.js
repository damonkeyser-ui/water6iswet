/** Shared API helper for owner portal */
const API_BASE = ''; // same origin when served by the backend

async function api(method, path, body) {
  const headers = { Accept: 'application/json' };
  const token = localStorage.getItem('w6_owner_token');
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(API_BASE + path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const msg = (data && data.error) || res.statusText || 'Request failed';
    if (res.status === 401 && !path.includes('/login')) {
      localStorage.removeItem('w6_owner_token');
      localStorage.removeItem('w6_owner');
      if (!location.pathname.endsWith('index.html')) location.href = 'index.html';
    }
    throw new Error(msg);
  }
  return data;
}
