/* ==========================================================================
   OPS MODULES — AI & COMMERCE:
   AI Command Center, AI Trend Intelligence (Shopee/Tokped/TikTok/IG),
   Digital Marketing & Ads Ops, Dropship Hub + Margin Calculator
   ========================================================================== */
window.KJ = window.KJ || {};
KJ.modules = KJ.modules || {};
KJ.trendPlatformFilter = 'Semua';

/* 1. AI COMMAND CENTER */
KJ.modules['ai-command'] = function () {
  const liveAi = KJ.remoteAuth && KJ.publicConfig && KJ.publicConfig.hasGemini;
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
      <div>
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
          <h2 style="font-size:22px;">AI Command Center</h2>
          ${KJ.divBadge('ai')}
        </div>
        <p style="font-size:13.5px;color:var(--kj-text-muted);">
          Asisten strategi lintas divisi yang membaca data live workspace Anda.
          Mode aktif: <strong>${KJ.remoteAuth ? (liveAi ? 'Gemini API (server-side)' : 'Gemini belum dikonfigurasi') : (KJ.isHosted ? 'Backend belum dikonfigurasi' : 'KolaJeda Local Strategy Engine (Data Demo)')}</strong>
        </p>
      </div>
      <button class="btn btn-secondary btn-sm" onclick="KJ.setOpsTab('governance')">Atur API Key Gemini</button>
    </div>

    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
      <button class="filter-pill" onclick="KJ.sendAiQuickPrompt('Analisis produk tren paling menguntungkan minggu ini untuk dropship & B2B dari Shopee dan TikTok')">Analisis Produk Tren Dropship</button>
      <button class="filter-pill" onclick="KJ.sendAiQuickPrompt('Audit seluruh kampanye iklan Shopee, Tokopedia, TikTok, dan Instagram yang sedang berjalan')">Audit Kampanye Iklan</button>
      <button class="filter-pill" onclick="KJ.sendAiQuickPrompt('Ringkas kondisi keuangan, piutang invoice, dan peluang bundling Software + Digital Marketing')">Ringkas Keuangan & Bundling</button>
      <button class="filter-pill" onclick="KJ.sendAiQuickPrompt('Buatkan ide 3 konten TikTok & Instagram untuk @kolajeda_id berdasarkan tren terkini')">Ide Konten @kolajeda_id</button>
    </div>

    <div class="card ai-chat-container">
      <div class="ai-chat-messages" id="ai-chat-messages">
        ${KJ.state.aiMessages.map(m => `
          <div class="ai-msg ${m.role === 'user' ? 'user' : 'assistant'}">${KJ.esc(m.text)}</div>
        `).join('')}
      </div>
      <form onsubmit="KJ.handleAiChatSubmit(event)" style="display:flex;gap:10px;padding:14px;border-top:1px solid var(--kj-border);background:#FFFFFF;">
        <input id="ai-chat-input" class="form-input" placeholder="Tanyakan strategi software, riset tren Shopee/TikTok/IG/Tokped, atau margin B2B..." required />
        <button class="btn btn-primary" type="submit">Kirim</button>
      </form>
    </div>
  `;
};

KJ.sendAiQuickPrompt = function (text) {
  const inp = document.getElementById('ai-chat-input');
  if (inp) {
    inp.value = text;
    KJ.runAiPrompt(text);
  }
};

KJ.handleAiChatSubmit = function (e) {
  e.preventDefault();
  const inp = document.getElementById('ai-chat-input');
  const text = inp.value.trim();
  if (!text) return;
  inp.value = '';
  KJ.runAiPrompt(text);
};

KJ.buildLocalAiResponse = function (prompt) {
  const q = prompt.toLowerCase();
  const s = KJ.state;

  if (q.includes('iklan') || q.includes('ads') || q.includes('audit') || q.includes('roas')) {
    const rows = s.adsCampaigns.map(c => {
      const roas = (c.revenue / c.spend).toFixed(2);
      const statusNote = Number(roas) >= 5.5 ? 'SCALE (+20% budget harian)' : (Number(roas) >= 4.5 ? 'PERTAHANKAN & tes variasi hook' : 'OPTIMASI SEGERA (matikan keyword boros & perbaiki foto utama)');
      return `• ${c.name} [${c.platform}] — Spend ${KJ.fmtIDR(c.spend)} → Omzet ${KJ.fmtIDR(c.revenue)} (ROAS ${roas}x)\n  Aksi: ${statusNote}`;
    }).join('\n\n');
    return `Hasil AI Audit Kampanye Digital Marketing:\n\n${rows}\n\nCatatan: Pastikan setiap landing page/halaman produk memuat manfaat utama di 3 detik pertama agar rasio konversi naik tanpa menambah CPC.`;
  }

  if (q.includes('konten') || q.includes('medsos') || q.includes('instagram') || q.includes('reels')) {
    const t0 = s.aiTrends[0];
    return `Rekomendasi 3 Konten Tenang untuk @kolajeda_id:\n\n1. Instagram Carousel (1:1) — Pilar Problem & Perspective:\n   Judul: "Kenapa Bisnis Dropship & UMKM Sering Boncos Meski Omzet Naik?"\n   Isi: Bedah kebocoran fee marketplace 8,5% + ACOS iklan, lalu tunjukkan cara hitung margin bersih sebelum pasang iklan.\n\n2. TikTok Video (9:16) — Pilar Build in Public:\n   Judul: "Satu Dashboard Tenang untuk Software + Riset Tren Shopee/TikTok"\n   Isi: Tunjukkan cuplikan AI Trend Radar yang mendeteksi "${t0 ? t0.keyword : 'Produk Viral'}" lalu otomatis masuk ke katalog B2B.\n\n3. Instagram Single/Carousel — Pilar Brand Intro:\n   Judul: "Alat Digital Tidak Harus Ribut."\n   Isi: Kontras antarmuka penuh notifikasi vs alur kerja KolaJeda yang bersih dan fokus.`;
  }

  if (q.includes('tren') || q.includes('produk') || q.includes('dropship') || q.includes('shopee') || q.includes('tiktok') || q.includes('b2b')) {
    const sorted = [...s.aiTrends].sort((a, b) => b.velocity - a.velocity);
    const top = sorted.slice(0, 3);
    const lines = top.map((t, i) => {
      const estFee = Math.round(t.avgPrice * (s.settings.marketplaceFeeDefault / 100));
      const estAds = Math.round(t.avgPrice * (s.settings.adsBudgetRatioDefault / 100));
      const net = t.avgPrice - t.estCogs - estFee - estAds;
      const pct = ((net / t.avgPrice) * 100).toFixed(1);
      return `${i + 1}. ${t.keyword} (Skor Tren ${t.velocity}/100 | ${t.platforms.join(', ')})\n   • Harga Pasar: ${KJ.fmtIDR(t.avgPrice)} | Est. HPP: ${KJ.fmtIDR(t.estCogs)}\n   • Est. Profit Bersih (setelah fee ${s.settings.marketplaceFeeDefault}% & iklan ${s.settings.adsBudgetRatioDefault}%): ${KJ.fmtIDR(net)} (${pct}%)\n   • Hook Rekomendasi: ${t.hook}`;
    }).join('\n\n');
    return `Analisis AI Trend & Margin (Lintas Shopee, Tokopedia, TikTok, Instagram):\n\n${lines}\n\nRekomendasi Eksekusi KolaJeda:\n• Mulai tes pasar via dropship satuan pada #1 & #3 untuk validasi CTR 3 hari.\n• Untuk #2 (Tumbler Matte 900ml), fokuskan penawaran B2B korporat grafir logo (MOQ 25+) agar tidak perang harga di ritel.`;
  }

  const paid = s.invoices.filter(i => i.status === 'Lunas').reduce((a, b) => a + b.amount, 0);
  const pending = s.invoices.filter(i => i.status !== 'Lunas').reduce((a, b) => a + b.amount, 0);
  return `Ringkasan Strategis Workspace KolaJeda:\n\n• Keuangan: Pendapatan lunas ${KJ.fmtIDR(paid)} | Piutang tertunda ${KJ.fmtIDR(pending)} (${s.invoices.filter(i => i.status !== 'Lunas').length} invoice).\n• CRM & Proyek: ${s.leads.length} lead aktif di pipeline dan ${s.projects.length} proyek tercatat.\n• Peluang Bundling Tinggi: Klien software seperti "${s.leads[0] ? s.leads[0].company : 'Klien Baru'}" dapat ditawarkan paket gabungan "Custom Web App + Setup AI Marketplace Funnel" untuk meningkatkan nilai kontrak sebesar 30–45%.\n\nTips: Anda juga dapat memasukkan Gemini API Key di menu Pengaturan agar asisten ini terhubung langsung ke model Gemini secara real-time.`;
};

