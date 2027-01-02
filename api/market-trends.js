const { sendJson, readBody, requireUser, serviceRequest, getAppSecrets, handleError } = require('../lib/server');

const MAX_ITEMS = 25;
const SNAPSHOT_ID = 1;
const SHOPEE_SEARCH_TERMS = ['produk viral', 'terlaris', 'produk trending'];
const ACTORS = {
  Shopee: { id: 'lergassy~shopee-scraper', unitPrice: 0.001, startPrice: 0.005 },
  Tokopedia: { id: 'memo23~tokopedia-scraper', unitPrice: 0.0012, startPrice: 0.005 },
  'TikTok Shop': { id: 'lergassy~tiktok-shop-top-products-scraper', unitPrice: 0.003, startPrice: 0.025 }
};
const SOURCE_INFO = {
  Shopee: {
    period: 'sales_last_month',
    periodLabel: 'Best seller untuk kueri pilihan; unit terjual adalah estimasi bulanan Shopee, bukan 7 hari.'
  },
  Tokopedia: {
    period: 'popular_feed',
    periodLabel: 'Feed populer dan best seller Tokopedia; periode penjualan tidak ditentukan.'
  },
  'TikTok Shop': {
    period: 'last_7_days',
    periodLabel: 'Unit terjual dan revenue untuk 7 hari terakhir menurut data TikTok Shop.'
  }
};

function estimates() {
  return Object.entries(ACTORS).map(([marketplace, actor]) => ({
    marketplace,
    items: MAX_ITEMS,
    estimatedMaxUsd: Number((actor.startPrice + actor.unitPrice * MAX_ITEMS).toFixed(3))
  }));
}

function totalCost(items) {
  return Number(items.reduce((sum, item) => sum + item.estimatedMaxUsd, 0).toFixed(3));
}

function actorInput(marketplace) {
  if (marketplace === 'Shopee') {
    return {
      mode: 'search',
      country: 'ID',
      searchTerms: SHOPEE_SEARCH_TERMS,
      sortBy: 'sales',
      maxItems: MAX_ITEMS
    };
  }
  if (marketplace === 'Tokopedia') {
    return { maxItems: MAX_ITEMS, maxItemsPerSource: MAX_ITEMS, compact: true };
  }
  return {
    country: 'ID',
    period: 'last7Day',
    sortBy: 'unitsSold',
    maxResultsPerSource: MAX_ITEMS,
    addAnalytics: false
  };
}

async function runActor(token, marketplace, maxCostUsd) {
  const actor = ACTORS[marketplace];
  const url = new URL(`https://api.apify.com/v2/acts/${actor.id}/run-sync-get-dataset-items`);
  url.searchParams.set('timeout', '270');
  url.searchParams.set('maxTotalChargeUsd', maxCostUsd.toFixed(3));
  const response = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(actorInput(marketplace)),
    signal: AbortSignal.timeout(280000)
  });
  const text = await response.text();
  if (!response.ok) {
    console.error(`Apify ${marketplace} trend feed failed:`, response.status);
    throw new Error(`${marketplace}: data feed gagal dimuat. Cek token, saldo, dan status Actor di Apify.`);
  }
  let items;
  try {
    items = text ? JSON.parse(text) : [];
  } catch {
    throw new Error(`${marketplace}: respons Actor tidak berformat JSON.`);
  }
  if (!Array.isArray(items)) throw new Error(`${marketplace}: dataset Actor tidak berbentuk daftar.`);
  return items.filter(item => item && item.type !== 'error' && !item.error);
}

function normalize(marketplace, item) {
  const source = SOURCE_INFO[marketplace];
  const isTikTok = marketplace === 'TikTok Shop';
  return {
    marketplace,
    period: source.period,
    periodLabel: source.periodLabel,
    sourceKeyword: item.searchTerm || item.keyword || null,
    title: item.title || item.productName || item.name || 'Produk tanpa nama',
    price: item.price ?? item.minPrice ?? item.avgSellingPrice ?? null,
    currency: item.priceCurrency || item.currency || (isTikTok ? 'USD' : 'IDR'),
    unitsSold: isTikTok
      ? (item.unitsSold7d ?? item.unitsSold ?? null)
      : (item.soldRecent ?? item.unitsSold ?? item.soldCount ?? null),
    revenue: isTikTok
      ? (item.revenue7d ?? item.revenue ?? null)
      : (item.estimatedMonthlyRevenue ?? item.revenue ?? null),
    rating: item.rating ?? null,
    shop: item.shopName || item.shop || null,
    url: item.url || item.productUrl || null,
    imageUrl: item.imageUrl || null
  };
}

