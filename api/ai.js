const { sendJson, readBody, requireUser, handleError } = require('../lib/server');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed.' });
  try {
    await requireUser(req);
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return sendJson(res, 503, { error: 'Gemini belum dikonfigurasi di Vercel Environment Variables.' });

    const body = readBody(req);
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
    const context = body.context == null ? '{}' : JSON.stringify(body.context);
    if (!prompt || prompt.length > 4000 || context.length > 30000) {
      return sendJson(res, 400, { error: 'Pertanyaan atau konteks melebihi batas yang diizinkan.' });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          generationConfig: { maxOutputTokens: 1200, temperature: 0.3 },
          contents: [{
            parts: [{
              text: `Kamu adalah KolaJeda AI Strategist. Analisis hanya fakta dalam data JSON; bedakan data terukur dari estimasi, jangan mengarang metrik atau tren. Jawab Bahasa Indonesia dengan insight, risiko, dan tindakan berikutnya.\n\nData workspace:\n${context}\n\nPertanyaan:\n${prompt}`
            }]
          }]
        })
      }
    );
    const data = await response.json();
    if (!response.ok) {
      console.error('Gemini request failed:', response.status, data.error && data.error.status);
      return sendJson(res, 502, { error: 'Gemini gagal memproses analisis. Periksa status API key dan billing di Google AI Studio.' });
    }
    const text = data.candidates && data.candidates[0] &&
      data.candidates[0].content && data.candidates[0].content.parts &&
      data.candidates[0].content.parts.map(part => part.text || '').join('\n');
    if (!text) return sendJson(res, 502, { error: 'Gemini tidak mengembalikan teks analisis.' });
    sendJson(res, 200, { text });
  } catch (error) {
    handleError(res, error);
  }
};