KJ.runAiPrompt = async function (text) {
  KJ.state.aiMessages.push({ role: 'user', text });
  KJ.saveState();
  KJ.renderOpsPortal();

  let reply = '';

  if (KJ.remoteAuth) {
    try {
      const ctx = JSON.stringify({
        marketResearch: KJ.lastMarketResearch || null
      });
      const result = await KJ.apiRequest('/api/ai', {
        method: 'POST',
        body: JSON.stringify({ prompt: text, context: JSON.parse(ctx) })
      });
      reply = result.text;
    } catch (err) {
      reply = `Analisis gagal: ${err.message}`;
    }
  } else {
    reply = KJ.buildLocalAiResponse(text);
  }

  KJ.state.aiMessages.push({ role: 'assistant', text: reply });
  KJ.log('Menjalankan analisis di AI Command Center.');
  KJ.renderOpsPortal();
  const box = document.getElementById('ai-chat-messages');
  if (box) box.scrollTop = box.scrollHeight;
};

/* 2. AI TREND & MARKET INTELLIGENCE (Shopee, Tokopedia, TikTok, Instagram) */
KJ.modules['ai-trends'] = function () {
  if (KJ.remoteAuth) return KJ.renderLiveMarketPanel();
  const platforms = ['Semua', 'Shopee', 'Tokopedia', 'TikTok', 'Instagram'];
  const filtered = KJ.state.aiTrends.filter(t => KJ.trendPlatformFilter === 'Semua' || t.platforms.includes(KJ.trendPlatformFilter));

  return `
    <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
      <div>
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
          <h2 style="font-size:22px;">AI Trend & Market Intelligence</h2>
          ${KJ.divBadge('ai')} ${KJ.divBadge('marketing')}
        </div>
        <p style="font-size:13.5px;color:var(--kj-text-muted);">Pemantauan tren produk, keyword pencarian, dan sudut konten lintas <strong>Shopee, Tokopedia, TikTok, dan Instagram</strong>.</p>
      </div>
    </div>

    <div class="card card-pad card-warm" style="margin-bottom:20px;">
      <h3 style="font-size:16px;margin-bottom:10px;">AI Deep Market Analyzer</h3>
      <form onsubmit="KJ.runMarketTrendScan(event)" class="form-grid-3" style="align-items:end;">
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">Kata Kunci Produk / Niche</label>
          <input class="form-input" name="keyword" required placeholder="Contoh: Humidifier Aromaterapi Kayu" />
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">Kanal Fokus Utama</label>
          <select class="form-select" name="platform">
            <option value="TikTok & Shopee">TikTok + Shopee</option>
            <option value="Shopee & Tokopedia">Shopee + Tokopedia</option>
            <option value="Instagram & TikTok">Instagram + TikTok</option>
            <option value="Semua Kanal">Shopee + Tokopedia + TikTok + Instagram</option>
          </select>
        </div>
        <div>
          <button class="btn btn-primary" type="submit" style="width:100%;">Analisis Tren Sekarang</button>
        </div>
      </form>
    </div>

    <div class="filter-pills">
      ${platforms.map(pf => `
        <button class="filter-pill ${KJ.trendPlatformFilter === pf ? 'active' : ''}" onclick="KJ.setTrendPlatform('${pf}')">${pf}</button>
      `).join('')}
    </div>

    <div class="card">
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Produk / Kata Kunci Tren</th>
              <th>Kanal Sumber</th>
              <th>Velocity</th>
              <th>Harga Pasar & HPP</th>
              <th>Hook & Hashtag AI</th>
              <th>Eksekusi Cepat</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.map((t, idx) => {
              const realIdx = KJ.state.aiTrends.findIndex(x => x.id === t.id);
              const grossMargin = Math.round(((t.avgPrice - t.estCogs) / t.avgPrice) * 100);
              return `
                <tr>
                  <td>
                    <strong>${KJ.esc(t.keyword)}</strong>
                    <div style="font-size:12px;color:var(--kj-text-muted);">${KJ.esc(t.category)} · ${KJ.esc(t.estDemand)}</div>
                    <div style="font-size:11.5px;color:var(--kj-text-muted);">Kompetisi: ${KJ.esc(t.competition)}</div>
                  </td>
                  <td>
                    <div style="display:flex;flex-wrap:wrap;gap:4px;">
                      ${t.platforms.map(p => `<span class="badge badge-info">${KJ.esc(p)}</span>`).join('')}
                    </div>
                  </td>
                  <td><span class="badge badge-success mono">${t.velocity}/100</span></td>
                  <td class="mono" style="font-size:12.5px;">
                    <div>Jual: ${KJ.fmtIDR(t.avgPrice)}</div>
                    <div style="color:var(--kj-text-muted);">HPP: ${KJ.fmtIDR(t.estCogs)} (${grossMargin}% gross)</div>
                  </td>
                  <td style="max-width:260px;">
                    <div style="font-size:12.5px;">${KJ.esc(t.hook)}</div>
                    <div class="mono" style="font-size:11px;color:var(--kj-primary);margin-top:4px;">${KJ.esc(t.hashtags)}</div>
                  </td>
                  <td>
                    <div style="display:flex;flex-direction:column;gap:6px;">
                      <button class="btn btn-secondary btn-xs" onclick="KJ.pushTrendToB2B(${realIdx})">+ Katalog B2B</button>
                      <button class="btn btn-ghost btn-xs" onclick="KJ.pushTrendToSocial(${realIdx})">+ Planner Medsos</button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

KJ.renderLiveMarketPanel = function () {
  const research = KJ.liveMarketResearch;
  const rows = research && Array.isArray(research.products) ? research.products : [];
  const trendSnapshot = KJ.marketTrendSnapshot;
  const trendProducts = trendSnapshot && Array.isArray(trendSnapshot.products) ? trendSnapshot.products : [];
  const trendSources = trendSnapshot && Array.isArray(trendSnapshot.sources) ? trendSnapshot.sources : [];
  const canRefreshTrends = KJ.session && KJ.session.role === 'Super Admin'
    && KJ.publicConfig && KJ.publicConfig.hasApify;
  return `
    <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
      <div>
        <h2 style="font-size:22px;">AI Trend & Market Intelligence</h2>
        <p style="font-size:13.5px;color:var(--kj-text-muted);">Feed produk populer Shopee, Tokopedia, dan TikTok Shop Indonesia. Periode data mengikuti sumber masing-masing.</p>
      </div>
    </div>
    <div class="card card-pad" style="margin-bottom:20px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px;">
        <div>
          <h3 style="font-size:16px;">Tren pasar terbaru</h3>
          <p style="font-size:12px;color:var(--kj-text-muted);margin-top:4px;">Snapshot tersimpan ditampilkan otomatis. Scrape baru hanya berjalan setelah estimasi biaya disetujui.</p>
        </div>
        <button class="btn btn-primary btn-sm" onclick="KJ.requestMarketTrendRefresh()" ${KJ.marketTrendRefreshing || !canRefreshTrends ? 'disabled' : ''}>
          ${KJ.marketTrendRefreshing ? 'Mengambil data...' : (trendSnapshot ? 'Refresh feed' : 'Ambil tren pertama kali')}
        </button>
      </div>
      ${!KJ.publicConfig || !KJ.publicConfig.hasApify
        ? '<p style="font-size:12px;color:var(--kj-text-muted);margin-bottom:10px;">Refresh belum tersedia karena Apify belum dikonfigurasi di Vercel.</p>'
        : (!KJ.session || KJ.session.role !== 'Super Admin'
          ? '<p style="font-size:12px;color:var(--kj-text-muted);margin-bottom:10px;">Hanya Super Admin yang dapat menjalankan refresh berbayar.</p>'
          : '')}
      ${KJ.marketTrendLoading ? '<p style="font-size:13px;color:var(--kj-text-muted);">Memuat snapshot tren tersimpan...</p>' : ''}
      ${KJ.marketTrendLoadError ? `<p class="badge badge-error" style="margin-bottom:10px;">Gagal memuat snapshot: ${KJ.esc(KJ.marketTrendLoadError)}</p>` : ''}
      ${KJ.marketTrendRefreshMessage ? `<p style="font-size:13px;margin-bottom:10px;">${KJ.esc(KJ.marketTrendRefreshMessage)}</p>` : ''}
      ${trendSnapshot ? `
        <p style="font-size:12px;color:var(--kj-text-muted);margin-bottom:10px;">Snapshot diperbarui ${KJ.esc(trendSnapshot.scrapedAt)} · batas biaya run US$${KJ.esc(trendSnapshot.totalEstimatedMaxUsd)}.</p>
        ${trendSources.filter(source => source.error).map(source => `<p class="badge badge-error" style="margin-bottom:8px;">${KJ.esc(source.marketplace)}: ${KJ.esc(source.error)}</p>`).join('')}
        ${trendProducts.length ? `
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Marketplace</th><th>Produk</th><th>Periode / sinyal</th><th>Harga</th><th>Terjual / revenue</th><th>Toko</th><th>Aksi</th></tr></thead>
              <tbody>${trendProducts.map((item, idx) => `
                <tr>
                  <td>${KJ.esc(item.marketplace)}</td>
                  <td><strong>${KJ.esc(item.title)}</strong>${item.sourceKeyword ? `<div style="font-size:11px;color:var(--kj-text-muted);">Kueri: ${KJ.esc(item.sourceKeyword)}</div>` : ''}</td>
                  <td style="font-size:12px;">${KJ.esc(item.periodLabel)}</td>
                  <td class="mono">${item.price == null ? '—' : `${KJ.esc(item.currency)} ${Number(item.price).toLocaleString('id-ID')}`}</td>
                  <td>${item.unitsSold == null ? '—' : KJ.esc(item.unitsSold)}${item.revenue == null ? '' : `<div style="font-size:11px;color:var(--kj-text-muted);">Est. revenue: ${KJ.esc(item.marketplace === 'TikTok Shop' ? 'USD' : item.currency)} ${KJ.esc(item.revenue)}</div>`}</td>
                  <td>${item.shop ? KJ.esc(item.shop) : '—'}</td>
                  <td>
                    <div style="display:flex;flex-direction:column;gap:6px;min-width:120px;">
                      ${item.url ? `<a class="btn btn-secondary btn-xs" href="${KJ.esc(item.url)}" target="_blank" rel="noopener noreferrer">Buka Toko</a>` : ''}
                      <button class="btn btn-primary btn-xs" onclick="KJ.openDropshipOutreach('snapshot', ${idx})">Chat Dropship</button>
                    </div>
                  </td>
                </tr>
              `).join('')}</tbody>
            </table>
          </div>
        ` : '<p>Snapshot belum berisi produk dari Actor.</p>'}
      ` : '<div class="card card-warm card-pad">Belum ada snapshot tren tersimpan. Klik “Ambil tren pertama kali” untuk melihat estimasi, lalu setujui sebelum Actor berbayar dijalankan.</div>'}
      <p style="font-size:11.5px;color:var(--kj-text-muted);margin-top:10px;">TikTok Shop memakai data 7 hari. Shopee memakai kueri pilihan dan sinyal penjualan bulanan; Tokopedia memakai feed populer tanpa periode penjualan yang ditentukan. Ketiganya bukan perbandingan periode yang setara.</p>
    </div>
    <div class="card card-pad card-warm" style="margin-bottom:20px;">
      <h3 style="font-size:16px;margin-bottom:10px;">Riset produk marketplace</h3>
      <p style="font-size:12px;color:var(--kj-text-muted);margin-bottom:10px;">Riset opsional berdasarkan kata kunci tertentu.</p>
      <form onsubmit="KJ.runMarketTrendScan(event)" class="form-grid-3" style="align-items:end;">
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">Kata kunci / niche</label>
          <input class="form-input" name="keyword" required maxlength="100" placeholder="Contoh: lampu meja minimalis" />
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">Marketplace</label>
          <select class="form-select" name="platform">
            <option value="Semua Kanal">Shopee + Tokopedia + TikTok Shop</option>
            <option value="Shopee">Shopee</option>
            <option value="Tokopedia">Tokopedia</option>
            <option value="TikTok Shop">TikTok Shop</option>
          </select>
        </div>
        <button class="btn btn-primary" type="submit">Ambil data & estimasi biaya</button>
      </form>
      <p style="font-size:12px;color:var(--kj-text-muted);margin-top:10px;">Maksimal 25 produk per marketplace. Biaya maksimum ditampilkan dan perlu disetujui sebelum Actor dijalankan.</p>
    </div>
    ${research ? `
      <div class="card card-pad" style="margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          <div><strong>Hasil untuk “${KJ.esc(research.keyword)}”</strong><div style="font-size:12px;color:var(--kj-text-muted);">Diambil ${KJ.esc(research.scrapedAt)} · maksimum biaya yang disetujui US$${KJ.esc(research.totalEstimatedMaxUsd)} · ${research.persisted ? 'tersimpan di Supabase' : 'belum tersimpan ke database'}</div></div>
          <button class="btn btn-secondary btn-sm" onclick="KJ.analyzeLiveMarket()">Analisis hasil dengan Gemini</button>
        </div>
        ${research.persistenceError ? `<p class="badge badge-error" style="margin-top:10px;">Data scrape berhasil, tetapi gagal disimpan: ${KJ.esc(research.persistenceError)}</p>` : ''}
        ${research.results.filter(result => result.error).map(result => `<p class="badge badge-error" style="margin-top:10px;">${KJ.esc(result.marketplace)}: ${KJ.esc(result.error)}</p>`).join('')}
        ${KJ.liveMarketAnalysis ? `<div class="card card-warm card-pad" style="margin-top:14px;white-space:pre-wrap;">${KJ.esc(KJ.liveMarketAnalysis)}</div>` : ''}
      </div>
      <div class="card" style="margin-bottom:18px;"><div class="table-wrap"><table class="data-table">
        <thead><tr><th>Marketplace</th><th>Produk</th><th>Harga</th><th>Terjual / Revenue terukur</th><th>Rating / Toko</th><th>Aksi</th></tr></thead>
        <tbody>${rows.map((item, idx) => `
          <tr>
            <td>${KJ.esc(item.marketplace)}</td>
            <td><strong>${KJ.esc(item.title)}</strong></td>
            <td class="mono">${item.price == null ? '—' : `${KJ.esc(item.currency)} ${Number(item.price).toLocaleString('id-ID')}`}</td>
            <td>${item.unitsSold == null ? '—' : KJ.esc(item.unitsSold)}${item.revenue == null ? '' : `<div style="font-size:11px;color:var(--kj-text-muted);">Revenue est.: ${KJ.esc(item.currency)} ${KJ.esc(item.revenue)}</div>`}</td>
            <td>${item.rating == null ? '—' : KJ.esc(item.rating)}${item.shop ? `<div style="font-size:11px;color:var(--kj-text-muted);">${KJ.esc(item.shop)}</div>` : ''}</td>
            <td>
              <div style="display:flex;flex-direction:column;gap:6px;min-width:120px;">
                ${item.url ? `<a class="btn btn-secondary btn-xs" href="${KJ.esc(item.url)}" target="_blank" rel="noopener noreferrer">Buka Toko</a>` : ''}
                <button class="btn btn-primary btn-xs" onclick="KJ.openDropshipOutreach('research', ${idx})">Chat Dropship</button>
              </div>
            </td>
          </tr>
        `).join('') || '<tr><td colspan="6">Actor tidak mengembalikan produk untuk kata kunci ini.</td></tr>'}</tbody>
      </table></div></div>
    ` : '<div class="card card-pad">Belum ada hasil live. Masukkan kata kunci dan setujui estimasi biaya untuk memulai riset. Data seed demo tidak ditampilkan dalam mode terhubung.</div>'}
  `;
};

KJ.loadMarketTrendSnapshot = async function () {
  if (!KJ.remoteAuth || KJ.marketTrendLoading) return;
  KJ.marketTrendLoading = true;
  KJ.marketTrendLoadError = '';
  if (KJ.opsTab === 'ai-trends') KJ.renderOpsPortal();
  try {
    const result = await KJ.apiRequest('/api/market-trends');
    KJ.marketTrendSnapshot = result.snapshot;
  } catch (error) {
    KJ.marketTrendLoadError = error.message;
  } finally {
    KJ.marketTrendLoading = false;
    if (KJ.opsTab === 'ai-trends') KJ.renderOpsPortal();
  }
};

KJ.openDropshipOutreach = function (source, idx) {
  const item = source === 'snapshot'
    ? ((KJ.marketTrendSnapshot && KJ.marketTrendSnapshot.products) || [])[idx]
    : ((KJ.liveMarketResearch && KJ.liveMarketResearch.products) || [])[idx];
  if (!item) return KJ.toast('Produk tidak ditemukan.');

  const shop = item.shop || 'Kak';
  const name = item.title || 'produk ini';
  const market = item.marketplace || 'marketplace';
  const price = item.price == null ? '' : ` (harga sekitar ${item.currency || ''} ${Number(item.price).toLocaleString('id-ID')})`;
  const msg = `Halo Kak ${shop}, saya tertarik dengan produk "${name}"${price} di ${market}.\n\nApakah bisa kerja sama dropship?\nKalau bisa, mohon info:\n1. Harga dropship / reseller\n2. Stok ready\n3. Skema order & pengiriman\n4. Apakah boleh pakai foto/video untuk promosi\n\nSaya siap bantu promosikan produknya. Terima kasih 🙏`;

  const safeMsg = KJ.esc(msg);
  const url = item.url || '';
  KJ.openModal('Chat Dropship ke Toko', `
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div style="font-size:13px;color:var(--kj-text-muted);">
        Template siap kirim untuk <strong>${KJ.esc(name)}</strong>${shop && shop !== 'Kak' ? ` (${KJ.esc(shop)})` : ''}.
        Klik <strong>Copy & Buka Toko</strong>, lalu paste di chat toko.
      </div>
      <textarea id="dropship-chat-template" class="form-textarea" style="min-height:190px;font-size:13px;">${safeMsg}</textarea>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-primary btn-sm" onclick="KJ.copyDropshipTemplateAndOpen('${source}', ${idx})">Copy & Buka Toko</button>
        <button class="btn btn-secondary btn-sm" onclick="KJ.copyDropshipTemplateOnly()">Copy Template</button>
        ${url ? `<a class="btn btn-ghost btn-sm" href="${KJ.esc(url)}" target="_blank" rel="noopener noreferrer">Buka Toko Saja</a>` : ''}
      </div>
      <div style="font-size:11.5px;color:var(--kj-text-muted);">Tips: setelah toko terbuka, klik tombol Chat di marketplace lalu paste (Ctrl+V) dan Enter.</div>
    </div>
  `);
};

KJ.copyDropshipTemplateOnly = async function () {
  const el = document.getElementById('dropship-chat-template');
  const text = el ? el.value : '';
  try {
    await navigator.clipboard.writeText(text);
    KJ.toast('Template chat dropship berhasil dicopy.');
  } catch (err) {
    if (el) { el.select(); document.execCommand('copy'); KJ.toast('Template chat dropship berhasil dicopy.'); }
    else KJ.toast('Gagal copy template.');
  }
};

KJ.copyDropshipTemplateAndOpen = async function (source, idx) {
  const item = source === 'snapshot'
    ? ((KJ.marketTrendSnapshot && KJ.marketTrendSnapshot.products) || [])[idx]
    : ((KJ.liveMarketResearch && KJ.liveMarketResearch.products) || [])[idx];
  await KJ.copyDropshipTemplateOnly();
  const url = item && item.url;
  if (url) window.open(url, '_blank', 'noopener');
  else KJ.toast('Link toko tidak tersedia. Template tetap sudah dicopy.');
};

KJ.requestMarketTrendRefresh = async function () {
  if (!KJ.publicConfig || !KJ.publicConfig.hasApify || KJ.marketTrendRefreshing) return;
  KJ.marketTrendRefreshing = true;
  KJ.marketTrendRefreshMessage = '';
  KJ.renderOpsPortal();
  try {
    const estimate = await KJ.apiRequest('/api/market-trends', {
      method: 'POST',
      body: JSON.stringify({ action: 'estimate' })
    });
    const estimateLines = estimate.estimates.map(item =>
      `${item.marketplace}: maks. US$${item.estimatedMaxUsd} untuk hingga ${item.items} produk`
    ).join('\n');
    const approved = window.confirm(
      `Estimasi biaya maksimum Apify:\n${estimateLines}\n\nTotal maksimum: US$${estimate.totalEstimatedMaxUsd}.\n\nShopee memakai kueri pilihan dengan sinyal bulanan; Tokopedia memakai feed populer; TikTok Shop memakai periode 7 hari. Lanjutkan run berbayar?`
    );
    if (!approved) return;

    const result = await KJ.apiRequest('/api/market-trends', {
      method: 'POST',
      body: JSON.stringify({
        action: 'run',
        confirmed: true,
        confirmedCostUsd: estimate.totalEstimatedMaxUsd
      })
    });
    if (result.snapshot) KJ.marketTrendSnapshot = result.snapshot;
    const failures = result.results.filter(source => source.error);
    if (result.snapshot) {
      if (result.persistenceError) {
        KJ.marketTrendRefreshMessage = `Scrape selesai tetapi snapshot gagal disimpan: ${result.persistenceError}`;
      } else {
        KJ.marketTrendRefreshMessage = failures.length
          ? `Snapshot tersimpan; ${failures.map(source => source.marketplace).join(', ')} gagal dimuat.`
          : 'Snapshot tren berhasil diperbarui.';
      }
    } else {
      KJ.marketTrendRefreshMessage = failures.map(source => `${source.marketplace}: ${source.error}`).join(' · ')
        || 'Actor tidak mengembalikan produk; snapshot lama tetap dipertahankan.';
    }
  } catch (error) {
    KJ.marketTrendRefreshMessage = `Refresh tren gagal: ${error.message}`;
  } finally {
    KJ.marketTrendRefreshing = false;
    KJ.renderOpsPortal();
  }
};

KJ.setTrendPlatform = function (pf) {
  KJ.trendPlatformFilter = pf;
  KJ.renderOpsPortal();
};

KJ.runMarketTrendScan = function (e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const kw = fd.get('keyword').trim();
  const pfChoice = fd.get('platform');
  if (KJ.remoteAuth) {
    const markets = pfChoice === 'Semua Kanal'
      ? ['Shopee', 'Tokopedia', 'TikTok Shop']
      : [pfChoice];
    KJ.runLiveMarketScan(kw, markets);
    return;
  }
  let pfs = ['Shopee', 'TikTok'];
  if (pfChoice === 'Shopee & Tokopedia') pfs = ['Shopee', 'Tokopedia'];
  else if (pfChoice === 'Instagram & TikTok') pfs = ['Instagram', 'TikTok'];
  else if (pfChoice === 'Semua Kanal') pfs = ['Shopee', 'Tokopedia', 'TikTok', 'Instagram'];

  const velocity = Math.floor(Math.random() * 14) + 82;
  const avgPrice = (Math.floor(Math.random() * 14) + 7) * 15000;
  const estCogs = Math.round(avgPrice * 0.42);
  const slugTag = kw.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 14);

  KJ.state.aiTrends.unshift({
    id: 'TRD-' + Date.now(),
    keyword: kw,
    category: 'Hasil AI Deep Scan',
    platforms: pfs,
    velocity,
    estDemand: `${(Math.floor(Math.random() * 45) + 18)}.400+ pencarian/minggu`,
    avgPrice,
    estCogs,
    competition: velocity > 90 ? 'Sedang — Momentum Naik' : 'Rendah-Sedang',
    hook: `"Banyak yang cari ${kw} akhir-akhir ini — ini versi paling rapi dan awet di kelas harganya."`,
    hashtags: `#${slugTag} #racunshopee #tiktokfinds #tokopedia`
  });
  KJ.log(`Menjalankan AI Deep Market Scan untuk "${kw}" (${pfs.join(', ')})`);
  KJ.renderOpsPortal();
  KJ.toast(`Analisis tren AI untuk "${kw}" selesai dan ditambahkan ke radar.`);
};

