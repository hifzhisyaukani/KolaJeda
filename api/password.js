const { sendJson, readBody, requireUser, handleError } = require('../lib/server');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed.' });
  try {
    const user = await requireUser(req);
    const body = readBody(req);
    if (typeof body.password !== 'string' || body.password.length < 12 || body.password.length > 128) {
      return sendJson(res, 400, { error: 'Kata sandi harus memiliki 12–128 karakter.' });
    }
    const response = await fetch(`${user.url}/auth/v1/user`, {
      method: 'PUT',
      headers: {
        apikey: user.anonKey,
        Authorization: `Bearer ${user.token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ password: body.password })
    });
    if (!response.ok) {
      console.error('Supabase password update failed:', response.status);
      return sendJson(res, 502, { error: 'Supabase gagal memperbarui kata sandi.' });
    }
    sendJson(res, 200, { message: 'Kata sandi berhasil dibuat.' });
  } catch (error) {
    handleError(res, error);
  }
};
