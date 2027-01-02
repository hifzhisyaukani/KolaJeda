/* ==========================================================================
   OPS MODULES — ADMIN, FINANCE, CMS & GOVERNANCE:
   Invoice & Penagihan, Arus Kas, Live CMS kolajeda.id, Planner @kolajeda_id,
   Tim & Hak Akses (RBAC), SOP, Audit Log & Pengaturan
   ========================================================================== */
window.KJ = window.KJ || {};
KJ.modules = KJ.modules || {};

/* 1. INVOICE & PENAGIHAN */
KJ.modules['invoices'] = function () {
  const paid = KJ.state.invoices.filter(i => i.status === 'Lunas').reduce((a, b) => a + b.amount, 0);
  const pending = KJ.state.invoices.filter(i => i.status !== 'Lunas').reduce((a, b) => a + b.amount, 0);
  const total = paid + pending;

  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
      <div>
        <h2 style="font-size:22px;">Invoice & Penagihan</h2>
        <p style="font-size:13.5px;color:var(--kj-text-muted);">Menandai invoice <strong>Lunas</strong> otomatis memperbarui KPI Dashboard dan mencatat pemasukan di Arus Kas.</p>
      </div>
      <button class="btn btn-primary btn-sm" onclick="KJ.openAddInvoiceModal()">+ Terbitkan Invoice</button>
    </div>

    <div class="kpi-grid" style="grid-template-columns:repeat(3,minmax(0,1fr));">
      <div class="kpi-card"><div class="kpi-label">Total Terbayar (Lunas)</div><div class="kpi-value" style="color:var(--kj-primary);">${KJ.fmtIDR(paid)}</div></div>
      <div class="kpi-card"><div class="kpi-label">Menunggu Pembayaran</div><div class="kpi-value" style="color:var(--kj-warning);">${KJ.fmtIDR(pending)}</div></div>
      <div class="kpi-card"><div class="kpi-label">Total Nilai Tagihan</div><div class="kpi-value">${KJ.fmtIDR(total)}</div></div>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>No. Invoice</th><th>Klien & Deskripsi</th><th>Divisi</th><th>Nominal</th><th>Jatuh Tempo</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody>
            ${KJ.state.invoices.map((inv, idx) => `
              <tr>
                <td class="mono" style="font-weight:600;">${KJ.esc(inv.id)}</td>
                <td><strong>${KJ.esc(inv.client)}</strong><div style="font-size:12px;color:var(--kj-text-muted);">${KJ.esc(inv.title)}</div></td>
                <td>${KJ.divBadge(inv.division)}</td>
                <td class="mono" style="font-weight:600;">${KJ.fmtIDR(inv.amount)}</td>
                <td class="mono">${KJ.esc(inv.dueDate)}</td>
                <td>${KJ.statusBadge(inv.status)}</td>
                <td>
                  ${inv.status !== 'Lunas'
                    ? `<button class="btn btn-primary btn-xs" onclick="KJ.markInvoicePaid(${idx})">Tandai Lunas</button>`
                    : `<span style="font-size:12px;color:var(--kj-success);font-weight:600;">Lunas ✓</span>`}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

KJ.markInvoicePaid = function (idx) {
  const inv = KJ.state.invoices[idx];
  inv.status = 'Lunas';
  KJ.state.cashflow.unshift({
    id: 'CF-' + Date.now(),
    date: new Date().toISOString().slice(0, 10),
    desc: `Pelunasan ${inv.id} — ${inv.client}`,
    type: 'Masuk',
    category: KJ.DIVISIONS[inv.division]?.label || 'Pendapatan',
    amount: inv.amount
  });
  KJ.log(`Invoice ${inv.id} (${inv.client}) ditandai Lunas sebesar ${KJ.fmtIDR(inv.amount)}`);
  KJ.renderOpsPortal();
  KJ.toast(`Invoice ${inv.id} lunas & otomatis masuk ke Arus Kas.`);
};

KJ.openAddInvoiceModal = function () {
  KJ.openModal('Terbitkan Invoice Baru', `
    <form onsubmit="KJ.saveInvoice(event)">
      <div class="form-grid-2">
        <div class="form-group"><label class="form-label">Nama Klien</label><input class="form-input" name="client" required /></div>
        <div class="form-group"><label class="form-label">Divisi</label>
          <select class="form-select" name="division">
            <option value="software">Software & SaaS</option>
            <option value="marketing">Digital Marketing</option>
            <option value="b2b">B2B & Dropship</option>
          </select>
        </div>
      </div>
      <div class="form-group"><label class="form-label">Deskripsi Tagihan</label><input class="form-input" name="title" required placeholder="Contoh: Termin 1 Pengembangan Web App" /></div>
      <div class="form-grid-2">
        <div class="form-group"><label class="form-label">Nominal (IDR)</label><input class="form-input" type="number" name="amount" required value="15000000" /></div>
        <div class="form-group"><label class="form-label">Jatuh Tempo</label><input class="form-input" type="date" name="dueDate" required value="2027-01-20" /></div>
      </div>
      <button class="btn btn-primary" type="submit" style="width:100%;">Terbitkan Invoice</button>
    </form>
  `);
};

KJ.saveInvoice = function (e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  KJ.state.invoices.unshift({
    id: 'INV-2027-' + (Math.floor(Math.random() * 800) + 100),
    client: fd.get('client').trim(),
    title: fd.get('title').trim(),
    division: fd.get('division'),
    amount: Number(fd.get('amount')) || 0,
    dueDate: fd.get('dueDate'),
    status: 'Menunggu'
  });
  KJ.log('Menerbitkan invoice baru untuk ' + fd.get('client'));
  KJ.closeModal();
  KJ.renderOpsPortal();
  KJ.toast('Invoice baru berhasil diterbitkan.');
};

/* 2. ARUS KAS */
KJ.modules['cashflow'] = function () {
  const cashIn = KJ.state.cashflow.filter(c => c.type === 'Masuk').reduce((a, b) => a + b.amount, 0);
  const cashOut = KJ.state.cashflow.filter(c => c.type === 'Keluar').reduce((a, b) => a + b.amount, 0);
  const net = cashIn - cashOut;

  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
      <div>
        <h2 style="font-size:22px;">Arus Kas Operasional</h2>
        <p style="font-size:13.5px;color:var(--kj-text-muted);">Pencatatan kas masuk dan kas keluar lintas proyek software, budget iklan, serta modal supplier B2B.</p>
      </div>
      <button class="btn btn-primary btn-sm" onclick="KJ.openAddCashflowModal()">+ Catat Transaksi</button>
    </div>

    <div class="kpi-grid" style="grid-template-columns:repeat(3,minmax(0,1fr));">
      <div class="kpi-card"><div class="kpi-label">Total Kas Masuk</div><div class="kpi-value" style="color:var(--kj-primary);">${KJ.fmtIDR(cashIn)}</div></div>
      <div class="kpi-card"><div class="kpi-label">Total Kas Keluar</div><div class="kpi-value" style="color:var(--kj-error);">${KJ.fmtIDR(cashOut)}</div></div>
      <div class="kpi-card"><div class="kpi-label">Saldo Arus Kas Bersih</div><div class="kpi-value">${KJ.fmtIDR(net)}</div></div>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th>Tipe</th><th>Nominal</th><th>Aksi</th></tr></thead>
          <tbody>
            ${KJ.state.cashflow.map((c, idx) => `
              <tr>
                <td class="mono">${KJ.esc(c.date)}</td>
                <td><strong>${KJ.esc(c.desc)}</strong></td>
                <td><span class="badge badge-neutral">${KJ.esc(c.category)}</span></td>
                <td><span class="badge ${c.type === 'Masuk' ? 'badge-success' : 'badge-error'}">${KJ.esc(c.type)}</span></td>
                <td class="mono" style="font-weight:600;color:${c.type === 'Masuk' ? 'var(--kj-primary)' : 'var(--kj-error)'};">${c.type === 'Masuk' ? '+' : '-'} ${KJ.fmtIDR(c.amount)}</td>
                <td><button class="btn btn-ghost btn-xs" onclick="KJ.deleteItem('cashflow', ${idx}, 'Transaksi dihapus')">Hapus</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

KJ.openAddCashflowModal = function () {
  KJ.openModal('Catat Transaksi Arus Kas', `
    <form onsubmit="KJ.saveCashflow(event)">
      <div class="form-grid-2">
        <div class="form-group"><label class="form-label">Tanggal</label><input class="form-input" type="date" name="date" required value="2027-01-02" /></div>
        <div class="form-group"><label class="form-label">Tipe</label><select class="form-select" name="type"><option>Masuk</option><option>Keluar</option></select></div>
      </div>
      <div class="form-group"><label class="form-label">Keterangan</label><input class="form-input" name="desc" required placeholder="Contoh: Top-up Shopee Ads / Pelunasan Klien" /></div>
      <div class="form-grid-2">
        <div class="form-group"><label class="form-label">Kategori</label><input class="form-input" name="category" required placeholder="Software / Marketing / Modal B2B" /></div>
        <div class="form-group"><label class="form-label">Nominal (IDR)</label><input class="form-input" type="number" name="amount" required value="2500000" /></div>
      </div>
      <button class="btn btn-primary" type="submit" style="width:100%;">Simpan Transaksi</button>
    </form>
  `);
};

KJ.saveCashflow = function (e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  KJ.state.cashflow.unshift({
    id: 'CF-' + Date.now(),
    date: fd.get('date'),
    desc: fd.get('desc').trim(),
    type: fd.get('type'),
    category: fd.get('category').trim(),
    amount: Number(fd.get('amount')) || 0
  });
  KJ.log(`Mencatat arus kas (${fd.get('type')}): ${fd.get('desc')}`);
  KJ.closeModal();
  KJ.renderOpsPortal();
  KJ.toast('Transaksi arus kas tersimpan.');
};

/* 3. LIVE CMS WEBSITE PUBLIK (kolajeda.id) */
KJ.modules['cms'] = function () {
  const cms = KJ.state.cms;
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
      <div>
        <h2 style="font-size:22px;">Live CMS Website Publik (kolajeda.id)</h2>
        <p style="font-size:13.5px;color:var(--kj-text-muted);">Ubah teks Hero, Banner Pengumuman, Mode Maintenance, Layanan, Testimoni, dan Kontak secara langsung.</p>
      </div>
      <button class="btn btn-secondary btn-sm" onclick="KJ.closeOpsPortal()">Lihat Hasil di kolajeda.id ↗</button>
    </div>

    <div class="card card-pad" style="margin-bottom:20px;">
      <form onsubmit="KJ.saveCmsMain(event)">
        <h3 style="font-size:16px;margin-bottom:14px;">Pengaturan Utama & Hero Section</h3>

        <div style="display:flex;flex-wrap:wrap;gap:24px;margin-bottom:16px;padding:12px 14px;background:var(--kj-surface-warm-soft);border-radius:8px;">
          <label style="display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:500;">
            <input type="checkbox" name="showAnnouncement" ${cms.showAnnouncement ? 'checked' : ''} /> Tampilkan Banner Pengumuman Atas
          </label>
          <label style="display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:500;color:var(--kj-error);">
            <input type="checkbox" name="maintenanceMode" ${cms.maintenanceMode ? 'checked' : ''} /> Aktifkan Mode Maintenance (Kunci Web Publik)
          </label>
        </div>

        <div class="form-group">
          <label class="form-label">Teks Banner Pengumuman</label>
          <input class="form-input" name="announcementText" value="${KJ.esc(cms.announcementText)}" />
        </div>
        <div class="form-group">
          <label class="form-label">Eyebrow Hero</label>
          <input class="form-input" name="heroEyebrow" value="${KJ.esc(cms.heroEyebrow)}" />
        </div>
        <div class="form-group">
          <label class="form-label">Judul Utama Hero (H1)</label>
          <input class="form-input" name="heroTitle" value="${KJ.esc(cms.heroTitle)}" />
        </div>
        <div class="form-group">
          <label class="form-label">Subjudul Hero</label>
          <textarea class="form-textarea" name="heroSubtitle">${KJ.esc(cms.heroSubtitle)}</textarea>
        </div>

        <div class="form-grid-2">
          <div class="form-group"><label class="form-label">Tombol CTA Primer</label><input class="form-input" name="ctaPrimary" value="${KJ.esc(cms.ctaPrimary)}" /></div>
          <div class="form-group"><label class="form-label">Tombol CTA Sekunder</label><input class="form-input" name="ctaSecondary" value="${KJ.esc(cms.ctaSecondary)}" /></div>
        </div>

        <div class="form-grid-3">
          <div class="form-group"><label class="form-label">Email Kontak Publik</label><input class="form-input" name="contactEmail" value="${KJ.esc(cms.contactEmail)}" /></div>
          <div class="form-group"><label class="form-label">Handle IG / TikTok</label><input class="form-input" name="contactInstagram" value="${KJ.esc(cms.contactInstagram)}" /></div>
          <div class="form-group"><label class="form-label">Lokasi</label><input class="form-input" name="contactLocation" value="${KJ.esc(cms.contactLocation)}" /></div>
        </div>

        <button class="btn btn-primary" type="submit">Simpan & Terapkan ke kolajeda.id</button>
      </form>
    </div>

    <div class="grid-2">
      <div class="card card-pad">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <h3 style="font-size:16px;">Daftar Layanan Publik</h3>
          <button class="btn btn-secondary btn-xs" onclick="KJ.openAddServiceModal()">+ Tambah Layanan</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${cms.services.map((s, idx) => `
            <div style="padding:12px;border:1px solid var(--kj-border);border-radius:8px;display:flex;justify-content:space-between;align-items:start;gap:10px;">
              <div>
                <div style="margin-bottom:4px;">${KJ.divBadge(s.division)}</div>
                <strong style="font-size:14px;">${KJ.esc(s.title)}</strong>
                <div style="font-size:12.5px;color:var(--kj-text-muted);">${KJ.esc(s.desc)}</div>
              </div>
              <button class="btn btn-ghost btn-xs" onclick="KJ.deleteCmsItem('services', ${idx})">Hapus</button>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="card card-pad">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <h3 style="font-size:16px;">Testimoni Klien Publik</h3>
          <button class="btn btn-secondary btn-xs" onclick="KJ.openAddTestiModal()">+ Tambah Testimoni</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${cms.testimonials.map((t, idx) => `
            <div style="padding:12px;border:1px solid var(--kj-border);border-radius:8px;display:flex;justify-content:space-between;align-items:start;gap:10px;">
              <div>
                <div style="margin-bottom:4px;">${KJ.divBadge(t.division)}</div>
                <div style="font-size:13px;">"${KJ.esc(t.quote)}"</div>
                <div style="font-size:12px;color:var(--kj-text-muted);margin-top:4px;"><strong>${KJ.esc(t.author)}</strong> — ${KJ.esc(t.role)}</div>
              </div>
              <button class="btn btn-ghost btn-xs" onclick="KJ.deleteCmsItem('testimonials', ${idx})">Hapus</button>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
};

KJ.saveCmsMain = function (e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const c = KJ.state.cms;
  c.showAnnouncement = fd.get('showAnnouncement') === 'on';
  c.maintenanceMode = fd.get('maintenanceMode') === 'on';
  c.announcementText = fd.get('announcementText').trim();
  c.heroEyebrow = fd.get('heroEyebrow').trim();
  c.heroTitle = fd.get('heroTitle').trim();
  c.heroSubtitle = fd.get('heroSubtitle').trim();
  c.ctaPrimary = fd.get('ctaPrimary').trim();
  c.ctaSecondary = fd.get('ctaSecondary').trim();
  c.contactEmail = fd.get('contactEmail').trim();
  c.contactInstagram = fd.get('contactInstagram').trim();
  c.contactLocation = fd.get('contactLocation').trim();
  KJ.log('Memperbarui konten Live CMS halaman publik kolajeda.id.');
  KJ.renderPublicSite();
  KJ.toast('Perubahan CMS langsung diterapkan ke kolajeda.id!');
};

KJ.deleteCmsItem = function (key, idx) {
  KJ.state.cms[key].splice(idx, 1);
  KJ.log(`Menghapus item CMS (${key})`);
  KJ.renderPublicSite();
  KJ.renderOpsPortal();
  KJ.toast('Item CMS dihapus.');
};

KJ.openAddServiceModal = function () {
  KJ.openModal('Tambah Layanan di kolajeda.id', `
    <form onsubmit="KJ.saveCmsService(event)">
      <div class="form-group"><label class="form-label">Divisi</label>
        <select class="form-select" name="division"><option value="software">Software & SaaS</option><option value="marketing">Digital Marketing</option><option value="b2b">B2B & Dropship</option><option value="ai">AI Intelligence</option></select>
      </div>
      <div class="form-group"><label class="form-label">Nama Layanan</label><input class="form-input" name="title" required /></div>
      <div class="form-group"><label class="form-label">Deskripsi Singkat</label><textarea class="form-textarea" name="desc" required></textarea></div>
      <button class="btn btn-primary" type="submit" style="width:100%;">Publikasikan Layanan</button>
    </form>
  `);
};

KJ.saveCmsService = function (e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  KJ.state.cms.services.push({
    id: 'srv-' + Date.now(),
    division: fd.get('division'),
    title: fd.get('title').trim(),
    desc: fd.get('desc').trim()
  });
  KJ.log('Menambahkan layanan publik: ' + fd.get('title'));
  KJ.closeModal();
  KJ.renderPublicSite();
  KJ.renderOpsPortal();
  KJ.toast('Layanan baru tampil di kolajeda.id.');
};

KJ.openAddTestiModal = function () {
  KJ.openModal('Tambah Testimoni Klien', `
    <form onsubmit="KJ.saveCmsTesti(event)">
      <div class="form-group"><label class="form-label">Divisi</label>
        <select class="form-select" name="division"><option value="software">Software & SaaS</option><option value="marketing">Digital Marketing</option><option value="b2b">B2B & Dropship</option></select>
      </div>
      <div class="form-group"><label class="form-label">Kutipan Testimoni</label><textarea class="form-textarea" name="quote" required></textarea></div>
      <div class="form-grid-2">
        <div class="form-group"><label class="form-label">Nama Klien</label><input class="form-input" name="author" required /></div>
        <div class="form-group"><label class="form-label">Jabatan & Brand</label><input class="form-input" name="role" required /></div>
      </div>
      <button class="btn btn-primary" type="submit" style="width:100%;">Publikasikan Testimoni</button>
    </form>
  `);
};

KJ.saveCmsTesti = function (e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  KJ.state.cms.testimonials.push({
    id: 'testi-' + Date.now(),
    division: fd.get('division'),
    quote: fd.get('quote').trim(),
    author: fd.get('author').trim(),
    role: fd.get('role').trim()
  });
  KJ.log('Menambahkan testimoni publik dari ' + fd.get('author'));
  KJ.closeModal();
  KJ.renderPublicSite();
  KJ.renderOpsPortal();
  KJ.toast('Testimoni tampil di kolajeda.id.');
};

/* 4. PLANNER MEDSOS @kolajeda_id */
KJ.modules['social'] = function () {
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
      <div>
        <h2 style="font-size:22px;">Planner Media Sosial (@kolajeda_id)</h2>
        <p style="font-size:13.5px;color:var(--kj-text-muted);">Jadwal konten Instagram Carousel (1:1) & TikTok (9:16) berdasarkan 3 pilar resmi KolaJeda + ide AI Trend.</p>
      </div>
      <button class="btn btn-primary btn-sm" onclick="KJ.openAddSocialModal()">+ Tambah Rencana Konten</button>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Tanggal</th><th>Kanal & Format</th><th>Pilar Konten</th><th>Judul / Hook</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody>
            ${KJ.state.socialPosts.map((p, idx) => `
              <tr>
                <td class="mono">${KJ.esc(p.date)}</td>
                <td><span class="badge badge-info">${KJ.esc(p.channel)}</span></td>
                <td style="font-size:12.5px;">${KJ.esc(p.pillar)}</td>
                <td><strong>${KJ.esc(p.title)}</strong></td>
                <td>
                  <select class="form-select" style="padding:5px 8px;font-size:12px;width:auto;" onchange="KJ.updateSocialStatus(${idx}, this.value)">
                    ${['Ide','Produksi','Siap Tayang','Terbit'].map(st => `<option ${p.status===st?'selected':''}>${st}</option>`).join('')}
                  </select>
                </td>
                <td><button class="btn btn-ghost btn-xs" onclick="KJ.deleteItem('socialPosts', ${idx}, 'Rencana konten dihapus')">Hapus</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

KJ.updateSocialStatus = function (idx, val) {
  KJ.state.socialPosts[idx].status = val;
  KJ.log(`Status konten medsos "${KJ.state.socialPosts[idx].title}" diubah ke ${val}`);
  KJ.toast('Status konten diperbarui.');
};

KJ.openAddSocialModal = function () {
  KJ.openModal('Tambah Rencana Konten @kolajeda_id', `
    <form onsubmit="KJ.saveSocialPost(event)">
      <div class="form-grid-2">
        <div class="form-group"><label class="form-label">Tanggal Tayang</label><input class="form-input" type="date" name="date" required value="2027-01-10" /></div>
        <div class="form-group"><label class="form-label">Kanal & Rasio</label>
          <select class="form-select" name="channel">
            <option>Instagram Carousel (1:1)</option>
            <option>TikTok Video (9:16)</option>
            <option>Instagram + TikTok</option>
          </select>
        </div>
      </div>
      <div class="form-group"><label class="form-label">Pilar Konten</label>
        <select class="form-select" name="pillar">
          <option>Brand Intro & Filosofi</option>
          <option>Problem & Perspective</option>
          <option>Build in Public</option>
          <option>AI Trend Content</option>
        </select>
      </div>
      <div class="form-group"><label class="form-label">Judul / Hook Utama</label><input class="form-input" name="title" required /></div>
      <button class="btn btn-primary" type="submit" style="width:100%;">Simpan Konten</button>
    </form>
  `);
};

KJ.saveSocialPost = function (e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  KJ.state.socialPosts.unshift({
    id: 'SOC-' + Date.now(),
    date: fd.get('date'),
    channel: fd.get('channel'),
    pillar: fd.get('pillar'),
    title: fd.get('title').trim(),
    status: 'Ide'
  });
  KJ.log('Menambahkan rencana konten medsos: ' + fd.get('title'));
  KJ.closeModal();
  KJ.renderOpsPortal();
  KJ.toast('Rencana konten tersimpan.');
};

/* 5. TIM & HAK AKSES (RBAC) */
KJ.modules['team'] = function () {
  if (KJ.remoteAuth && !KJ.teamUsersLoaded) {
    if (!KJ.teamUsersLoading) {
      KJ.teamUsersLoading = true;
      KJ.apiRequest('/api/team').then(result => {
        KJ.state.users = result.users.map(user => ({ ...user, id: user.user_id }));
        KJ.teamUsersLoaded = true;
      }).catch(error => {
        KJ.teamUsersError = error.message;
      }).finally(() => {
        KJ.teamUsersLoading = false;
        KJ.renderOpsPortal();
      });
    }
    return `<div class="card card-pad">${KJ.teamUsersError ? KJ.esc(KJ.teamUsersError) : 'Memuat akun tim dari Supabase...'}</div>`;
  }

  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
      <div>
        <h2 style="font-size:22px;">Tim & Kontrol Hak Akses (RBAC)</h2>
        <p style="font-size:13.5px;color:var(--kj-text-muted);">Hanya akun berstatus <strong>Aktif</strong> di daftar ini yang dapat login ke portal tersembunyi <strong>ops.kolajeda.id</strong>.</p>
      </div>
      <button class="btn btn-primary btn-sm" onclick="KJ.openAddUserModal()">+ Tambah Anggota Tim</button>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Nama & Email Login</th><th>Peran (Role)</th><th>Divisi Utama</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody>
            ${KJ.state.users.map((u, idx) => `
              <tr>
                <td><strong>${KJ.esc(u.name)}</strong><div class="mono" style="font-size:12px;color:var(--kj-text-muted);">${KJ.esc(u.email)}</div></td>
                <td><span class="badge badge-info">${KJ.esc(u.role)}</span></td>
                <td>${KJ.divBadge(u.division)}</td>
                <td>${KJ.statusBadge(u.status)}</td>
                <td>
                  ${u.id !== 'usr-1'
                    ? `<button class="btn btn-secondary btn-xs" onclick="KJ.toggleUserStatus(${idx})">${u.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}</button>`
                    : '<span style="font-size:12px;color:var(--kj-text-muted);">Pemilik Utama</span>'}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

KJ.toggleUserStatus = function (idx) {
  const u = KJ.state.users[idx];
  if (KJ.remoteAuth) {
    KJ.apiRequest('/api/team', {
      method: 'PATCH',
      body: JSON.stringify({ userId: u.user_id || u.id, status: u.status === 'Aktif' ? 'Nonaktif' : 'Aktif' })
    }).then(() => {
      KJ.teamUsersLoaded = false;
      KJ.teamUsersError = '';
      KJ.renderOpsPortal();
      KJ.toast(`Akun ${u.name} diperbarui.`);
    }).catch(error => KJ.toast(error.message));
    return;
  }
  u.status = u.status === 'Aktif' ? 'Nonaktif' : 'Aktif';
  KJ.log(`Status akses ${u.email} diubah menjadi ${u.status}`);
  KJ.renderOpsPortal();
  KJ.toast(`Akun ${u.name} kini ${u.status}.`);
};

KJ.openAddUserModal = function () {
  KJ.openModal('Tambah Akun Tim Terpilih', `
    <form onsubmit="KJ.saveNewUser(event)">
      <div class="form-grid-2">
        <div class="form-group"><label class="form-label">Nama Lengkap</label><input class="form-input" name="name" required /></div>
        <div class="form-group"><label class="form-label">Email Login</label><input class="form-input" type="email" name="email" required placeholder="nama@kolajeda.id" /></div>
      </div>
      <div class="form-grid-2">
        ${KJ.remoteAuth ? '' : '<div class="form-group"><label class="form-label">Kata Sandi Awal</label><input class="form-input" name="pass" required placeholder="Minimal 6 karakter" /></div>'}
        <div class="form-group"><label class="form-label">Peran (RBAC)</label>
          <select class="form-select" name="role">
            <option>Super Admin</option>
            <option>Operations</option>
            <option>Marketing & AI Analyst</option>
            <option>Finance</option>
          </select>
        </div>
      </div>
      <div class="form-group"><label class="form-label">Divisi</label>
        <select class="form-select" name="division"><option value="software">Software & SaaS</option><option value="marketing">Digital Marketing</option><option value="b2b">B2B & Dropship</option></select>
      </div>
      <button class="btn btn-primary" type="submit" style="width:100%;">Buat Akun Akses</button>
    </form>
  `);
};

KJ.saveNewUser = function (e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  if (KJ.remoteAuth) {
    KJ.apiRequest('/api/team', {
      method: 'POST',
      body: JSON.stringify({
        name: fd.get('name').trim(),
        email: fd.get('email').trim().toLowerCase(),
        role: fd.get('role'),
        division: fd.get('division')
      })
    }).then(result => {
      KJ.teamUsersLoaded = false;
      KJ.teamUsersError = '';
      KJ.closeModal();
      KJ.renderOpsPortal();
      KJ.toast(result.message || 'Undangan akun berhasil dikirim.');
    }).catch(error => KJ.toast(error.message));
    return;
  }
  KJ.state.users.push({
    id: 'usr-' + Date.now(),
    name: fd.get('name').trim(),
    email: fd.get('email').trim().toLowerCase(),
    pass: fd.get('pass').trim(),
    role: fd.get('role'),
    status: 'Aktif',
    division: fd.get('division')
  });
  KJ.log(`Menambahkan akun akses baru: ${fd.get('email')} (${fd.get('role')})`);
  KJ.closeModal();
  KJ.renderOpsPortal();
  KJ.toast('Akun baru berhasil dibuat dan siap dipakai login.');
};

/* 6. SOP, LOG AKTIVITAS & PENGATURAN */
KJ.modules['governance'] = function () {
  const st = KJ.state.settings;
  const isSuper = KJ.session && KJ.session.role === 'Super Admin';
  const integ = KJ.integrationSettings;
  if (isSuper && KJ.remoteAuth && !integ && !KJ.integrationSettingsLoading) {
    KJ.loadIntegrationSettings();
  }

  let integHtml = '';
  if (!isSuper) {
    integHtml = '<div style="font-size:13px;color:var(--kj-text-muted);">Hanya Super Admin yang bisa mengubah API key.</div>';
  } else if (!KJ.remoteAuth) {
    integHtml = '<div class="card card-warm card-pad" style="font-size:13px;">Mode real belum aktif. Konfigurasi Supabase/Vercel dulu agar API key bisa disimpan aman di server.</div>';
  } else {
    const provider = (integ && integ.values && integ.values.AI_PROVIDER) || 'gemini';
    const model = (integ && integ.values && integ.values.AI_MODEL) || '';
    const baseUrl = (integ && integ.values && integ.values.AI_BASE_URL) || '';
    const aiKey = integ && integ.secrets && integ.secrets.AI_API_KEY;
    const gemKey = integ && integ.secrets && integ.secrets.GEMINI_API_KEY;
    const apify = integ && integ.secrets && integ.secrets.APIFY_API_TOKEN;
    const ph = (s) => s && s.configured ? ('Tersimpan: ' + KJ.esc(s.masked) + (s.source ? ' (' + KJ.esc(s.source) + ')' : '') + ' (isi untuk ganti)') : 'Belum diisi';
    integHtml = '<form onsubmit="KJ.saveIntegrationSettings(event)">' +
      '<div style="font-size:12px;color:var(--kj-text-muted);margin-bottom:12px;">API key disimpan server-side (Supabase/Vercel), tidak ditampilkan penuh di browser. Kosongkan field key jika tidak ingin mengubah key yang sudah tersimpan.</div>' +
      '<div class="form-group"><label class="form-label">Provider AI Utama</label><select class="form-select" name="AI_PROVIDER">' +
      [['gemini','Gemini (Google)'],['openai','OpenAI'],['openrouter','OpenRouter'],['anthropic','Anthropic (Claude)'],['custom','Custom (OpenAI-compatible)']].map(([v,l]) => '<option value="'+v+'"'+(provider===v?' selected':'')+'>'+l+'</option>').join('') +
      '</select></div>' +
      '<div class="form-grid-2">' +
      '<div class="form-group"><label class="form-label">Model AI (opsional)</label><input class="form-input" name="AI_MODEL" value="'+KJ.esc(model)+'" placeholder="contoh: gemini-2.5-flash / gpt-4o-mini" /></div>' +
      '<div class="form-group"><label class="form-label">Base URL (untuk custom)</label><input class="form-input" name="AI_BASE_URL" value="'+KJ.esc(baseUrl)+'" placeholder="https://api.example.com/v1" /></div>' +
      '</div>' +
      '<div class="form-group"><label class="form-label">API Key AI Utama (OpenAI/OpenRouter/Anthropic/Custom)</label><input class="form-input mono" type="password" name="AI_API_KEY" placeholder="'+ph(aiKey)+'" /></div>' +
      '<div class="form-group"><label class="form-label">Gemini API Key (khusus provider Gemini / fallback)</label><input class="form-input mono" type="password" name="GEMINI_API_KEY" placeholder="'+ph(gemKey)+'" /></div>' +
      '<div class="form-group"><label class="form-label">Apify API Token (scraping tren marketplace)</label><input class="form-input mono" type="password" name="APIFY_API_TOKEN" placeholder="'+ph(apify)+'" /></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
      '<button class="btn btn-primary btn-sm" type="submit">Simpan Integrasi API</button>' +
      '<button class="btn btn-secondary btn-sm" type="button" onclick="KJ.loadIntegrationSettings(true)">Refresh Status</button>' +
      '</div>' +
      '<div id="integration-settings-msg" style="font-size:12px;color:var(--kj-text-muted);margin-top:10px;">'+(KJ.integrationSettingsLoading ? 'Memuat status integrasi...' : (integ ? 'Status integrasi dimuat.' : ''))+'</div>' +
      '</form>';
  }

  return `
    <div style="margin-bottom:18px;">
      <h2 style="font-size:22px;">SOP Internal, Audit Log & Pengaturan Sistem</h2>
      <p style="font-size:13.5px;color:var(--kj-text-muted);">Standar operasional, integrasi API AI/Marketplace, parameter default, serta backup data workspace.</p>
    </div>

    <div class="grid-2" style="margin-bottom:20px;">
      <div class="card card-pad">
        <h3 style="font-size:16px;margin-bottom:12px;">Integrasi API & AI (Super Admin)</h3>
        ${integHtml}

        <hr style="border:none;border-top:1px solid var(--kj-border);margin:16px 0;" />
        <h3 style="font-size:15px;margin-bottom:10px;">Parameter Default</h3>
        <form onsubmit="KJ.saveSettings(event)">
          <div class="form-grid-2">
            <div class="form-group"><label class="form-label">Default Fee Marketplace (%)</label><input class="form-input" type="number" step="0.1" name="marketplaceFeeDefault" value="${st.marketplaceFeeDefault}" /></div>
            <div class="form-group"><label class="form-label">Default Rasio Iklan / ACOS (%)</label><input class="form-input" type="number" step="0.1" name="adsBudgetRatioDefault" value="${st.adsBudgetRatioDefault}" /></div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-primary btn-sm" type="submit">Simpan Parameter</button>
            <button class="btn btn-secondary btn-sm" type="button" onclick="KJ.exportWorkspaceJson()">Backup Data (JSON)</button>
            <button class="btn btn-danger btn-sm" type="button" onclick="KJ.resetWorkspaceData()">Reset Data Lokal</button>
          </div>
        </form>
      </div>

      <div class="card card-pad">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="font-size:16px;">SOP Internal KolaJeda</h3>
          <button class="btn btn-secondary btn-xs" onclick="KJ.openAddSopModal()">+ Tambah SOP</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${KJ.state.sops.map(sop => `
            <div style="padding:12px;border:1px solid var(--kj-border);border-radius:8px;">
              <div style="margin-bottom:4px;">${KJ.divBadge(sop.division)} <span class="mono" style="font-size:11px;color:var(--kj-text-muted);">${KJ.esc(sop.id)}</span></div>
              <strong style="font-size:13.5px;">${KJ.esc(sop.title)}</strong>
              <div style="font-size:12.5px;color:var(--kj-text-muted);margin-top:4px;">${KJ.esc(sop.steps)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>

    <div class="card card-pad">
      <h3 style="font-size:16px;margin-bottom:12px;">Audit Log Aktivitas (${KJ.state.auditLogs.length})</h3>
      <div style="max-height:280px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;">
        ${KJ.state.auditLogs.map(l => `
          <div style="display:flex;justify-content:space-between;gap:12px;font-size:13px;padding-bottom:7px;border-bottom:1px solid var(--kj-border);">
            <span><strong>${KJ.esc(l.user)}</strong> — ${KJ.esc(l.action)}</span>
            <span class="mono" style="font-size:11.5px;color:var(--kj-text-muted);white-space:nowrap;">${KJ.esc(l.time)}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;
};

KJ.saveSettings = function (e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  KJ.state.settings.marketplaceFeeDefault = Number(fd.get('marketplaceFeeDefault')) || 8.5;
  KJ.state.settings.adsBudgetRatioDefault = Number(fd.get('adsBudgetRatioDefault')) || 12.0;
  KJ.log('Memperbarui parameter sistem.');
  KJ.saveState();
  KJ.renderOpsPortal();
  KJ.toast('Parameter sistem berhasil disimpan.');
};

KJ.loadIntegrationSettings = async function (forceRender) {
  if (!KJ.remoteAuth || !KJ.session || KJ.session.role !== 'Super Admin') return;
  KJ.integrationSettingsLoading = true;
  if (forceRender) KJ.renderOpsPortal();
  try {
    KJ.integrationSettings = await KJ.apiRequest('/api/settings');
  } catch (error) {
    KJ.toast(`Gagal memuat integrasi: ${error.message}`);
  } finally {
    KJ.integrationSettingsLoading = false;
    KJ.renderOpsPortal();
  }
};

KJ.saveIntegrationSettings = async function (e) {
  e.preventDefault();
  if (!KJ.remoteAuth) return;
  const fd = new FormData(e.target);
  const body = {
    AI_PROVIDER: fd.get('AI_PROVIDER'),
    AI_MODEL: fd.get('AI_MODEL'),
    AI_BASE_URL: fd.get('AI_BASE_URL')
  };
  ['AI_API_KEY', 'GEMINI_API_KEY', 'APIFY_API_TOKEN'].forEach((k) => {
    const v = String(fd.get(k) || '').trim();
    if (v) body[k] = v;
  });
  try {
    await KJ.apiRequest('/api/settings', { method: 'POST', body: JSON.stringify(body) });
    KJ.toast('Integrasi API berhasil disimpan.');
    KJ.integrationSettings = null;
    await KJ.loadIntegrationSettings(true);
  } catch (error) {
    KJ.toast(`Gagal menyimpan integrasi: ${error.message}`);
  }
};

KJ.openAddSopModal = function () {
  KJ.openModal('Tambah SOP Internal', `
    <form onsubmit="KJ.saveSop(event)">
      <div class="form-group"><label class="form-label">Divisi</label>
        <select class="form-select" name="division"><option value="software">Software & SaaS</option><option value="marketing">Digital Marketing</option><option value="b2b">B2B & Dropship</option></select>
      </div>
      <div class="form-group"><label class="form-label">Judul SOP</label><input class="form-input" name="title" required /></div>
      <div class="form-group"><label class="form-label">Langkah Standar</label><textarea class="form-textarea" name="steps" required></textarea></div>
      <button class="btn btn-primary" type="submit" style="width:100%;">Simpan SOP</button>
    </form>
  `);
};

KJ.saveSop = function (e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  KJ.state.sops.unshift({
    id: 'SOP-0' + (KJ.state.sops.length + 1),
    division: fd.get('division'),
    title: fd.get('title').trim(),
    steps: fd.get('steps').trim()
  });
  KJ.log('Menambahkan SOP baru: ' + fd.get('title'));
  KJ.closeModal();
  KJ.renderOpsPortal();
  KJ.toast('SOP baru tersimpan.');
};

KJ.exportWorkspaceJson = function () {
  const blob = new Blob([JSON.stringify(KJ.state, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `kolajeda-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
  KJ.toast('Backup JSON workspace berhasil diunduh.');
};

KJ.resetWorkspaceData = function () {
  if (!confirm('Reset seluruh data kembali ke data awal KolaJeda?')) return;
  localStorage.removeItem(KJ.STORAGE_KEY);
  KJ.state = KJ.loadState();
  KJ.renderPublicSite();
  KJ.renderOpsPortal();
  KJ.toast('Data workspace dikembalikan ke setelan awal.');
};