KJ.runLiveMarketScan = async function (keyword, marketplaces) {
  if (!KJ.publicConfig || !KJ.publicConfig.hasApify) {
    KJ.toast('Apify belum dikonfigurasi di Vercel Environment Variables.');
    return;
  }
  try {
    const estimate = await KJ.apiRequest('/api/market-research', {
      method: 'POST',
      body: JSON.stringify({ action: 'estimate', keyword, marketplaces })
    });
    const estimateLines = estimate.estimates.map(item =>
      `${item.marketplace}: maks. US$${item.estimatedMaxUsd} untuk hingga ${item.items} produk`
    ).join('\n');
    const approvalText = `Estimasi biaya maksimum Apify:\n${estimateLines}\n\nTotal maksimum: US$${estimate.totalEstimatedMaxUsd}.\n\nJika setuju, lanjutkan run berbayar?`;
    if (!window.confirm(approvalText)) return;

    KJ.toast('Mengambil data marketplace. Ini mungkin perlu beberapa menit...');
    const result = await KJ.apiRequest('/api/market-research', {
      method: 'POST',
      body: JSON.stringify({
        action: 'run',
        keyword,
        marketplaces,
        confirmed: true,
        confirmedCostUsd: estimate.totalEstimatedMaxUsd
      })
    });
    KJ.liveMarketResearch = {
      keyword: result.keyword,
      products: result.products,
      results: result.results,
      scrapedAt: result.scrapedAt,
      persisted: result.persisted,
      persistenceError: result.persistenceError,
      totalEstimatedMaxUsd: estimate.totalEstimatedMaxUsd
    };
    KJ.liveMarketAnalysis = '';
    KJ.renderOpsPortal();
    KJ.toast(`${result.products.length} produk dikumpulkan dari data marketplace.`);
  } catch (error) {
    KJ.toast(`Riset marketplace gagal: ${error.message}`);
  }
};

