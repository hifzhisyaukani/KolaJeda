const test = require('node:test');
const assert = require('node:assert/strict');
const handler = require('../api/market-trends');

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

function invoke(method, body) {
  const result = {
    statusCode: 0,
    headers: {},
    status(code) { this.statusCode = code; return this; },
    setHeader(name, value) { this.headers[name] = value; },
    end(value) { this.body = JSON.parse(value); }
  };
  return handler({
    method,
    headers: { authorization: 'Bearer test-user-token' },
    body
  }, result).then(() => result);
}

function mockAuthAndProfile(url) {
  if (url.pathname.endsWith('/auth/v1/user')) return response(200, { id: 'user-1' });
  if (url.pathname.includes('/rest/v1/user_profiles')) {
    return response(200, [{ user_id: 'user-1', role: 'Super Admin', status: 'Aktif' }]);
  }
  return null;
}

test('loads the cached feed without starting paid Actors', async () => {
  let actorCalls = 0;
  global.fetch = async input => {
    const url = new URL(String(input));
    const authResponse = mockAuthAndProfile(url);
    if (authResponse) return authResponse;
    if (url.pathname.includes('/v2/acts/')) actorCalls++;
    if (url.pathname.endsWith('/market_trending_snapshots')) {
      return response(200, [{
        id: 1,
        results: [{ marketplace: 'TikTok Shop', title: 'Mock trend', period: 'last_7_days' }],
        sources: [],
        scraped_at: '2026-12-31T00:00:00.000Z',
        estimated_max_usd: '0.165'
      }]);
    }
    return response(200, []);
  };

  const result = await invoke('GET');

  assert.equal(result.statusCode, 200);
  assert.equal(result.body.snapshot.products[0].period, 'last_7_days');
  assert.equal(result.body.snapshot.totalEstimatedMaxUsd, 0.165);
  assert.equal(actorCalls, 0);
});

test('estimates all sources and requires exact explicit cost approval before scraping', async t => {
  let actorCalls = 0;
  global.fetch = async input => {
    const url = new URL(String(input));
    const authResponse = mockAuthAndProfile(url);
    if (authResponse) return authResponse;
    if (url.pathname.includes('/v2/acts/')) actorCalls++;
    return response(200, []);
  };
  t.after(() => { actorCalls = 0; });

  const estimate = await invoke('POST', { action: 'estimate' });
  assert.equal(estimate.statusCode, 200);
  assert.equal(estimate.body.totalEstimatedMaxUsd, 0.165);
  assert.deepEqual(estimate.body.estimates.map(item => item.marketplace), ['Shopee', 'Tokopedia', 'TikTok Shop']);

  const unapproved = await invoke('POST', {
    action: 'run',
    confirmed: false,
    confirmedCostUsd: 0.165
  });
  assert.equal(unapproved.statusCode, 400);
  assert.match(unapproved.body.error, /Persetujuan biaya/);
  assert.equal(actorCalls, 0);
});

test('runs capped actors with source-appropriate inputs and persists a labeled snapshot', async () => {
  const actorCalls = [];
  let persisted;
  global.fetch = async (input, options = {}) => {
    const url = new URL(String(input));
    const authResponse = mockAuthAndProfile(url);
    if (authResponse) return authResponse;
    if (url.pathname.includes('/v2/acts/')) {
      const body = JSON.parse(options.body);
      actorCalls.push({
        path: url.pathname,
        cap: url.searchParams.get('maxTotalChargeUsd'),
        body
      });
      if (url.pathname.includes('shopee-scraper')) {
        return response(200, [{ title: 'Shopee pick', searchTerm: 'produk viral', soldRecent: 80, price: 25000 }]);
      }
      if (url.pathname.includes('tokopedia-scraper')) {
        return response(200, [{ title: 'Tokopedia pick', soldCount: 30, price: 45000 }]);
      }
      return response(200, [{ title: 'TikTok pick', unitsSold7d: 100, revenue7d: 600, price: 5 }]);
    }
    if (url.pathname.endsWith('/market_trending_snapshots')) {
      persisted = JSON.parse(options.body);
      return response(201, null);
    }
    return response(200, []);
  };

  const result = await invoke('POST', {
    action: 'run',
    confirmed: true,
    confirmedCostUsd: 0.165
  });

  assert.equal(result.statusCode, 200);
  assert.equal(result.body.persisted, true);
  assert.equal(result.body.snapshot.products.length, 3);
  assert.equal(persisted.id, 1);
  assert.deepEqual(actorCalls.map(call => call.cap).sort(), ['0.030', '0.035', '0.100']);
  const shopee = actorCalls.find(call => call.path.includes('shopee-scraper'));
  const tokopedia = actorCalls.find(call => call.path.includes('tokopedia-scraper'));
  const tiktok = actorCalls.find(call => call.path.includes('tiktok-shop-top-products-scraper'));
  assert.deepEqual(shopee.body.searchTerms, ['produk viral', 'terlaris', 'produk trending']);
  assert.equal(tokopedia.body.keywords, undefined);
  assert.equal(tiktok.body.period, 'last7Day');
  assert.equal(result.body.snapshot.products.find(item => item.marketplace === 'TikTok Shop').period, 'last_7_days');
  assert.match(result.body.snapshot.products.find(item => item.marketplace === 'Shopee').periodLabel, /bulanan/);
});

test('returns scraped data and surfaces snapshot persistence failure', async () => {
  global.fetch = async input => {
    const url = new URL(String(input));
    const authResponse = mockAuthAndProfile(url);
    if (authResponse) return authResponse;
    if (url.pathname.includes('/v2/acts/')) return response(200, [{ title: 'Fetched product' }]);
    if (url.pathname.endsWith('/market_trending_snapshots')) return response(500, { message: 'database unavailable' });
    return response(200, []);
  };

  const result = await invoke('POST', {
    action: 'run',
    confirmed: true,
    confirmedCostUsd: 0.165
  });

  assert.equal(result.statusCode, 200);
  assert.equal(result.body.persisted, false);
  assert.match(result.body.persistenceError, /Permintaan ke Supabase gagal/);
  assert.equal(result.body.snapshot.products.length, 3);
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
