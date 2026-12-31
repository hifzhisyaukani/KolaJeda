const { sendJson, readBody, requireUser, serviceRequest, handleError } = require('../lib/server');

const ROLES = ['Super Admin', 'Operations', 'Marketing & AI Analyst', 'Finance'];
const DIVISIONS = ['software', 'marketing', 'b2b'];

module.exports = async function handler(req, res) {
  try {
    const user = await requireUser(req, ['Super Admin']);
    const profilePath = '/rest/v1/user_profiles?select=user_id,email,name,role,division,status,is_owner&order=created_at.asc';

    if (req.method === 'GET') {
      const users = await serviceRequest(user.url, user.serviceKey, profilePath, {
        headers: { Accept: 'application/json' }
      });
      return sendJson(res, 200, { users });
    }

    if (req.method === 'POST') {
      const body = readBody(req);
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      if (!name || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return sendJson(res, 400, { error: 'Nama dan email yang valid wajib diisi.' });
      }
      if (!ROLES.includes(body.role) || !DIVISIONS.includes(body.division)) {
        return sendJson(res, 400, { error: 'Role atau divisi tidak valid.' });
      }
      const redirectUrl = process.env.PUBLIC_APP_URL;
      const invitePath = redirectUrl
        ? `/auth/v1/invite?redirect_to=${encodeURIComponent(new URL('/#ops', redirectUrl).toString())}`
        : '/auth/v1/invite';
      const invited = await serviceRequest(user.url, user.serviceKey, invitePath, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, data: { full_name: name } })
      });
      const rows = await serviceRequest(user.url, user.serviceKey, '/rest/v1/user_profiles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' },
        body: JSON.stringify([{
          user_id: invited.id,
          email,
          name,
          role: body.role,
          division: body.division,
          status: 'Aktif',
          is_owner: false
        }])
      });
      return sendJson(res, 201, { user: rows[0], message: 'Undangan login dikirim lewat email.' });
    }

    if (req.method === 'PATCH') {
      const body = readBody(req);
      if (typeof body.userId !== 'string' || !['Aktif', 'Nonaktif'].includes(body.status)) {
        return sendJson(res, 400, { error: 'User dan status yang valid wajib diisi.' });
      }
      const target = await serviceRequest(
        user.url,
        user.serviceKey,
        `/rest/v1/user_profiles?user_id=eq.${encodeURIComponent(body.userId)}&select=user_id,is_owner`,
        { headers: { Accept: 'application/json' } }
      );
      if (!target.length) return sendJson(res, 404, { error: 'Akun tidak ditemukan.' });
      if (target[0].is_owner) return sendJson(res, 403, { error: 'Akses pemilik utama tidak dapat dinonaktifkan.' });
      const rows = await serviceRequest(
        user.url,
        user.serviceKey,
        `/rest/v1/user_profiles?user_id=eq.${encodeURIComponent(body.userId)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' },
          body: JSON.stringify({ status: body.status })
        }
      );
      return sendJson(res, 200, { user: rows[0] });
    }

    return sendJson(res, 405, { error: 'Method not allowed.' });
  } catch (error) {
    handleError(res, error);
  }
};