KJ.analyzeLiveMarket = async function () {
  if (!KJ.publicConfig || !KJ.publicConfig.hasGemini) {
    KJ.toast('Gemini belum dikonfigurasi di Vercel Environment Variables.');
    return;
  }
  if (!KJ.liveMarketResearch || !KJ.liveMarketResearch.products.length) {
    KJ.toast('Belum ada data produk live untuk dianalisis.');
    return;
  }
  const approved = window.confirm('Data hasil scrape (nama produk, harga, penjualan dan toko yang tersedia) akan dikirim ke Gemini untuk dianalisis. Penggunaan Gemini API dapat menimbulkan biaya Google berdasarkan token. Lanjutkan?');
  if (!approved) return;
  try {
    const result = await KJ.apiRequest('/api/ai', {
      method: 'POST',
      body: JSON.stringify({
        prompt: `Analisis data produk marketplace untuk kata kunci "${KJ.liveMarketResearch.keyword}". Bandingkan harga dan sinyal penjualan antar marketplace. Nyatakan keterbatasan field yang kosong dan bedakan estimasi revenue dari angka aktual. Beri shortlist, risiko, dan langkah validasi berikutnya.`,
        context: {
          scrapedAt: KJ.liveMarketResearch.scrapedAt,
          keyword: KJ.liveMarketResearch.keyword,
          products: KJ.liveMarketResearch.products.slice(0, 75).map(product => ({
            marketplace: product.marketplace,
            title: product.title,
            price: product.price,
            currency: product.currency,
            unitsSold: product.unitsSold,
            revenue: product.revenue,
            rating: product.rating,
            shop: product.shop,
            url: product.url,
            scrapedAt: product.scrapedAt
          }))
        }
      })
    });
    KJ.liveMarketAnalysis = result.text;
    KJ.renderOpsPortal();
  } catch (error) {
    KJ.toast(`Analisis Gemini gagal: ${error.message}`);
  }
};

