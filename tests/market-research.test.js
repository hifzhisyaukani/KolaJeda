const test = require('node:test');
const assert = require('node:assert/strict');
const handler = require('../api/market-research');

const originalFetch = global.fetch;
const originalEnv = {
  SUPABASE_URL: process.env.SUPABASE_URL,
  SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  APIFY_API_TOKEN: process.env.APIFY_API_TOKEN
};

function response(status, data) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data,
    text: async () => JSON.stringify(data)
  };
}

function invoke(body) {
  const result = {
    statusCode: 0,
    headers: {},
    status(code) { this.statusCode = code; return this; },
    setHeader(name, value) { this.headers[name] = value; },
    end(value) { this.body = JSON.parse(value); }
  };
  return handler({
    method: 'POST',
    headers: { authorization: 'Bearer test-user-token' },
    body
  }, result).then(() => result);
}

test('estimates capped cost for the three marketplaces without starting paid Actors', async t => {
  let actorCalls = 0;
  global.fetch = async (input, options) => {
    const url = String(input);
    if (url.endsWith('/auth/v1/user')) return response(200, { id: 'user-1' });
    if (url.includes('/rest/v1/user_profiles?')) return response(200, [{
      user_id: 'user-1', role: 'Super Admin', status: 'Aktif'
    }]);
    if (url.includes('/v2/acts/')) actorCalls++;
    return response(200, []);
  };
  t.after(() => { actorCalls = 0; });

  const result = await invoke({
    action: 'estimate',
    keyword: 'lampu meja',
    marketplaces: ['Shopee', 'Tokopedia', 'TikTok Shop']
  });

  assert.equal(result.statusCode, 200);
  assert.equal(result.body.totalEstimatedMaxUsd, 0.165);
  assert.deepEqual(result.body.estimates.map(item => item.items), [25, 25, 25]);
  assert.equal(actorCalls, 0);
});

test('refuses to start paid Actors before explicit cost confirmation', async t => {
  let actorCalls = 0;
  global.fetch = async input => {
    const url = String(input);
    if (url.endsWith('/auth/v1/user')) return response(200, { id: 'user-1' });
    if (url.includes('/rest/v1/user_profiles?')) return response(200, [{
      user_id: 'user-1', role: 'Super Admin', status: 'Aktif'
    }]);
    if (url.includes('/v2/acts/')) actorCalls++;
    return response(200, []);
  };
  t.after(() => { actorCalls = 0; });

  const result = await invoke({
    action: 'run',
    keyword: 'lampu meja',
    marketplaces: ['Shopee'],
    confirmed: false
  });

  assert.equal(result.statusCode, 400);
  assert.match(result.body.error, /Persetujuan biaya/);
  assert.equal(actorCalls, 0);
});

test('passes per-Actor spending caps and persists returned live product rows', async t => {
  const caps = [];
  let persistedPayload;
  global.fetch = async (input, options = {}) => {
    const url = new URL(String(input));
    if (url.pathname.endsWith('/auth/v1/user')) return response(200, { id: 'user-1' });
    if (url.pathname.includes('/rest/v1/user_profiles')) return response(200, [{
      user_id: 'user-1', role: 'Super Admin', status: 'Aktif'
    }]);
    if (url.pathname.includes('/v2/acts/')) {
      caps.push(url.searchParams.get('maxTotalChargeUsd'));
      return response(200, [{
        title: `Sample ${url.pathname}`,
        price: 25000,
        currency: 'IDR',
        soldRecent: 20,
        rating: 4.8
      }]);
    }
    if (url.pathname.endsWith('/rest/v1/market_research_runs')) {
      persistedPayload = JSON.parse(options.body);
      return response(201, null);
    }
    return response(200, []);
  };
  t.after(() => { caps.length = 0; persistedPayload = null; });

  const result = await invoke({
    action: 'run',
    keyword: 'lampu meja',
    marketplaces: ['Shopee', 'Tokopedia', 'TikTok Shop'],
    confirmed: true,
    confirmedCostUsd: 0.165
  });

  assert.equal(result.statusCode, 200);
  assert.deepEqual(caps.sort(), ['0.030', '0.035', '0.100']);
  assert.equal(result.body.products.length, 3);
  assert.equal(result.body.persisted, true);
  assert.equal(persistedPayload.results.length, 3);
});

test.after(() => {
  global.fetch = originalFetch;
  for (const [name, value] of Object.entries(originalEnv)) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
});

process.env.SUPABASE_URL = 'https://supabase.test';
process.env.SUPABASE_ANON_KEY = 'test-anon-key';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-key';
process.env.APIFY_API_TOKEN = 'test-apify-token';
