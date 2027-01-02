const { sendJson, readBody, requireUser, getAppSecrets, handleError } = require('../lib/server');

async function callGemini(apiKey, model, prompt, context) {
  const m = model || 'gemini-2.0-flash';
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        generationConfig: { maxOutputTokens: 1200, temperature: 0.3 },
        contents: [{ parts: [{ text: prompt }] }]
      })
    }
  );
  const data = await response.json();
  if (!response.ok) {
    const detail = (data && data.error && (data.error.message || data.error.status)) || `HTTP ${response.status}`;
    console.error('Gemini request failed:', response.status, detail);
    const err = new Error(`Gemini gagal (${response.status}): ${String(detail).slice(0, 180)}`);
    err.status = 502;
    throw err;
  }
  const text = data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts
    && data.candidates[0].content.parts.map(part => part.text || '').join('\n');
  return text;
}

async function callOpenAICompatible({ baseUrl, apiKey, model, prompt, extraHeaders }) {
  const url = `${(baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '')}/chat/completions`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}`, ...(extraHeaders || {}) },
    body: JSON.stringify({
      model: model || 'gpt-4o-mini',
      temperature: 0.3,
      max_tokens: 1200,
      messages: [
        { role: 'system', content: 'Kamu adalah KolaJeda AI Strategist. Jawab Bahasa Indonesia dengan insight, risiko, dan tindakan berikutnya. Gunakan hanya fakta dalam data yang diberikan.' },
        { role: 'user', content: prompt }
      ]
    })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = (data && data.error && (data.error.message || data.error.type)) || `HTTP ${response.status}`;
    console.error('AI request failed:', response.status, detail);
    const err = new Error(`AI provider gagal (${response.status}): ${String(detail).slice(0, 180)}`);
    err.status = 502;
    throw err;
  }
  return data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
}

async function callAnthropic({ apiKey, model, prompt }) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: model || 'claude-3-5-haiku-latest',
      max_tokens: 1200,
      temperature: 0.3,
      system: 'Kamu adalah KolaJeda AI Strategist. Jawab Bahasa Indonesia dengan insight, risiko, dan tindakan berikutnya. Gunakan hanya fakta dalam data yang diberikan.',
      messages: [{ role: 'user', content: prompt }]
    })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = (data && data.error && (data.error.message || data.error.type)) || `HTTP ${response.status}`;
    console.error('Anthropic request failed:', response.status, detail);
    const err = new Error(`Anthropic gagal (${response.status}): ${String(detail).slice(0, 180)}`);
    err.status = 502;
    throw err;
  }
  const text = (data.content || []).map(p => p.text || '').join('\n');
  return text;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed.' });
  try {
    const auth = await requireUser(req);
    const body = readBody(req);
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
    const context = body.context == null ? '{}' : JSON.stringify(body.context);
    if (!prompt || prompt.length > 4000 || context.length > 30000) {
      return sendJson(res, 400, { error: 'Pertanyaan atau konteks melebihi batas yang diizinkan.' });
    }

    const secrets = await getAppSecrets(auth.url, auth.serviceKey, ['AI_PROVIDER', 'AI_API_KEY', 'AI_MODEL', 'AI_BASE_URL', 'GEMINI_API_KEY']);
    const provider = (secrets.AI_PROVIDER || 'gemini').toLowerCase();
    const model = secrets.AI_MODEL || '';
    const baseUrl = secrets.AI_BASE_URL || '';
    const geminiKey = secrets.GEMINI_API_KEY || process.env.GEMINI_API_KEY || '';
    const aiKey = secrets.AI_API_KEY || '';

    const fullPrompt = `Kamu adalah KolaJeda AI Strategist. Analisis hanya fakta dalam data JSON; bedakan data terukur dari estimasi, jangan mengarang metrik atau tren. Jawab Bahasa Indonesia dengan insight, risiko, dan tindakan berikutnya.\n\nData workspace:\n${context}\n\nPertanyaan:\n${prompt}`;

    let text = '';
    if (provider === 'gemini') {
      const key = geminiKey || aiKey;
      if (!key) return sendJson(res, 503, { error: 'API key Gemini belum dikonfigurasi. Isi di Super Admin > Integrasi/API Key.' });
      text = await callGemini(key, model || 'gemini-2.0-flash', fullPrompt, context);
    } else if (provider === 'openai') {
      if (!aiKey) return sendJson(res, 503, { error: 'API key OpenAI belum dikonfigurasi.' });
      text = await callOpenAICompatible({ baseUrl: 'https://api.openai.com/v1', apiKey: aiKey, model: model || 'gpt-4o-mini', prompt: fullPrompt });
    } else if (provider === 'openrouter') {
      if (!aiKey) return sendJson(res, 503, { error: 'API key OpenRouter belum dikonfigurasi.' });
      text = await callOpenAICompatible({ baseUrl: 'https://openrouter.ai/api/v1', apiKey: aiKey, model: model || 'openai/gpt-4o-mini', prompt: fullPrompt, extraHeaders: { 'HTTP-Referer': process.env.PUBLIC_APP_URL || '', 'X-Title': 'KolaJeda Ops' } });
    } else if (provider === 'anthropic') {
      if (!aiKey) return sendJson(res, 503, { error: 'API key Anthropic belum dikonfigurasi.' });
      text = await callAnthropic({ apiKey: aiKey, model: model || 'claude-3-5-haiku-latest', prompt: fullPrompt });
    } else if (provider === 'custom') {
      if (!aiKey || !baseUrl) return sendJson(res, 503, { error: 'Provider custom butuh AI_API_KEY dan AI_BASE_URL.' });
      text = await callOpenAICompatible({ baseUrl, apiKey: aiKey, model: model || 'gpt-4o-mini', prompt: fullPrompt });
    } else {
      return sendJson(res, 400, { error: 'Provider AI tidak dikenali.' });
    }

    if (!text) return sendJson(res, 502, { error: 'AI tidak mengembalikan teks analisis.' });
    sendJson(res, 200, { text, provider, model: model || '(default)' });
  } catch (error) {
    handleError(res, error);
  }
};
