/* ==========================================================================
   WEBSITE 1: PUBLIC CLIENT SITE (kolajeda.id)
   100% Clean for Clients — Zero Visible Admin/Login Buttons
   ========================================================================== */
window.KJ = window.KJ || {};

KJ.publicFilter = 'all';
KJ._kjClickCount = 0;
KJ._kjClickTimer = null;

KJ.renderPublicSite = function () {
  const root = document.getElementById('public-app');
  const cms = KJ.state.cms;

  if (cms.maintenanceMode) {
    root.innerHTML = `
      <div class="maintenance-screen">
        <div class="card card-pad" style="max-width:480px;text-align:center;">
          <img src="assets/logo-kolajeda.png" alt="KolaJeda" class="brand-logo-img" style="margin:0 auto 20px;height:40px;" />
          <span class="badge badge-warning" style="margin-bottom:14px;">Pemeliharaan Terjadwal</span>
          <h2 style="font-size:24px;margin-bottom:10px;">Sedang Merapikan Rumah Digital Kami</h2>
          <p style="color:var(--kj-text-muted);font-size:14.5px;margin-bottom:22px;">
            Halaman <strong>kolajeda.id</strong> sedang diperbarui sementara agar pengalaman Anda makin tenang dan cepat. Untuk kebutuhan mendesak, hubungi <strong>${KJ.esc(cms.contactEmail)}</strong>.
          </p>
          <div class="kj-secret-trigger" id="kj-secret-footer" title="KolaJeda" style="justify-content:center;opacity:0.75;">
            <img src="assets/icon-kj.png" alt="KJ" style="height:26px;" />
            <span style="font-size:12px;color:var(--kj-text-muted);">kolajeda.id</span>
          </div>
        </div>
      </div>
    `;
    KJ.bindSecretFooterTrigger();
    return;
  }

  const visibleProjects = KJ.state.projects.filter(p => p.showOnWeb && (KJ.publicFilter === 'all' || p.division === KJ.publicFilter));

  root.innerHTML = `
    ${cms.showAnnouncement ? `<div class="pub-announcement">${KJ.esc(cms.announcementText)}</div>` : ''}

    <header class="pub-navbar">
      <div class="container pub-nav-inner">
        <a href="#top" class="brand-lockup" aria-label="KolaJeda">
          <img src="assets/logo-kolajeda.png" alt="KolaJeda" class="brand-logo-img" />
        </a>
        <nav class="pub-nav-links">
          <a href="#filosofi">Filosofi</a>
          <a href="#layanan">Layanan Terpadu</a>
          <a href="#karya">Karya Pilihan</a>
          <a href="#testimoni">Cerita Klien</a>
          <a href="#kontak" class="btn btn-primary btn-sm">Mulai Obrolan</a>
        </nav>
      </div>
    </header>

    <main id="top">
      <!-- HERO -->
      <section class="pub-hero">
        <div class="container pub-hero-grid">
          <div>
            <div class="pub-eyebrow">${KJ.esc(cms.heroEyebrow)}</div>
            <h1>${KJ.esc(cms.heroTitle)}</h1>
            <p class="lead">${KJ.esc(cms.heroSubtitle)}</p>
            <div class="pub-hero-actions">
              <a href="#karya" class="btn btn-primary">${KJ.esc(cms.ctaPrimary)}</a>
              <a href="#kontak" class="btn btn-secondary">${KJ.esc(cms.ctaSecondary)}</a>
            </div>
            <div class="pub-division-strip">
              ${KJ.divBadge('software')}
              ${KJ.divBadge('marketing')}
              ${KJ.divBadge('b2b')}
              ${KJ.divBadge('ai')}
            </div>
          </div>

          <div class="pub-hero-visual">
            <div class="hero-mock-card" style="margin-bottom:14px;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                <span style="font-size:12px;font-weight:600;color:var(--kj-text-muted);">Ekosistem KolaJeda</span>
                <span class="badge badge-success">Terintegrasi</span>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;">
                <div style="padding:12px;border:1px solid var(--kj-border);border-radius:8px;background:#FAFBF9;">
                  <div style="font-size:11px;color:var(--kj-text-muted);">Divisi Teknologi</div>
                  <div style="font-family:var(--font-heading);font-weight:600;font-size:14px;margin-top:3px;">Software & SaaS</div>
                </div>
                <div style="padding:12px;border:1px solid var(--kj-border);border-radius:8px;background:#F6F9FA;">
                  <div style="font-size:11px;color:var(--kj-text-muted);">Divisi Pertumbuhan</div>
                  <div style="font-family:var(--font-heading);font-weight:600;font-size:14px;margin-top:3px;">AI Digital Marketing</div>
                </div>
              </div>
              <div style="padding:12px;border:1px solid #DFD5C8;border-radius:8px;background:var(--kj-surface-warm-soft);">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <div>
                    <div style="font-size:11px;color:var(--kj-text-muted);">Divisi Niaga</div>
                    <div style="font-family:var(--font-heading);font-weight:600;font-size:14px;">B2B Supply & Dropship Ops</div>
                  </div>
                  <span class="mono" style="font-size:12px;color:var(--kj-primary);font-weight:600;">Shopee · TikTok · Tokped · IG</span>
                </div>
              </div>
            </div>
            <div style="font-size:12.5px;color:var(--kj-text-muted);display:flex;justify-content:space-between;padding:0 4px;">
              <span>Satu tim tenang untuk sistem & penjualan</span>
              <span class="mono">kolajeda.id</span>
            </div>
          </div>
        </div>
      </section>

      <!-- FILOSOFI -->
      <section id="filosofi" class="pub-section pub-section-warm">
        <div class="container">
          <div class="section-header">
            <div class="section-label">Filosofi Kerja</div>
            <h2 class="section-title">Tiga prinsip yang menjaga setiap produk dan kampanye tetap jernih.</h2>
            <p class="section-desc">Kola (kolaborasi) + Jeda (ruang bernapas). Kami menghindari kompleksitas berlebih agar tim Anda bisa langsung fokus pada hasil.</p>
          </div>
          <div class="grid-3">
            ${cms.pillars.map(p => `
              <div class="pillar-card">
                <div class="pillar-num">${KJ.esc(p.num)}</div>
                <h3>${KJ.esc(p.title)}</h3>
                <p>${KJ.esc(p.desc)}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- LAYANAN TERPADU -->
      <section id="layanan" class="pub-section">
        <div class="container">
          <div class="section-header">
            <div class="section-label">Layanan Terpadu</div>
            <h2 class="section-title">Software Development + Digital Marketing + B2B Commerce dalam satu atap.</h2>
            <p class="section-desc">Setiap layanan ditandai jelas berdasarkan divisinya—dapat diambil terpisah maupun digabungkan menjadi mesin pertumbuhan menyeluruh.</p>
          </div>
          <div class="grid-2">
            ${cms.services.map(s => `
              <div class="card card-pad">
                <div style="margin-bottom:12px;">${KJ.divBadge(s.division)}</div>
                <h3 style="font-size:20px;margin-bottom:8px;">${KJ.esc(s.title)}</h3>
                <p style="font-size:14.5px;color:var(--kj-text-muted);">${KJ.esc(s.desc)}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- KARYA PILIHAN (SYNCED FROM OPS PROJECTS) -->
      <section id="karya" class="pub-section pub-section-warm">
        <div class="container">
          <div class="section-header">
            <div class="section-label">Karya & Studi Kasus</div>
            <h2 class="section-title">Masalah nyata yang kami sederhanakan.</h2>
            <p class="section-desc">Daftar portofolio di bawah ini tersinkronisasi langsung dengan sistem internal proyek kami.</p>
          </div>

          <div class="filter-pills">
            <button class="filter-pill ${KJ.publicFilter === 'all' ? 'active' : ''}" onclick="KJ.setPublicFilter('all')">Semua Divisi</button>
            <button class="filter-pill ${KJ.publicFilter === 'software' ? 'active' : ''}" onclick="KJ.setPublicFilter('software')">Software & SaaS</button>
            <button class="filter-pill ${KJ.publicFilter === 'marketing' ? 'active' : ''}" onclick="KJ.setPublicFilter('marketing')">Digital Marketing</button>
            <button class="filter-pill ${KJ.publicFilter === 'b2b' ? 'active' : ''}" onclick="KJ.setPublicFilter('b2b')">B2B & Dropship</button>
          </div>

          <div class="grid-3">
            ${visibleProjects.length ? visibleProjects.map(p => `
              <article class="portfolio-card">
                <div>
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;">
                    ${KJ.divBadge(p.division)}
                    ${KJ.statusBadge(p.status)}
                  </div>
                  <h3 style="font-size:18px;margin-bottom:8px;">${KJ.esc(p.name)}</h3>
                  <p style="font-size:14px;color:var(--kj-text-muted);">${KJ.esc(p.summary)}</p>
                </div>
                <div style="padding-top:12px;border-top:1px solid var(--kj-border);font-size:12.5px;color:var(--kj-text-muted);display:flex;justify-content:space-between;">
                  <span>Klien: <strong>${KJ.esc(p.client)}</strong></span>
                  <span class="mono">${KJ.esc(p.id)}</span>
                </div>
              </article>
            `).join('') : `<div class="card card-pad" style="grid-column:1/-1;color:var(--kj-text-muted);">Belum ada karya yang dipublikasikan untuk kategori ini.</div>`}
          </div>
        </div>
      </section>

      <!-- TESTIMONI -->
      <section id="testimoni" class="pub-section">
        <div class="container">
          <div class="section-header">
            <div class="section-label">Cerita Partner</div>
            <h2 class="section-title">Kesan tim yang bekerja bersama KolaJeda.</h2>
          </div>
          <div class="grid-3">
            ${cms.testimonials.map(t => `
              <div class="card card-pad" style="display:flex;flex-direction:column;justify-content:space-between;gap:16px;">
                <div>
                  <div style="margin-bottom:12px;">${KJ.divBadge(t.division)}</div>
                  <p style="font-size:14.5px;color:var(--kj-text);">"${KJ.esc(t.quote)}"</p>
                </div>
                <div style="padding-top:12px;border-top:1px solid var(--kj-border);">
                  <div style="font-weight:600;font-size:14px;">${KJ.esc(t.author)}</div>
                  <div style="font-size:12.5px;color:var(--kj-text-muted);">${KJ.esc(t.role)}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- KONTAK -->
      <section id="kontak" class="pub-section pub-section-warm">
        <div class="container">
          <div class="grid-2" style="align-items:start;">
            <div>
              <div class="section-label">Mulai Obrolan</div>
              <h2 class="section-title">Sedang merapikan alur kerja, riset tren iklan, atau suplai B2B?</h2>
              <p class="section-desc" style="margin-bottom:24px;">Ceritakan kebutuhan singkat Anda. Kami membaca setiap pesan secara langsung dan membalas tanpa skrip jualan yang memaksa.</p>
              <div class="card card-pad" style="display:flex;flex-direction:column;gap:12px;font-size:14px;">
                <div><span style="color:var(--kj-text-muted);">WhatsApp:</span> <strong><a href="https://wa.me/${KJ.esc(cms.contactWhatsapp || '6289517354572')}" target="_blank" rel="noopener" style="color:var(--kj-primary);text-decoration:none;">${KJ.esc(cms.contactWhatsappDisplay || '0895-1735-4572')}</a></strong></div>
                <div><span style="color:var(--kj-text-muted);">Email:</span> <strong><a href="mailto:${KJ.esc(cms.contactEmail)}" style="color:var(--kj-primary);text-decoration:none;">${KJ.esc(cms.contactEmail)}</a></strong></div>
                <div><span style="color:var(--kj-text-muted);">Instagram:</span> <strong><a href="${KJ.esc(cms.contactInstagramUrl || '#')}" target="_blank" rel="noopener" style="color:var(--kj-primary);text-decoration:none;">${KJ.esc(cms.contactInstagram)}</a></strong></div>
                <div><span style="color:var(--kj-text-muted);">TikTok:</span> <strong>${KJ.esc(cms.contactTiktok)} <span style="color:var(--kj-text-muted);font-weight:400;">(on going)</span></strong></div>
                <div><span style="color:var(--kj-text-muted);">Lokasi:</span> <strong>${KJ.esc(cms.contactLocation)}</strong></div>
              </div>
            </div>

            <div class="card card-pad">
              <form id="public-contact-form" onsubmit="KJ.submitPublicLead(event)">
                <div class="form-grid-2">
                  <div class="form-group">
                    <label class="form-label">Nama Lengkap</label>
                    <input class="form-input" name="name" required placeholder="Contoh: Raka Pratama" />
                  </div>
                  <div class="form-group">
                    <label class="form-label">Brand / Perusahaan</label>
                    <input class="form-input" name="company" required placeholder="Contoh: Kopi Nalar" />
                  </div>
                </div>
                <div class="form-grid-2">
                  <div class="form-group">
                    <label class="form-label">Email Aktif</label>
                    <input class="form-input" type="email" name="email" required placeholder="nama@perusahaan.id" />
                  </div>
                  <div class="form-group">
                    <label class="form-label">Fokus Kebutuhan</label>
                    <select class="form-select" name="division">
                      <option value="software">Software & SaaS Development</option>
                      <option value="marketing">Digital Marketing & AI Trend Ads</option>
                      <option value="b2b">B2B Supply & Dropship Commerce</option>
                    </select>
                  </div>
                </div>
                <div class="form-group">
                  <label class="form-label">Estimasi Budget (Opsional, IDR)</label>
                  <input class="form-input" type="number" name="budget" placeholder="Contoh: 25000000" />
                </div>
                <div class="form-group">
                  <label class="form-label">Ceritakan Kebutuhan Singkat Anda</label>
                  <textarea class="form-textarea" name="notes" required placeholder="Ceritakan tantangan alur kerja, target penjualan, atau produk yang ingin dikembangkan..."></textarea>
                </div>
                <button type="submit" class="btn btn-primary" style="width:100%;">Kirim Pesan ke KolaJeda</button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>

    <footer class="pub-footer">
      <div class="container footer-inner">
        <div class="kj-secret-trigger" id="kj-secret-footer">
          <img src="assets/icon-kj.png" alt="KJ" style="height:28px;width:auto;" />
          <div>
            <div style="font-family:var(--font-heading);font-weight:600;font-size:14px;">KolaJeda</div>
            <div style="font-size:12px;color:var(--kj-text-muted);">Calm Software · AI Marketing · B2B Commerce</div>
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:20px;font-size:13px;color:var(--kj-text-muted);">
          <span>${KJ.esc(cms.contactEmail)}</span>
          <span>WA: ${KJ.esc(cms.contactWhatsappDisplay || '0895-1735-4572')}</span>
          <span>IG: ${KJ.esc(cms.contactInstagram)}</span>
          <span>© 2026–2027 KolaJeda (kolajeda.id)</span>
        </div>
      </div>
    </footer>
  `;

  KJ.bindSecretFooterTrigger();
};

KJ.setPublicFilter = function (div) {
  KJ.publicFilter = div;
  KJ.renderPublicSite();
};

KJ.submitPublicLead = function (e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const lead = {
    id: 'LD-' + (Math.floor(Math.random() * 800) + 200),
    name: fd.get('name').trim(),
    company: fd.get('company').trim(),
    email: fd.get('email').trim(),
    division: fd.get('division'),
    source: 'kolajeda.id',
    budget: Number(fd.get('budget')) || 15000000,
    status: 'Baru',
    notes: fd.get('notes').trim(),
    createdAt: new Date().toISOString().slice(0, 10)
  };
  KJ.state.leads.unshift(lead);
  KJ.notify(`Lead baru masuk dari kolajeda.id: ${lead.company} (${KJ.DIVISIONS[lead.division].label})`);
  KJ.log(`Lead baru diterima dari formulir publik kolajeda.id: ${lead.name} (${lead.company})`);
  KJ.saveState();
  e.target.reset();
  KJ.toast('Terima kasih! Pesan Anda sudah kami terima dan masuk ke antrean tim KolaJeda.');
};

KJ.bindSecretFooterTrigger = function () {
  const el = document.getElementById('kj-secret-footer');
  if (!el) return;
  el.onclick = function () {
    KJ._kjClickCount++;
    clearTimeout(KJ._kjClickTimer);
    if (KJ._kjClickCount >= 3) {
      KJ._kjClickCount = 0;
      KJ.openOpsPortal();
      return;
    }
    KJ._kjClickTimer = setTimeout(() => { KJ._kjClickCount = 0; }, 700);
  };
};
