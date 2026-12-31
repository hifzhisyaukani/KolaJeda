/* ==========================================================================
   OPS MODULES — CORE: Dashboard, Kalender, CRM, Proposal, Proyek, Kanban, SaaS, Support
   ========================================================================== */
window.KJ = window.KJ || {};
KJ.modules = KJ.modules || {};

KJ.modules['dashboard'] = function () {
  const s = KJ.state;
  const paidRev = s.invoices.filter(i => i.status === 'Lunas').reduce((a, b) => a + b.amount, 0);
  const pendingRev = s.invoices.filter(i => i.status !== 'Lunas').reduce((a, b) => a + b.amount, 0);
  const totalAdSpend = s.adsCampaigns.reduce((a, b) => a + b.spend, 0);
  const totalAdRev = s.adsCampaigns.reduce((a, b) => a + b.revenue, 0);
  const avgRoas = totalAdSpend ? (totalAdRev / totalAdSpend).toFixed(2) : '0.00';
  const activeProjects = s.projects.filter(p => p.status !== 'Selesai').length;
  const totalSaasMrr = s.saasProducts.reduce((a, b) => a + b.mrr, 0);

  return `
    <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:12px;margin-bottom:20px;">
      <div>
        <h2 style="font-size:22px;">Dashboard Eksekutif KolaJeda</h2>
        <p style="font-size:13.5px;color:var(--kj-text-muted);">Ringkasan lintas divisi: Software & SaaS, Digital Marketing AI, serta B2B & Dropship.</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-secondary btn-sm" onclick="KJ.setOpsTab('ai-trends')">Buka AI Trend Radar</button>
        <button class="btn btn-primary btn-sm" onclick="KJ.setOpsTab('ai-command')">Tanya AI Strategist</button>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label"><span>Pendapatan Lunas</span><span class="badge badge-success">Keuangan</span></div>
        <div class="kpi-value">${KJ.fmtIDR(paidRev)}</div>
        <div class="kpi-sub">Termasuk MRR SaaS ${KJ.fmtIDR(totalSaasMrr)}/bln</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label"><span>Invoice Tertunda</span><span class="badge badge-warning">Piutang</span></div>
        <div class="kpi-value">${KJ.fmtIDR(pendingRev)}</div>
        <div class="kpi-sub">${s.invoices.filter(i => i.status !== 'Lunas').length} tagihan menunggu pelunasan</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label"><span>Blended ROAS Iklan</span>${KJ.divBadge('marketing')}</div>
        <div class="kpi-value">${avgRoas}x</div>
        <div class="kpi-sub">Omzet ${KJ.fmtIDR(totalAdRev)} dari spend ${KJ.fmtIDR(totalAdSpend)}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label"><span>Proyek & Lead Aktif</span>${KJ.divBadge('software')}</div>
        <div class="kpi-value">${activeProjects} Proyek · ${s.leads.length} Lead</div>
        <div class="kpi-sub">${s.projects.filter(p => p.showOnWeb).length} proyek tampil di kolajeda.id</div>
      </div>
    </div>

    <div class="grid-2" style="margin-bottom:20px;">
      <div class="card card-pad">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <h3 style="font-size:16px;">Proyek Berjalan</h3>
          <button class="btn btn-ghost btn-xs" onclick="KJ.setOpsTab('projects')">Kelola Semua →</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:14px;">
          ${s.projects.slice(0, 4).map(p => `
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;gap:8px;">
                <span style="font-size:13.5px;font-weight:600;">${KJ.esc(p.name)}</span>
                <span class="mono" style="font-size:12px;color:var(--kj-primary);">${p.progress}%</span>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:${p.progress}%"></div></div>
              <div style="display:flex;justify-content:space-between;margin-top:5px;font-size:12px;color:var(--kj-text-muted);">
                <span>${KJ.esc(p.client)}</span>
                <span>${p.showOnWeb ? 'Tampil di Web Publik' : 'Internal'}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="card card-pad">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <h3 style="font-size:16px;">Radar Tren AI Teratas</h3>
          <button class="btn btn-ghost btn-xs" onclick="KJ.setOpsTab('ai-trends')">Analisis Lengkap →</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${s.aiTrends.slice(0, 4).map(t => `
            <div style="padding:11px 12px;border:1px solid var(--kj-border);border-radius:8px;display:flex;justify-content:space-between;align-items:center;gap:10px;">
              <div>
                <div style="font-size:13.5px;font-weight:600;">${KJ.esc(t.keyword)}</div>
                <div style="font-size:12px;color:var(--kj-text-muted);">${t.platforms.join(' · ')} — Est. HPP ${KJ.fmtIDR(t.estCogs)}</div>
              </div>
              <span class="badge badge-success mono">Skor ${t.velocity}</span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>

    <div class="card card-pad">
      <h3 style="font-size:16px;margin-bottom:12px;">Log Aktivitas Terbaru</h3>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${s.auditLogs.slice(0, 6).map(l => `
          <div style="display:flex;justify-content:space-between;gap:12px;font-size:13px;padding-bottom:8px;border-bottom:1px solid var(--kj-border);">
            <span><strong>${KJ.esc(l.user)}</strong> — ${KJ.esc(l.action)}</span>
            <span class="mono" style="font-size:12px;color:var(--kj-text-muted);white-space:nowrap;">${KJ.esc(l.time)}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;
};

KJ.modules['calendar'] = function () {
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
      <div>
        <h2 style="font-size:22px;">Kalender & Jadwal Operasional</h2>
        <p style="font-size:13.5px;color:var(--kj-text-muted);">Agenda sprint software, jadwal tayang kampanye iklan, dan tenggat PO B2B.</p>
      </div>
      <button class="btn btn-primary btn-sm" onclick="KJ.openAddEventModal()">+ Tambah Agenda</button>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr><th>Tanggal & Jam</th><th>Agenda</th><th>Divisi</th><th>PIC</th><th>Aksi</th></tr>
          </thead>
          <tbody>
            ${KJ.state.calendarEvents.map((ev, idx) => `
              <tr>
                <td class="mono">${KJ.esc(ev.date)} · ${KJ.esc(ev.time)}</td>
                <td><strong>${KJ.esc(ev.title)}</strong></td>
                <td>${KJ.divBadge(ev.division)}</td>
                <td>${KJ.esc(ev.owner)}</td>
                <td><button class="btn btn-ghost btn-xs" onclick="KJ.deleteItem('calendarEvents', ${idx}, 'Agenda dihapus')">Hapus</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

KJ.openAddEventModal = function () {
  KJ.openModal('Tambah Agenda Operasional', `
    <form onsubmit="KJ.saveNewEvent(event)">
      <div class="form-grid-2">
        <div class="form-group"><label class="form-label">Tanggal</label><input class="form-input" type="date" name="date" required value="2027-01-08" /></div>
        <div class="form-group"><label class="form-label">Jam</label><input class="form-input" type="time" name="time" required value="10:00" /></div>
      </div>
      <div class="form-group"><label class="form-label">Judul Agenda</label><input class="form-input" name="title" required placeholder="Contoh: Review Sprint Aplikasi Klien" /></div>
      <div class="form-grid-2">
        <div class="form-group"><label class="form-label">Divisi</label>
          <select class="form-select" name="division">
            <option value="software">Software & SaaS</option>
            <option value="marketing">Digital Marketing</option>
            <option value="b2b">B2B & Dropship</option>
          </select>
        </div>
        <div class="form-group"><label class="form-label">PIC</label><input class="form-input" name="owner" required value="${KJ.esc(KJ.session ? KJ.session.name : 'Tim KolaJeda')}" /></div>
      </div>
      <button class="btn btn-primary" type="submit" style="width:100%;">Simpan Agenda</button>
    </form>
  `);
};

KJ.saveNewEvent = function (e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  KJ.state.calendarEvents.unshift({
    id: 'EVT-' + Date.now(),
    date: fd.get('date'),
    time: fd.get('time'),
    title: fd.get('title').trim(),
    division: fd.get('division'),
    owner: fd.get('owner').trim()
  });
  KJ.log('Menambahkan agenda baru: ' + fd.get('title'));
  KJ.closeModal();
  KJ.renderOpsPortal();
  KJ.toast('Agenda berhasil ditambahkan.');
};

KJ.modules['crm'] = function () {
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
      <div>
        <h2 style="font-size:22px;">Klien & CRM Pipeline</h2>
        <p style="font-size:13.5px;color:var(--kj-text-muted);">Semua pesan dari formulir kontak <strong>kolajeda.id</strong> otomatis masuk ke sini.</p>
      </div>
      <button class="btn btn-primary btn-sm" onclick="KJ.openAddLeadModal()">+ Tambah Lead Manual</button>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr><th>ID & Tanggal</th><th>Klien / Brand</th><th>Divisi</th><th>Estimasi Budget</th><th>Status</th><th>Aksi</th></tr>
          </thead>
          <tbody>
            ${KJ.state.leads.map((l, idx) => `
              <tr>
                <td><div class="mono" style="font-weight:600;">${KJ.esc(l.id)}</div><div style="font-size:11.5px;color:var(--kj-text-muted);">${KJ.esc(l.createdAt)} · ${KJ.esc(l.source)}</div></td>
                <td>
                  <strong>${KJ.esc(l.company)}</strong> (${KJ.esc(l.name)})
                  <div style="font-size:12px;color:var(--kj-text-muted);max-width:290px;">${KJ.esc(l.notes)}</div>
                </td>
                <td>${KJ.divBadge(l.division)}</td>
                <td class="mono">${KJ.fmtIDR(l.budget)}</td>
                <td>
                  <select class="form-select" style="padding:5px 8px;font-size:12px;width:auto;" onchange="KJ.updateLeadStatus(${idx}, this.value)">
                    ${['Baru','Diskusi','Proposal Dikirim','Konversi Proyek','Ditutup'].map(st => `<option ${l.status===st?'selected':''}>${st}</option>`).join('')}
                  </select>
                </td>
                <td>
                  <button class="btn btn-secondary btn-xs" onclick="KJ.convertLeadToProject(${idx})">Konversi ke Proyek</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

KJ.updateLeadStatus = function (idx, val) {
  KJ.state.leads[idx].status = val;
  KJ.log(`Status lead ${KJ.state.leads[idx].company} diubah menjadi ${val}`);
  KJ.toast('Status lead diperbarui.');
};

KJ.convertLeadToProject = function (idx) {
  const l = KJ.state.leads[idx];
  const newPrj = {
    id: 'PRJ-0' + (KJ.state.projects.length + 1),
    name: `${l.company} — ${KJ.DIVISIONS[l.division].short} Initiative`,
    client: l.company,
    division: l.division,
    status: 'Berjalan',
    progress: 10,
    showOnWeb: false,
    summary: l.notes || 'Proyek hasil konversi CRM KolaJeda.'
  };
  KJ.state.projects.unshift(newPrj);
  l.status = 'Konversi Proyek';
  KJ.log(`Lead ${l.company} dikonversi menjadi proyek aktif ${newPrj.id}`);
  KJ.renderOpsPortal();
  KJ.toast(`Lead ${l.company} berhasil menjadi proyek aktif (${newPrj.id})!`);
};

KJ.openAddLeadModal = function () {
  KJ.openModal('Tambah Lead Baru', `
    <form onsubmit="KJ.saveManualLead(event)">
      <div class="form-grid-2">
        <div class="form-group"><label class="form-label">Nama Kontak</label><input class="form-input" name="name" required /></div>
        <div class="form-group"><label class="form-label">Nama Brand / PT</label><input class="form-input" name="company" required /></div>
      </div>
      <div class="form-grid-2">
        <div class="form-group"><label class="form-label">Email</label><input class="form-input" type="email" name="email" required /></div>
        <div class="form-group"><label class="form-label">Divisi</label>
          <select class="form-select" name="division">
            <option value="software">Software & SaaS</option>
            <option value="marketing">Digital Marketing</option>
            <option value="b2b">B2B & Dropship</option>
          </select>
        </div>
      </div>
      <div class="form-group"><label class="form-label">Estimasi Budget (IDR)</label><input class="form-input" type="number" name="budget" value="20000000" /></div>
      <div class="form-group"><label class="form-label">Catatan Kebutuhan</label><textarea class="form-textarea" name="notes" required></textarea></div>
      <button class="btn btn-primary" type="submit" style="width:100%;">Simpan Lead</button>
    </form>
  `);
};

KJ.saveManualLead = function (e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  KJ.state.leads.unshift({
    id: 'LD-' + (Math.floor(Math.random() * 700) + 300),
    name: fd.get('name').trim(),
    company: fd.get('company').trim(),
    email: fd.get('email').trim(),
    division: fd.get('division'),
    source: 'Input Manual',
    budget: Number(fd.get('budget')) || 0,
    status: 'Baru',
    notes: fd.get('notes').trim(),
    createdAt: new Date().toISOString().slice(0, 10)
  });
  KJ.log('Menambahkan lead manual: ' + fd.get('company'));
  KJ.closeModal();
  KJ.renderOpsPortal();
  KJ.toast('Lead baru ditambahkan ke CRM.');
};

KJ.modules['proposals'] = function () {
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
      <div>
        <h2 style="font-size:22px;">Proposal & Penawaran</h2>
        <p style="font-size:13.5px;color:var(--kj-text-muted);">Penawaran resmi untuk pengembangan software, retainer digital marketing, dan kontrak suplai B2B.</p>
      </div>
      <button class="btn btn-primary btn-sm" onclick="KJ.openAddProposalModal()">+ Buat Proposal</button>
    </div>
    <div class="card">
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>No. Proposal</th><th>Klien & Judul</th><th>Divisi</th><th>Nilai</th><th>Berlaku s/d</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody>
            ${KJ.state.proposals.map((p, idx) => `
              <tr>
                <td class="mono" style="font-weight:600;">${KJ.esc(p.id)}</td>
                <td><strong>${KJ.esc(p.client)}</strong><div style="font-size:12px;color:var(--kj-text-muted);">${KJ.esc(p.title)}</div></td>
                <td>${KJ.divBadge(p.division)}</td>
                <td class="mono">${KJ.fmtIDR(p.amount)}</td>
                <td class="mono">${KJ.esc(p.validUntil)}</td>
                <td>${KJ.statusBadge(p.status)}</td>
                <td>
                  ${p.status !== 'Disetujui' ? `<button class="btn btn-secondary btn-xs" onclick="KJ.approveProposal(${idx})">Tandai Disetujui</button>` : '<span style="font-size:12px;color:var(--kj-success);">Final</span>'}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

KJ.approveProposal = function (idx) {
  KJ.state.proposals[idx].status = 'Disetujui';
  KJ.log(`Proposal ${KJ.state.proposals[idx].id} ditandai Disetujui.`);
  KJ.renderOpsPortal();
  KJ.toast('Proposal disetujui.');
};

KJ.openAddProposalModal = function () {
  KJ.openModal('Buat Proposal Penawaran', `
    <form onsubmit="KJ.saveProposal(event)">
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
      <div class="form-group"><label class="form-label">Judul Penawaran</label><input class="form-input" name="title" required placeholder="Contoh: Paket MVP SaaS + Setup TikTok & Shopee Ads" /></div>
      <div class="form-grid-2">
        <div class="form-group"><label class="form-label">Nilai Penawaran (IDR)</label><input class="form-input" type="number" name="amount" required value="35000000" /></div>
        <div class="form-group"><label class="form-label">Berlaku Sampai</label><input class="form-input" type="date" name="validUntil" required value="2027-01-31" /></div>
      </div>
      <button class="btn btn-primary" type="submit" style="width:100%;">Simpan Proposal</button>
    </form>
  `);
};

KJ.saveProposal = function (e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  KJ.state.proposals.unshift({
    id: 'PRP-26' + (Math.floor(Math.random() * 80) + 10),
    client: fd.get('client').trim(),
    title: fd.get('title').trim(),
    division: fd.get('division'),
    amount: Number(fd.get('amount')) || 0,
    status: 'Terkirim',
    validUntil: fd.get('validUntil')
  });
  KJ.log('Membuat proposal baru untuk ' + fd.get('client'));
  KJ.closeModal();
  KJ.renderOpsPortal();
  KJ.toast('Proposal berhasil dibuat.');
};

KJ.modules['projects'] = function () {
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
      <div>
        <h2 style="font-size:22px;">Manajemen Proyek & Sinkronisasi Portofolio</h2>
        <p style="font-size:13.5px;color:var(--kj-text-muted);">Aktifkan tombol <strong>Tampil di Web</strong> untuk langsung memublikasikan proyek ke halaman <strong>kolajeda.id</strong>.</p>
      </div>
      <button class="btn btn-primary btn-sm" onclick="KJ.openAddProjectModal()">+ Proyek Baru</button>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>ID</th><th>Nama Proyek & Klien</th><th>Divisi</th><th>Progres</th><th>Status</th><th>Portofolio kolajeda.id</th></tr></thead>
          <tbody>
            ${KJ.state.projects.map((p, idx) => `
              <tr>
                <td class="mono" style="font-weight:600;">${KJ.esc(p.id)}</td>
                <td>
                  <strong>${KJ.esc(p.name)}</strong>
                  <div style="font-size:12px;color:var(--kj-text-muted);">${KJ.esc(p.client)} — ${KJ.esc(p.summary)}</div>
                </td>
                <td>${KJ.divBadge(p.division)}</td>
                <td style="min-width:130px;">
                  <div style="display:flex;align-items:center;gap:8px;">
                    <input type="range" min="0" max="100" value="${p.progress}" style="width:82px;accent-color:var(--kj-primary);" onchange="KJ.updateProjectProgress(${idx}, this.value)" />
                    <span class="mono" style="font-size:12px;">${p.progress}%</span>
                  </div>
                </td>
                <td>${KJ.statusBadge(p.status)}</td>
                <td>
                  <button class="btn ${p.showOnWeb ? 'btn-primary' : 'btn-secondary'} btn-xs" onclick="KJ.toggleProjectWeb(${idx})">
                    ${p.showOnWeb ? 'Tampil di Web' : 'Internal Saja'}
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

KJ.toggleProjectWeb = function (idx) {
  const p = KJ.state.projects[idx];
  p.showOnWeb = !p.showOnWeb;
  KJ.log(`Visibilitas web proyek ${p.id} diubah ke ${p.showOnWeb ? 'Tampil di kolajeda.id' : 'Internal'}`);
  KJ.renderOpsPortal();
  KJ.toast(p.showOnWeb ? `${p.name} kini tampil di kolajeda.id.` : `${p.name} disembunyikan dari web publik.`);
};

KJ.updateProjectProgress = function (idx, val) {
  const p = KJ.state.projects[idx];
  p.progress = Number(val);
  p.status = p.progress >= 100 ? 'Selesai' : 'Berjalan';
  KJ.saveState();
  KJ.renderOpsPortal();
};

KJ.openAddProjectModal = function () {
  KJ.openModal('Tambah Proyek Baru', `
    <form onsubmit="KJ.saveNewProject(event)">
      <div class="form-group"><label class="form-label">Nama Proyek</label><input class="form-input" name="name" required /></div>
      <div class="form-grid-2">
        <div class="form-group"><label class="form-label">Klien</label><input class="form-input" name="client" required /></div>
        <div class="form-group"><label class="form-label">Divisi</label>
          <select class="form-select" name="division">
            <option value="software">Software & SaaS</option>
            <option value="marketing">Digital Marketing</option>
            <option value="b2b">B2B & Dropship</option>
          </select>
        </div>
      </div>
      <div class="form-group"><label class="form-label">Ringkasan Masalah & Solusi (Untuk Portofolio)</label><textarea class="form-textarea" name="summary" required></textarea></div>
      <label style="display:flex;align-items:center;gap:8px;font-size:13.5px;margin-bottom:16px;">
        <input type="checkbox" name="showOnWeb" checked /> Langsung tampilkan di halaman publik kolajeda.id
      </label>
      <button class="btn btn-primary" type="submit" style="width:100%;">Simpan Proyek</button>
    </form>
  `);
};

KJ.saveNewProject = function (e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  KJ.state.projects.unshift({
    id: 'PRJ-0' + (KJ.state.projects.length + 1),
    name: fd.get('name').trim(),
    client: fd.get('client').trim(),
    division: fd.get('division'),
    status: 'Berjalan',
    progress: 15,
    showOnWeb: fd.get('showOnWeb') === 'on',
    summary: fd.get('summary').trim()
  });
  KJ.log('Menambahkan proyek baru: ' + fd.get('name'));
  KJ.closeModal();
  KJ.renderOpsPortal();
  KJ.toast('Proyek baru berhasil ditambahkan.');
};

KJ.modules['kanban'] = function () {
  const cols = ['Backlog', 'Dikerjakan', 'Review', 'Selesai'];
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
      <div>
        <h2 style="font-size:22px;">Papan Kanban Tim</h2>
        <p style="font-size:13.5px;color:var(--kj-text-muted);">Alur tugas harian lintas divisi Software, Marketing, dan B2B.</p>
      </div>
      <button class="btn btn-primary btn-sm" onclick="KJ.openAddTaskModal()">+ Tugas Baru</button>
    </div>

    <div class="kanban-board">
      ${cols.map((col, cIdx) => {
        const items = KJ.state.kanban.filter(t => t.col === col);
        return `
          <div class="kanban-col">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
              <strong style="font-size:13.5px;">${col}</strong>
              <span class="badge badge-neutral">${items.length}</span>
            </div>
            ${items.map(t => {
              const realIdx = KJ.state.kanban.findIndex(x => x.id === t.id);
              return `
                <div class="kanban-card">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:7px;">
                    ${KJ.divBadge(t.division)}
                    <span class="mono" style="font-size:11px;color:var(--kj-text-muted);">${KJ.esc(t.project)}</span>
                  </div>
                  <div style="font-size:13.5px;font-weight:600;margin-bottom:8px;">${KJ.esc(t.title)}</div>
                  <div style="font-size:12px;color:var(--kj-text-muted);margin-bottom:10px;">PIC: ${KJ.esc(t.assignee)} · Prioritas ${KJ.esc(t.priority)}</div>
                  <div style="display:flex;gap:6px;justify-content:space-between;">
                    ${cIdx > 0 ? `<button class="btn btn-ghost btn-xs" onclick="KJ.moveKanban(${realIdx}, '${cols[cIdx-1]}')">← Mundur</button>` : '<span></span>'}
                    ${cIdx < cols.length - 1 ? `<button class="btn btn-secondary btn-xs" onclick="KJ.moveKanban(${realIdx}, '${cols[cIdx+1]}')">Lanjut →</button>` : '<span class="badge badge-success">Done</span>'}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `;
      }).join('')}
    </div>
  `;
};

KJ.moveKanban = function (idx, nextCol) {
  KJ.state.kanban[idx].col = nextCol;
  KJ.log(`Tugas "${KJ.state.kanban[idx].title}" dipindah ke ${nextCol}`);
  KJ.renderOpsPortal();
};

KJ.openAddTaskModal = function () {
  KJ.openModal('Tambah Tugas Kanban', `
    <form onsubmit="KJ.saveNewTask(event)">
      <div class="form-group"><label class="form-label">Judul Tugas</label><input class="form-input" name="title" required /></div>
      <div class="form-grid-2">
        <div class="form-group"><label class="form-label">Kode Proyek</label><input class="form-input" name="project" value="PRJ-01" /></div>
        <div class="form-group"><label class="form-label">Divisi</label>
          <select class="form-select" name="division">
            <option value="software">Software & SaaS</option>
            <option value="marketing">Digital Marketing</option>
            <option value="b2b">B2B & Dropship</option>
          </select>
        </div>
      </div>
      <div class="form-grid-2">
        <div class="form-group"><label class="form-label">PIC</label><input class="form-input" name="assignee" required value="${KJ.esc(KJ.session ? KJ.session.name : 'Tim KolaJeda')}" /></div>
        <div class="form-group"><label class="form-label">Prioritas</label>
          <select class="form-select" name="priority"><option>Tinggi</option><option selected>Sedang</option><option>Rendah</option></select>
        </div>
      </div>
      <button class="btn btn-primary" type="submit" style="width:100%;">Tambahkan ke Backlog</button>
    </form>
  `);
};

KJ.saveNewTask = function (e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  KJ.state.kanban.unshift({
    id: 'TSK-' + Date.now(),
    title: fd.get('title').trim(),
    project: fd.get('project').trim(),
    division: fd.get('division'),
    assignee: fd.get('assignee').trim(),
    priority: fd.get('priority'),
    col: 'Backlog'
  });
  KJ.log('Menambahkan tugas Kanban: ' + fd.get('title'));
  KJ.closeModal();
  KJ.renderOpsPortal();
  KJ.toast('Tugas masuk ke Backlog.');
};

KJ.modules['saas'] = function () {
  const totalMrr = KJ.state.saasProducts.reduce((a, b) => a + b.mrr, 0);
  const totalUsers = KJ.state.saasProducts.reduce((a, b) => a + b.users, 0);
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
      <div>
        <h2 style="font-size:22px;">Produk SaaS Internal KolaJeda</h2>
        <p style="font-size:13.5px;color:var(--kj-text-muted);">Pemantauan produk digital berlangganan — Total MRR <strong>${KJ.fmtIDR(totalMrr)}</strong> (${totalUsers} pengguna aktif).</p>
      </div>
      <button class="btn btn-primary btn-sm" onclick="KJ.openAddSaasModal()">+ Daftarkan Produk SaaS</button>
    </div>
    <div class="grid-3">
      ${KJ.state.saasProducts.map(s => `
        <div class="card card-pad">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span class="mono" style="font-size:12px;color:var(--kj-text-muted);">${KJ.esc(s.version)}</span>
            ${KJ.statusBadge(s.status)}
          </div>
          <h3 style="font-size:18px;margin-bottom:12px;">${KJ.esc(s.name)}</h3>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;padding-top:12px;border-top:1px solid var(--kj-border);font-size:13px;">
            <div><div style="color:var(--kj-text-muted);font-size:11.5px;">MRR</div><strong class="mono">${KJ.fmtIDR(s.mrr)}</strong></div>
            <div><div style="color:var(--kj-text-muted);font-size:11.5px;">Pengguna Aktif</div><strong class="mono">${s.users}</strong></div>
            <div><div style="color:var(--kj-text-muted);font-size:11.5px;">Uptime 30 Hari</div><strong class="mono" style="color:var(--kj-success);">${KJ.esc(s.uptime)}</strong></div>
            <div><div style="color:var(--kj-text-muted);font-size:11.5px;">ID</div><strong class="mono">${KJ.esc(s.id)}</strong></div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
};

KJ.openAddSaasModal = function () {
  KJ.openModal('Tambah Produk SaaS', `
    <form onsubmit="KJ.saveSaas(event)">
      <div class="form-group"><label class="form-label">Nama Produk SaaS</label><input class="form-input" name="name" required /></div>
      <div class="form-grid-2">
        <div class="form-group"><label class="form-label">Versi Rilis</label><input class="form-input" name="version" value="v1.0.0" required /></div>
        <div class="form-group"><label class="form-label">Status</label><select class="form-select" name="status"><option>Live</option><option>Beta</option></select></div>
      </div>
      <div class="form-grid-2">
        <div class="form-group"><label class="form-label">Pengguna Aktif</label><input class="form-input" type="number" name="users" value="25" /></div>
        <div class="form-group"><label class="form-label">MRR (IDR)</label><input class="form-input" type="number" name="mrr" value="5000000" /></div>
      </div>
      <button class="btn btn-primary" type="submit" style="width:100%;">Simpan Produk SaaS</button>
    </form>
  `);
};

KJ.saveSaas = function (e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  KJ.state.saasProducts.push({
    id: 'SAAS-' + (KJ.state.saasProducts.length + 1),
    name: fd.get('name').trim(),
    version: fd.get('version').trim(),
    users: Number(fd.get('users')) || 0,
    mrr: Number(fd.get('mrr')) || 0,
    uptime: '99.95%',
    status: fd.get('status')
  });
  KJ.log('Mendaftarkan produk SaaS baru: ' + fd.get('name'));
  KJ.closeModal();
  KJ.renderOpsPortal();
  KJ.toast('Produk SaaS ditambahkan.');
};

KJ.modules['support'] = function () {
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
      <div>
        <h2 style="font-size:22px;">Tiket Support & Kendala Klien</h2>
        <p style="font-size:13.5px;color:var(--kj-text-muted);">Penanganan kendala teknis dengan bahasa tenang, jujur, dan langsung ke solusi.</p>
      </div>
      <button class="btn btn-primary btn-sm" onclick="KJ.openAddTicketModal()">+ Buat Tiket</button>
    </div>
    <div class="card">
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>ID</th><th>Klien & Kendala</th><th>Divisi</th><th>Prioritas</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody>
            ${KJ.state.tickets.map((t, idx) => `
              <tr>
                <td class="mono">${KJ.esc(t.id)}</td>
                <td><strong>${KJ.esc(t.client)}</strong><div style="font-size:12.5px;color:var(--kj-text-muted);">${KJ.esc(t.subject)}</div></td>
                <td>${KJ.divBadge(t.division)}</td>
                <td>${KJ.statusBadge(t.priority)}</td>
                <td>${KJ.statusBadge(t.status)}</td>
                <td>
                  ${t.status !== 'Selesai' ? `<button class="btn btn-secondary btn-xs" onclick="KJ.resolveTicket(${idx})">Tandai Selesai</button>` : '<span style="font-size:12px;color:var(--kj-success);">Tertangani</span>'}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
};

KJ.resolveTicket = function (idx) {
  KJ.state.tickets[idx].status = 'Selesai';
  KJ.log(`Tiket ${KJ.state.tickets[idx].id} diselesaikan.`);
  KJ.renderOpsPortal();
  KJ.toast('Tiket support ditandai selesai.');
};

KJ.openAddTicketModal = function () {
  KJ.openModal('Buat Tiket Support', `
    <form onsubmit="KJ.saveTicket(event)">
      <div class="form-grid-2">
        <div class="form-group"><label class="form-label">Klien</label><input class="form-input" name="client" required /></div>
        <div class="form-group"><label class="form-label">Divisi</label>
          <select class="form-select" name="division"><option value="software">Software & SaaS</option><option value="marketing">Digital Marketing</option><option value="b2b">B2B & Dropship</option></select>
        </div>
      </div>
      <div class="form-group"><label class="form-label">Deskripsi Kendala</label><textarea class="form-textarea" name="subject" required></textarea></div>
      <div class="form-group"><label class="form-label">Prioritas</label><select class="form-select" name="priority"><option>Tinggi</option><option selected>Sedang</option><option>Rendah</option></select></div>
      <button class="btn btn-primary" type="submit" style="width:100%;">Simpan Tiket</button>
    </form>
  `);
};

KJ.saveTicket = function (e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  KJ.state.tickets.unshift({
    id: 'TKT-' + (Math.floor(Math.random() * 500) + 410),
    client: fd.get('client').trim(),
    subject: fd.get('subject').trim(),
    division: fd.get('division'),
    priority: fd.get('priority'),
    status: 'Terbuka',
    updated: new Date().toISOString().slice(0, 10)
  });
  KJ.log('Tiket support baru dicatat untuk ' + fd.get('client'));
  KJ.closeModal();
  KJ.renderOpsPortal();
  KJ.toast('Tiket support berhasil dibuat.');
};
