const { sendJson, readBody, requireUser, getAppSecrets, upsertAppSecrets, handleError } = require('../lib/server');

const ALLOWED_KEYS = [
  'AI_PROVIDER',   // gemini | openai | openrouter | anthropic | custom
  'AI_API_KEY',
  'AI_MODEL',
  'AI_BASE_URL',
  'GEMINI_API_KEY',
  'APIFY_API_TOKEN'
];

function mask(value) {
  const v = String(value || '');
  if (!v) return '';
  if (v.length <= 8) return '••••••••';
  return `${v.slice(0, 4)}••••${v.slice(-4)}`;
}

module.exports = async function handler(req, res) {
  try {
    const auth = await requireUser(req, ['Super Admin']);
    const { url, serviceKey } = auth;

    if (req.method === 'GET') {
      const secrets = await getAppSecrets(url, serviceKey, ALLOWED_KEYS);
      const envFallback = {
        GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
        APIFY_API_TOKEN: process.env.APIFY_API_TOKEN || ''
      };
      const effective = {};
      ALLOWED_KEYS.forEach(k => { effective[k] = secrets[k] || envFallback[k] || ''; });
      return sendJson(res, 200, {
        values: {
          AI_PROVIDER: effective.AI_PROVIDER || 'gemini',
          AI_MODEL: effective.AI_MODEL || '',
          AI_BASE_URL: effective.AI_BASE_URL || ''
        },
        secrets: {
          AI_API_KEY: { configured: Boolean(effective.AI_API_KEY), masked: mask(effective.AI_API_KEY), source: secrets.AI_API_KEY ? 'db' : '' },
          GEMINI_API_KEY: { configured: Boolean(effective.GEMINI_API_KEY), masked: mask(effective.GEMINI_API_KEY), source: secrets.GEMINI_API_KEY ? 'db' : (envFallback.GEMINI_API_KEY ? 'env' : '') },
          APIFY_API_TOKEN: { configured: Boolean(effective.APIFY_API_TOKEN), masked: mask(effective.APIFY_API_TOKEN), source: secrets.APIFY_API_TOKEN ? 'db' : (envFallback.APIFY_API_TOKEN ? 'env' : '') }
        }
      });
    }

    if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed.' });
    const body = readBody(req) || {};
    const updates = {};

    if (body.AI_PROVIDER !== undefined) {
      const p = String(body.AI_PROVIDER || '').trim().toLowerCase();
      const allowed = ['gemini', 'openai', 'openrouter', 'anthropic', 'custom'];
      if (!allowed.includes(p)) return sendJson(res, 400, { error: 'AI provider tidak valid.' });
      updates.AI_PROVIDER = p;
    }
    if (body.AI_MODEL !== undefined) updates.AI_MODEL = String(body.AI_MODEL || '').trim().slice(0, 120);
    if (body.AI_BASE_URL !== undefined) updates.AI_BASE_URL = String(body.AI_BASE_URL || '').trim().slice(0, 300);

    ['AI_API_KEY', 'GEMINI_API_KEY', 'APIFY_API_TOKEN'].forEach((key) => {
      if (body[key] === undefined) return;
      const val = String(body[key] || '').trim();
      if (val.length > 500) throw Object.assign(new Error(`${key} terlalu panjang.`), { status: 400 });
      // empty string means clear the DB-stored key
      updates[key] = val;
    });

    await upsertAppSecrets(url, serviceKey, updates, auth.profile.user_id);
    return sendJson(res, 200, { ok: true });
  } catch (error) {
    handleError(res, error);
  }
};
