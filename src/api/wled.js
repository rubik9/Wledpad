// src/api/wled.js
export async function sendWled(host, body) {
  const url = host.replace(/\/$/, '') + '/json/state';
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type':'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  try { return await res.json(); } catch { return {}; }
}