function formatSnapshot(row) {
  if (!row) return null;
  return {
    products: row.results || [],
    sources: row.sources || [],
    scrapedAt: row.scraped_at,
    totalEstimatedMaxUsd: Number(row.estimated_max_usd)
  };
}

async function readSnapshot(user) {
  const rows = await serviceRequest(
    user.url,
    user.serviceKey,
    `/rest/v1/market_trending_snapshots?id=eq.${SNAPSHOT_ID}&select=id,results,sources,scraped_at,estimated_max_usd&limit=1`
  );
  return Array.isArray(rows) && rows.length ? formatSnapshot(rows[0]) : null;
}

module.exports = async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const user = await requireUser(req);
      return sendJson(res, 200, { snapshot: await readSnapshot(user) });
    }
    if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed.' });

    const body = readBody(req);
    if (body.action !== 'estimate' && body.action !== 'run') {
      return sendJson(res, 400, { error: 'Action tidak valid.' });
    }
    const user = await requireUser(req, body.action === 'run' ? ['Super Admin'] : undefined);
    const costEstimates = estimates();
    const totalEstimatedMaxUsd = totalCost(costEstimates);
    if (body.action === 'estimate') {
      return sendJson(res, 200, {
        estimates: costEstimates,
        totalEstimatedMaxUsd,
        maxItems: MAX_ITEMS,
        sources: SOURCE_INFO
      });
    }
    if (body.confirmed !== true || Number(body.confirmedCostUsd) !== totalEstimatedMaxUsd) {
      return sendJson(res, 400, { error: 'Persetujuan biaya wajib diberikan setelah estimasi ditampilkan.' });
    }
    const secrets = await getAppSecrets(auth.url, auth.serviceKey, ['APIFY_API_TOKEN']);
    const apifyToken = secrets.APIFY_API_TOKEN || process.env.APIFY_API_TOKEN || '';
    if (!apifyToken) {
      return sendJson(res, 503, { error: 'APIFY_API_TOKEN belum dikonfigurasi. Isi di Super Admin > Integrasi/API Key atau Vercel env.' });
    }

    const results = await Promise.all(Object.keys(ACTORS).map(async marketplace => {
      try {
        const actorEstimate = costEstimates.find(item => item.marketplace === marketplace);
        const items = await runActor(apifyToken, marketplace, actorEstimate.estimatedMaxUsd);
        return { marketplace, ...SOURCE_INFO[marketplace], products: items.map(item => normalize(marketplace, item)) };
      } catch (error) {
        return { marketplace, ...SOURCE_INFO[marketplace], error: error.message, products: [] };
      }
    }));
    const products = results.flatMap(result => result.products);
    if (!products.length) {
      return sendJson(res, 200, {
        snapshot: null,
        results,
        persisted: false,
        totalEstimatedMaxUsd
      });
    }

    const snapshotRow = {
      id: SNAPSHOT_ID,
      results: products,
      sources: results.map(({ marketplace, period, periodLabel, error }) => ({
        marketplace,
        period,
        periodLabel,
        error: error || null
      })),
      scraped_at: new Date().toISOString(),
      estimated_max_usd: totalEstimatedMaxUsd,
      refreshed_by: user.authUser.id
    };
    let persisted = false;
    let persistenceError = null;
    try {
      await serviceRequest(user.url, user.serviceKey, '/rest/v1/market_trending_snapshots?on_conflict=id', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify(snapshotRow)
      });
      persisted = true;
    } catch (error) {
      persistenceError = error.message;
    }
    sendJson(res, 200, {
      snapshot: formatSnapshot(snapshotRow),
      results,
      persisted,
      persistenceError,
      totalEstimatedMaxUsd
    });
  } catch (error) {
    handleError(res, error);
  }
};
