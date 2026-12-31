const { sendJson } = require('../lib/server');

module.exports = function handler(req, res) {
  if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed.' });
  const hasSupabase = Boolean(
    process.env.SUPABASE_URL &&
    process.env.SUPABASE_ANON_KEY &&
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );
  sendJson(res, 200, {
    hosted: true,
    hasSupabase,
    hasAnySupabaseConfig: Boolean(
      process.env.SUPABASE_URL ||
      process.env.SUPABASE_ANON_KEY ||
      process.env.SUPABASE_SERVICE_ROLE_KEY
    ),
    hasApify: Boolean(process.env.APIFY_API_TOKEN),
    hasGemini: Boolean(process.env.GEMINI_API_KEY),
    supabaseUrl: hasSupabase ? process.env.SUPABASE_URL.replace(/\/+$/, '') : '',
    supabaseAnonKey: hasSupabase ? process.env.SUPABASE_ANON_KEY : ''
  });
};