KJ.pushTrendToB2B = function (idx) {
  const t = KJ.state.aiTrends[idx];
  KJ.state.b2bCatalog.unshift({
    id: 'SKU-' + (Math.floor(Math.random() * 800) + 150),
    name: t.keyword,
    supplier: 'Kandidat Supplier (Hasil AI Trend)',
    mode: 'Dropship & B2B',
    moq: 1,
    cogs: t.estCogs,
    sellPrice: t.avgPrice,
    stock: 250
  });
  KJ.log(`Produk tren "${t.keyword}" diteruskan ke Katalog B2B & Dropship.`);
  KJ.toast(`"${t.keyword}" berhasil ditambahkan ke Katalog B2B & Dropship.`);
};

KJ.pushTrendToSocial = function (idx) {
  const t = KJ.state.aiTrends[idx];
  KJ.state.socialPosts.unshift({
    id: 'SOC-' + Date.now(),
    date: new Date().toISOString().slice(0, 10),
    channel: 'TikTok + Instagram Reels',
    pillar: 'AI Trend Content',
    title: `${t.keyword} — ${t.hook}`,
    status: 'Ide'
  });
  KJ.log(`Ide konten tren "${t.keyword}" dikirim ke Planner Medsos @kolajeda_id.`);
  KJ.toast(`Ide konten "${t.keyword}" masuk ke Planner Medsos @kolajeda_id.`);
};

