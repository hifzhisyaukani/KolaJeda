function sendJson(res, status, data) {
  res.status(status).setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body);
  return {};
}

function getEnv() {
  const url = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const anonKey = process.env.SUPABASE_ANON_KEY || '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  return { url, anonKey, serviceKey };
}

async function requireUser(req, allowedRoles) {
  const { url, anonKey, serviceKey } = getEnv();
  const authorization = req.headers.authorization || '';
  const token = authorization.match(/^Bearer\s+(.+)$/i);
  if (!url || !anonKey || !serviceKey) {
    const error = new Error('Supabase belum dikonfigurasi di environment server.');
    error.status = 503;
    throw error;
  }
  if (!token) {
    const error = new Error('Login diperlukan.');
    error.status = 401;
    throw error;
  }

  const authRes = await fetch(`${url}/auth/v1/user`, {
    headers: { apikey: anonKey, Authorization: `Bearer ${token[1]}` }
  });
  if (!authRes.ok) {
    const error = new Error('Sesi login tidak valid atau sudah kedaluwarsa. Silakan login lagi.');
    error.status = 401;
    throw error;
  }
  const authUser = await authRes.json();
  const profileRes = await fetch(
    `${url}/rest/v1/user_profiles?user_id=eq.${encodeURIComponent(authUser.id)}&select=user_id,email,name,role,division,status,is_owner&limit=1`,
    { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } }
  );
  if (!profileRes.ok) {
    const error = new Error('Profil akses Supabase tidak dapat dibaca.');
    error.status = 502;
    throw error;
  }
  const profiles = await profileRes.json();
  const profile = profiles[0];
  if (!profile || profile.status !== 'Aktif') {
    const error = new Error('Akun belum diaktifkan atau aksesnya dinonaktifkan.');
    error.status = 403;
    throw error;
  }
  if (allowedRoles && !allowedRoles.includes(profile.role)) {
    const error = new Error('Role akun ini tidak memiliki izin untuk tindakan tersebut.');
    error.status = 403;
    throw error;
  }
  return { url, anonKey, serviceKey, token: token[1], authUser, profile };
}

async function serviceRequest(url, serviceKey, path, options) {
  const res = await fetch(`${url}${path}`, {
    ...options,
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      ...(options && options.headers ? options.headers : {})
    }
  });
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    const error = new Error('Permintaan ke Supabase gagal.');
    error.status = 502;
    error.details = data;
    throw error;
  }
  return data;
}

async function getAppSecrets(url, serviceKey, keys) {
  const list = Array.isArray(keys) && keys.length ? keys : [];
  if (!list.length) return {};
  const filter = list.map(k => encodeURIComponent(k)).join(',');
  try {
    const rows = await serviceRequest(url, serviceKey, `/rest/v1/app_secrets?select=key,value&key=in.(${filter})`, { method: 'GET' });
    const out = {};
    (rows || []).forEach(row => { out[row.key] = row.value || ''; });
    return out;
  } catch (error) {
    // Tabel app_secrets mungkin belum dibuat; fallback ke env vars.
    console.warn('app_secrets unavailable, falling back to env:', error.message);
    return {};
  }
}

async function upsertAppSecrets(url, serviceKey, entries, userId) {
  const rows = Object.entries(entries || {})
    .filter(([, v]) => v !== undefined)
    .map(([key, value]) => ({ key, value: String(value || ''), updated_by: userId || null, updated_at: new Date().toISOString() }));
  if (!rows.length) return [];
  return serviceRequest(url, serviceKey, '/rest/v1/app_secrets?on_conflict=key', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=representation' },
    body: JSON.stringify(rows)
  });
}

function handleError(res, error) {
  const status = Number(error && error.status) || 500;
  sendJson(res, status, {
    error: status >= 500 ? (status === 500 ? 'Terjadi kesalahan server.' : error.message) : error.message
  });
}

module.exports = { sendJson, readBody, getEnv, requireUser, serviceRequest, getAppSecrets, upsertAppSecrets, handleError };
