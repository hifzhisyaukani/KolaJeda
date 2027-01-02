const { sendJson, readBody, requireUser, serviceRequest, getAppSecrets, handleError } = require('../lib/server');

const MAX_ITEMS = 25;
const ACTORS = {
  Shopee: { id: 'lergassy~shopee-scraper', unitPrice: 0.001, startPrice: 0.005 },
  Tokopedia: { id: 'memo23~tokopedia-scraper', unitPrice: 0.0012, startPrice: 0.005 },
  'TikTok Shop': { id: 'lergassy~tiktok-shop-top-products-scraper', unitPrice: 0.003, startPrice: 0.025 }
};

function estimate(markets) {
  return markets.map(market => {
    const actor = ACTORS[market];
    return {
      marketplace: market,
      items: MAX_ITEMS,
      estimatedMaxUsd: Number((actor.startPrice + actor.unitPrice * MAX_ITEMS).toFixed(3))
    };
  });
}

function actorInput(market, keyword) {
  if (market === 'Shopee') {
    return { mode: 'search', country: 'ID', searchTerms: [keyword], sortBy: 'sales', maxItems: MAX_ITEMS };
  }
  if (market === 'Tokopedia') {
    return { keywords: [keyword], maxItems: MAX_ITEMS, maxItemsPerSource: MAX_ITEMS, sortBy: 'reviews', compact: true };
  }
  return {
    keywords: [keyword],
    country: 'ID',
    period: 'last7Day',
    sortBy: 'unitsSold',
    maxResultsPerSource: MAX_ITEMS,
    addAnalytics: false
  };
}

async function runActor(token, market, keyword, maxCostUsd) {
  const actor = ACTORS[market];
  const url = new URL(`https://api.apify.com/v2/acts/${actor.id}/run-sync-get-dataset-items`);
  url.searchParams.set('timeout', '300');
  url.searchParams.set('maxTotalChargeUsd', maxCostUsd.toFixed(3));
  const response = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(actorInput(market, keyword)),
    signal: AbortSignal.timeout(310000)
  });
  const text = await response.text();
  if (!response.ok) {
    console.error(`Apify ${market} run failed:`, response.status);
    throw new Error(`${market}: Actor gagal dijalankan. Cek token, saldo, dan status Actor di Apify.`);
  }
  let items;
  try {
    items = text ? JSON.parse(text) : [];
  } catch {
    throw new Error(`${market}: respons Actor tidak berformat JSON.`);
  }
  if (!Array.isArray(items)) throw new Error(`${market}: dataset Actor tidak berbentuk daftar.`);
  return items.filter(item => item && item.type !== 'error' && !item.error);
}

function normalize(market, keyword, item) {
  return {
    marketplace: market,
    keyword,
    title: item.title || item.productName || item.name || 'Produk tanpa nama',
    price: item.price == null ? (item.avgSellingPrice == null ? null : item.avgSellingPrice) : item.price,
    currency: item.currency || item.priceCurrency || (market === 'TikTok Shop' ? 'USD' : 'IDR'),
    unitsSold: item.soldRecent ?? item.unitsSold ?? item.soldCount ?? null,
    revenue: item.estimatedMonthlyRevenue ?? item.revenue ?? null,
    rating: item.rating ?? null,
    shop: item.shopName || item.shop || null,
    url: item.url || item.productUrl || null,
    source: item.source || item.marketplace || market,
    scrapedAt: item.scrapedAt || new Date().toISOString(),
    raw: item
  };
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed.' });
  try {
    const user = await requireUser(req, ['Super Admin']);
    const body = readBody(req);
    const keyword = typeof body.keyword === 'string' ? body.keyword.trim() : '';
    const markets = Array.isArray(body.marketplaces) ? [...new Set(body.marketplaces)] : [];
    if (!keyword || keyword.length > 100) return sendJson(res, 400, { error: 'Kata kunci harus diisi (maksimal 100 karakter).' });
    if (!markets.length || markets.some(market => !Object.prototype.hasOwnProperty.call(ACTORS, market))) {
      return sendJson(res, 400, { error: 'Pilih minimal satu marketplace yang didukung.' });
    }
    const estimates = estimate(markets);
    if (body.action === 'estimate') return sendJson(res, 200, { keyword, estimates, totalEstimatedMaxUsd: Number(estimates.reduce((sum, item) => sum + item.estimatedMaxUsd, 0).toFixed(3)), maxItems: MAX_ITEMS });
    if (body.action !== 'run') return sendJson(res, 400, { error: 'Action tidak valid.' });
    if (body.confirmed !== true || Number(body.confirmedCostUsd) !== Number(estimates.reduce((sum, item) => sum + item.estimatedMaxUsd, 0).toFixed(3))) {
      return sendJson(res, 400, { error: 'Persetujuan biaya wajib diberikan setelah estimasi ditampilkan.' });
    }
    const secrets = await getAppSecrets(user.url, user.serviceKey, ['APIFY_API_TOKEN']);
    const apifyToken = secrets.APIFY_API_TOKEN || process.env.APIFY_API_TOKEN || '';
    if (!apifyToken) return sendJson(res, 503, { error: 'APIFY_API_TOKEN belum dikonfigurasi. Isi di Super Admin > Integrasi/API Key atau Vercel env.' });

    const results = await Promise.all(markets.map(async market => {
      try {
        const items = await runActor(
          apifyToken,
          market,
          keyword,
          estimates.find(item => item.marketplace === market).estimatedMaxUsd
        );
        return { marketplace: market, products: items.map(item => normalize(market, keyword, item)) };
      } catch (error) {
        return { marketplace: market, error: error.message, products: [] };
      }
    }));
    const products = results.flatMap(result => result.products);
    let persisted = false;
    let persistenceError = null;
    if (products.length) {
      try {
        await serviceRequest(user.url, user.serviceKey, '/rest/v1/market_research_runs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' },
          body: JSON.stringify({
            user_id: user.authUser.id,
            keyword,
            marketplaces: markets,
            estimated_max_usd: Number(estimates.reduce((sum, item) => sum + item.estimatedMaxUsd, 0).toFixed(3)),
            results: products
          })
        });
        persisted = true;
      } catch (error) {
        persistenceError = error.message;
      }
    }
    sendJson(res, 200, {
      keyword,
      estimates,
      results,
      products,
      scrapedAt: new Date().toISOString(),
      persisted,
      persistenceError
    });
  } catch (error) {
    handleError(res, error);
  }
};