/* 3. DIGITAL MARKETING & ADS OPS */
KJ.modules['ads-ops'] = function () {
  const totalSpend = KJ.state.adsCampaigns.reduce((a, b) => a + b.spend, 0);
  const totalRev = KJ.state.adsCampaigns.reduce((a, b) => a + b.revenue, 0);
  const totalOrders = KJ.state.adsCampaigns.reduce((a, b) => a + b.orders, 0);
  const blendedRoas = totalSpend ? (totalRev / totalSpend).toFixed(2) : '0.00';

  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
      <div>
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
          <h2 style="font-size:22px;">Digital Marketing & Ads Operations</h2>
          ${KJ.divBadge('marketing')}
        </div>
        <p style="font-size:13.5px;color:var(--kj-text-muted);">Kelola performa iklan Shopee Ads, Tokopedia TopAds, TikTok GMV Max, dan Instagram/Meta Ads.</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-secondary btn-sm" onclick="KJ.runAiAdsAudit()">AI Audit Kampanye</button>
        <button class="btn btn-primary btn-sm" onclick="KJ.openAddAdsModal()">+ Kampanye Baru</button>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card"><div class="kpi-label">Total Ad Spend</div><div class="kpi-value">${KJ.fmtIDR(totalSpend)}</div></div>
      <div class="kpi-card"><div class="kpi-label">Total Omzet Iklan</div><div class="kpi-value">${KJ.fmtIDR(totalRev)}</div></div>
      <div class="kpi-card"><div class="kpi-label">Blended ROAS</div><div class="kpi-value">${blendedRoas}x</div></div>
      <div class="kpi-card"><div class="kpi-label">Total Konversi Order</div><div class="kpi-value">${totalOrders}</div></div>
    </div>

    <div id="ai-ads-audit-box"></div>

    <div class="card">
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Kampanye & Klien</th><th>Platform</th><th>Spend</th><th>Omzet</th><th>ROAS</th><th>CPC</th><th>Status</th></tr></thead>
          <tbody>
            ${KJ.state.adsCampaigns.map(c => {
              const roas = c.spend ? (c.revenue / c.spend).toFixed(2) : '0.00';
              const cpc = c.clicks ? Math.round(c.spend / c.clicks) : 0;
              return `
                <tr>
                  <td><strong>${KJ.esc(c.name)}</strong><div style="font-size:12px;color:var(--kj-text-muted);">${KJ.esc(c.client)} · ${c.orders} order</div></td>
                  <td><span class="badge badge-info">${KJ.esc(c.platform)}</span></td>
                  <td class="mono">${KJ.fmtIDR(c.spend)}</td>
                  <td class="mono">${KJ.fmtIDR(c.revenue)}</td>
                  <td><span class="badge ${Number(roas) >= 5 ? 'badge-success' : 'badge-warning'} mono">${roas}x</span></td>
                  <td class="mono">${KJ.fmtIDR(cpc)}</td>
                  <td>${KJ.statusBadge(c.status)}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

KJ.runAiAdsAudit = function () {
  const report = KJ.buildLocalAiResponse('audit iklan roas');
  const box = document.getElementById('ai-ads-audit-box');
  if (box) {
    box.innerHTML = `
      <div class="card card-pad card-warm" style="margin-bottom:18px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <strong>Hasil AI Audit Kampanye</strong>
          <button class="btn btn-ghost btn-xs" onclick="document.getElementById('ai-ads-audit-box').innerHTML=''">Tutup</button>
        </div>
        <pre style="white-space:pre-wrap;font-family:var(--font-body);font-size:13.5px;line-height:1.6;">${KJ.esc(report)}</pre>
      </div>
    `;
  }
  KJ.log('Menjalankan AI Audit Kampanye Digital Marketing.');
};

KJ.openAddAdsModal = function () {
  KJ.openModal('Tambah Kampanye Iklan', `
    <form onsubmit="KJ.saveAdsCampaign(event)">
      <div class="form-group"><label class="form-label">Nama Kampanye</label><input class="form-input" name="name" required /></div>
      <div class="form-grid-2">
        <div class="form-group"><label class="form-label">Platform</label>
          <select class="form-select" name="platform">
            <option>Shopee Ads</option><option>Tokopedia Ads</option><option>TikTok Ads</option><option>Instagram/Meta Ads</option>
          </select>
        </div>
        <div class="form-group"><label class="form-label">Klien / Brand</label><input class="form-input" name="client" required /></div>
      </div>
      <div class="form-grid-2">
        <div class="form-group"><label class="form-label">Spend (IDR)</label><input class="form-input" type="number" name="spend" required value="3000000" /></div>
        <div class="form-group"><label class="form-label">Omzet (IDR)</label><input class="form-input" type="number" name="revenue" required value="16500000" /></div>
      </div>
      <div class="form-grid-2">
        <div class="form-group"><label class="form-label">Klik</label><input class="form-input" type="number" name="clicks" value="3200" /></div>
        <div class="form-group"><label class="form-label">Order</label><input class="form-input" type="number" name="orders" value="95" /></div>
      </div>
      <button class="btn btn-primary" type="submit" style="width:100%;">Simpan Kampanye</button>
    </form>
  `);
};

KJ.saveAdsCampaign = function (e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const spend = Number(fd.get('spend')) || 1;
  const rev = Number(fd.get('revenue')) || 0;
  KJ.state.adsCampaigns.unshift({
    id: 'ADS-' + Date.now(),
    name: fd.get('name').trim(),
    platform: fd.get('platform'),
    client: fd.get('client').trim(),
    spend,
    revenue: rev,
    clicks: Number(fd.get('clicks')) || 0,
    orders: Number(fd.get('orders')) || 0,
    status: (rev / spend) >= 4.5 ? 'Aktif' : 'Perlu Optimasi'
  });
  KJ.log('Menambahkan kampanye iklan: ' + fd.get('name'));
  KJ.closeModal();
  KJ.renderOpsPortal();
  KJ.toast('Kampanye iklan ditambahkan.');
};

/* 4. B2B & DROPSHIP HUB + INTERACTIVE MARGIN CALCULATOR */
KJ.modules['b2b-hub'] = function () {
  const showB2B = !!(KJ.state.settings && KJ.state.settings.showB2BBlocks);
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
      <div>
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
          <h2 style="font-size:22px;">Dropship Hub</h2>
          <span class="badge" style="background:var(--kj-primary-soft);color:var(--kj-primary);">Fokus Dropship</span>
          ${showB2B ? KJ.divBadge('b2b') : ''}
        </div>
        <p style="font-size:13.5px;color:var(--kj-text-muted);">Katalog produk/supplier, kalkulator margin bersih, dan pipeline order dropship. Fitur B2B opsional bisa dimunculkan saat dibutuhkan.</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        <button class="btn btn-secondary btn-sm" onclick="KJ.toggleB2BBlocks()">${showB2B ? 'Sembunyikan B2B' : 'Tampilkan B2B (opsional)'}</button>
        <button class="btn btn-secondary btn-sm" onclick="KJ.openAddSkuModal()">+ Tambah Produk/Supplier</button>
        ${showB2B ? `<button class="btn btn-primary btn-sm" onclick="KJ.openAddPoModal()">+ Buat PO B2B</button>` : ''}
      </div>
    </div>

    <!-- CALCULATOR -->
    <div class="card card-pad card-warm" style="margin-bottom:20px;">
      <h3 style="font-size:16px;margin-bottom:12px;">Kalkulator Margin Bersih Dropship</h3>
      <p style="font-size:12.5px;color:var(--kj-text-muted);margin:-4px 0 12px;">Hitung profit bersih per order sebelum pasang iklan atau ambil deal dropship.</p>
      <div class="form-grid-3">
        <div class="form-group"><label class="form-label">HPP / Harga Supplier (IDR)</label><input class="form-input" id="calc-cogs" type="number" value="54000" oninput="KJ.updateMarginCalc()" /></div>
        <div class="form-group"><label class="form-label">Harga Jual (IDR)</label><input class="form-input" id="calc-sell" type="number" value="129000" oninput="KJ.updateMarginCalc()" /></div>
        <div class="form-group"><label class="form-label">Qty Pesanan (1 = dropship)${showB2B ? ' / 50+ = B2B' : ''}</label><input class="form-input" id="calc-qty" type="number" value="1" min="1" oninput="KJ.updateMarginCalc()" /></div>
        <div class="form-group"><label class="form-label">Fee Admin Marketplace (%)</label><input class="form-input" id="calc-fee" type="number" step="0.1" value="${KJ.state.settings.marketplaceFeeDefault}" oninput="KJ.updateMarginCalc()" /></div>
        <div class="form-group"><label class="form-label">Alokasi Biaya Iklan / ACOS (%)</label><input class="form-input" id="calc-ads" type="number" step="0.1" value="${KJ.state.settings.adsBudgetRatioDefault}" oninput="KJ.updateMarginCalc()" /></div>
        <div class="form-group"><label class="form-label">Biaya Packing / Operasional per Unit (IDR)</label><input class="form-input" id="calc-pack" type="number" value="3500" oninput="KJ.updateMarginCalc()" /></div>
      </div>
      <div id="calc-result-box" style="margin-top:8px;"></div>
    </div>

    ${showB2B ? `
    <!-- PO B2B PIPELINE -->
    <div class="card" style="margin-bottom:20px;">
      <div style="padding:16px 20px;border-bottom:1px solid var(--kj-border);display:flex;justify-content:space-between;align-items:center;">
        <h3 style="font-size:16px;">Pipeline Purchase Order (PO) B2B</h3>
        <span style="font-size:12px;color:var(--kj-text-muted);">Opsional (sesekali). Klik "Konversi ke Invoice" untuk menerbitkan tagihan.</span>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>No. PO</th><th>Pembeli B2B</th><th>Produk</th><th>Qty & Harga Unit</th><th>Total Nilai</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody>
            ${KJ.state.b2bOrders.map((po, idx) => `
              <tr>
                <td class="mono" style="font-weight:600;">${KJ.esc(po.id)}</td>
                <td><strong>${KJ.esc(po.buyer)}</strong></td>
                <td>${KJ.esc(po.item)}</td>
                <td class="mono">${po.qty} pcs × ${KJ.fmtIDR(po.unitPrice)}</td>
                <td class="mono" style="font-weight:600;">${KJ.fmtIDR(po.qty * po.unitPrice)}</td>
                <td>${KJ.statusBadge(po.status)}</td>
                <td>
                  ${!po.invoiced ? `<button class="btn btn-primary btn-xs" onclick="KJ.convertPoToInvoice(${idx})">Konversi ke Invoice</button>` : '<span class="badge badge-success">Sudah Ditagih</span>'}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
    ` : ''}

    <!-- SUPPLIER CATALOG -->
    <div class="card">
      <div style="padding:16px 20px;border-bottom:1px solid var(--kj-border);">
        <h3 style="font-size:16px;">Katalog Produk & Supplier Dropship</h3>
        <p style="font-size:12px;color:var(--kj-text-muted);margin-top:4px;">Simpan produk kandidat, harga supplier, harga jual, dan catatan deal.</p>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>SKU</th><th>Produk & Supplier</th><th>Skema</th><th>MOQ</th><th>HPP</th><th>Harga Jual</th><th>Stok</th><th>Simulasi</th></tr></thead>
          <tbody>
            ${KJ.state.b2bCatalog.map((item, idx) => `
              <tr>
                <td class="mono">${KJ.esc(item.id)}</td>
                <td><strong>${KJ.esc(item.name)}</strong><div style="font-size:12px;color:var(--kj-text-muted);">${KJ.esc(item.supplier)}</div></td>
                <td><span class="badge" style="background:var(--kj-primary-soft);color:var(--kj-primary);">${KJ.esc(item.mode || 'Dropship')}</span></td>
                <td class="mono">${item.moq}</td>
                <td class="mono">${KJ.fmtIDR(item.cogs)}</td>
                <td class="mono">${KJ.fmtIDR(item.sellPrice)}</td>
                <td class="mono">${item.stock}</td>
                <td><button class="btn btn-secondary btn-xs" onclick="KJ.loadSkuToCalc(${idx})">Hitung Margin</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

KJ.updateMarginCalc = function () {
  const cogs = Number(document.getElementById('calc-cogs')?.value) || 0;
  const sell = Number(document.getElementById('calc-sell')?.value) || 0;
  const qty = Math.max(1, Number(document.getElementById('calc-qty')?.value) || 1);
  const feePct = Number(document.getElementById('calc-fee')?.value) || 0;
  const adsPct = Number(document.getElementById('calc-ads')?.value) || 0;
  const pack = Number(document.getElementById('calc-pack')?.value) || 0;

  const feeRp = Math.round(sell * (feePct / 100));
  const adsRp = Math.round(sell * (adsPct / 100));
  const netUnit = sell - cogs - feeRp - adsRp - pack;
  const marginPct = sell > 0 ? ((netUnit / sell) * 100).toFixed(1) : '0.0';
  const totalNet = netUnit * qty;
  const preAdsProfit = sell - cogs - feeRp - pack;
  const beRoas = preAdsProfit > 0 ? (sell / preAdsProfit).toFixed(2) : 'N/A';

  const statusHtml = Number(marginPct) >= 22
    ? '<span class="badge badge-success">Sehat untuk Scale Iklan</span>'
    : (Number(marginPct) >= 12 ? '<span class="badge badge-warning">Tipis — Optimasi HPP / Bundling</span>' : '<span class="badge badge-error">Rawan Boncos — Naikkan Harga</span>');

  const box = document.getElementById('calc-result-box');
  if (box) {
    box.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;background:#FFFFFF;border:1px solid var(--kj-border);border-radius:10px;padding:14px;">
        <div><div style="font-size:11.5px;color:var(--kj-text-muted);">Profit Bersih / Unit</div><strong class="mono" style="font-size:17px;color:${netUnit>=0?'var(--kj-primary)':'var(--kj-error)'};">${KJ.fmtIDR(netUnit)}</strong></div>
        <div><div style="font-size:11.5px;color:var(--kj-text-muted);">Margin Bersih</div><strong class="mono" style="font-size:17px;">${marginPct}%</strong></div>
        <div><div style="font-size:11.5px;color:var(--kj-text-muted);">Total Profit (${qty} pcs)</div><strong class="mono" style="font-size:17px;">${KJ.fmtIDR(totalNet)}</strong></div>
        <div><div style="font-size:11.5px;color:var(--kj-text-muted);">Break-Even ROAS</div><strong class="mono" style="font-size:17px;">${beRoas}x</strong></div>
        <div style="display:flex;align-items:center;">${statusHtml}</div>
      </div>
    `;
  }
};

KJ.loadSkuToCalc = function (idx) {
  const item = KJ.state.b2bCatalog[idx];
  const c = document.getElementById('calc-cogs');
  const s = document.getElementById('calc-sell');
  const q = document.getElementById('calc-qty');
  if (c && s && q) {
    c.value = item.cogs;
    s.value = item.sellPrice;
    q.value = item.moq;
    KJ.updateMarginCalc();
    KJ.toast(`SKU ${item.name} dimuat ke kalkulator margin.`);
  }
};

KJ.convertPoToInvoice = function (idx) {
  const po = KJ.state.b2bOrders[idx];
  const invId = 'INV-2027-' + (Math.floor(Math.random() * 800) + 100);
  KJ.state.invoices.unshift({
    id: invId,
    client: po.buyer,
    title: `PO B2B ${po.id}: ${po.item} (${po.qty} pcs)`,
    division: 'b2b',
    amount: po.qty * po.unitPrice,
    dueDate: '2027-01-15',
    status: 'Menunggu'
  });
  po.invoiced = true;
  po.status = 'Ditagih';
  KJ.log(`PO B2B ${po.id} dikonversi otomatis menjadi Invoice ${invId}`);
  KJ.renderOpsPortal();
  KJ.toast(`Invoice ${invId} berhasil diterbitkan di modul Keuangan!`);
};

KJ.toggleB2BBlocks = function () {
  KJ.state.settings.showB2BBlocks = !KJ.state.settings.showB2BBlocks;
  KJ.saveState();
  KJ.renderOpsPortal();
  KJ.toast(KJ.state.settings.showB2BBlocks ? 'Fitur B2B ditampilkan.' : 'Fitur B2B disembunyikan.');
};

KJ.openAddSkuModal = function () {
  KJ.openModal('Tambah Produk / Supplier Dropship', `
    <form onsubmit="KJ.saveNewSku(event)">
      <div class="form-group"><label class="form-label">Nama Produk</label><input class="form-input" name="name" required /></div>
      <div class="form-grid-2">
        <div class="form-group"><label class="form-label">Nama Supplier</label><input class="form-input" name="supplier" required /></div>
        <div class="form-group"><label class="form-label">Skema</label><select class="form-select" name="mode"><option selected>Dropship Satuan</option><option>Dropship & B2B</option><option>B2B Grosir</option></select></div>
      </div>
      <div class="form-grid-3">
        <div class="form-group"><label class="form-label">MOQ</label><input class="form-input" type="number" name="moq" value="1" /></div>
        <div class="form-group"><label class="form-label">HPP (IDR)</label><input class="form-input" type="number" name="cogs" required value="50000" /></div>
        <div class="form-group"><label class="form-label">Harga Jual (IDR)</label><input class="form-input" type="number" name="sellPrice" required value="120000" /></div>
      </div>
      <button class="btn btn-primary" type="submit" style="width:100%;">Simpan ke Katalog</button>
    </form>
  `);
};

KJ.saveNewSku = function (e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  KJ.state.b2bCatalog.unshift({
    id: 'SKU-' + (Math.floor(Math.random() * 800) + 150),
    name: fd.get('name').trim(),
    supplier: fd.get('supplier').trim(),
    mode: fd.get('mode'),
    moq: Number(fd.get('moq')) || 1,
    cogs: Number(fd.get('cogs')) || 0,
    sellPrice: Number(fd.get('sellPrice')) || 0,
    stock: 200
  });
  KJ.log('Menambahkan SKU supplier baru: ' + fd.get('name'));
  KJ.closeModal();
  KJ.renderOpsPortal();
  KJ.toast('SKU supplier berhasil ditambahkan.');
};

KJ.openAddPoModal = function () {
  KJ.openModal('Buat Purchase Order (PO) B2B', `
    <form onsubmit="KJ.saveNewPo(event)">
      <div class="form-group"><label class="form-label">Nama Perusahaan Pembeli</label><input class="form-input" name="buyer" required /></div>
      <div class="form-group"><label class="form-label">Item Produk</label><input class="form-input" name="item" required /></div>
      <div class="form-grid-2">
        <div class="form-group"><label class="form-label">Jumlah (pcs)</label><input class="form-input" type="number" name="qty" required value="100" /></div>
        <div class="form-group"><label class="form-label">Harga Grosir / Unit (IDR)</label><input class="form-input" type="number" name="unitPrice" required value="95000" /></div>
      </div>
      <button class="btn btn-primary" type="submit" style="width:100%;">Simpan PO B2B</button>
    </form>
  `);
};

KJ.saveNewPo = function (e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  KJ.state.b2bOrders.unshift({
    id: 'PO-2027-' + (Math.floor(Math.random() * 80) + 10),
    buyer: fd.get('buyer').trim(),
    item: fd.get('item').trim(),
    qty: Number(fd.get('qty')) || 1,
    unitPrice: Number(fd.get('unitPrice')) || 0,
    status: 'Siap Tagih',
    invoiced: false
  });
  KJ.log('Membuat PO B2B baru untuk ' + fd.get('buyer'));
  KJ.closeModal();
  KJ.renderOpsPortal();
  KJ.toast('PO B2B berhasil dibuat.');
};
