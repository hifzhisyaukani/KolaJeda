/* ==========================================================================
   WEBSITE 2: HIDDEN OPERATIONAL PORTAL SHELL (ops.kolajeda.id)
   RBAC Login Gate + 18-Module Sidebar + Topbar Notifications
   ========================================================================== */
window.KJ = window.KJ || {};

KJ.opsTab = 'dashboard';
KJ.session = null;
KJ.sidebarOpen = false;
KJ.notifOpen = false;
KJ.sidebarEditMode = false;

KJ.isNavHidden = function (id) {
  const hidden = KJ.state && KJ.state.settings && KJ.state.settings.hiddenNavItems;
  return Array.isArray(hidden) && hidden.includes(id);
};

KJ.toggleNavVisibility = function (id) {
  const settings = KJ.state.settings;
  if (!Array.isArray(settings.hiddenNavItems)) settings.hiddenNavItems = [];
  if (settings.hiddenNavItems.includes(id)) {
    settings.hiddenNavItems = settings.hiddenNavItems.filter(x => x !== id);
  } else {
    settings.hiddenNavItems.push(id);
    if (KJ.opsTab === id) {
      const allowed = KJ.ROLE_PERMISSIONS[KJ.session.role] || ['dashboard'];
      const first = KJ.NAV_GROUPS.flatMap(g => g.items).find(it => allowed.includes(it.id) && !settings.hiddenNavItems.includes(it.id));
      KJ.opsTab = first ? first.id : 'dashboard';
    }
  }
  KJ.saveState();
  KJ.renderOpsPortal();
};

KJ.toggleSidebarEditMode = function () {
  KJ.sidebarEditMode = !KJ.sidebarEditMode;
  KJ.renderOpsPortal();
};

KJ.resetSidebarNav = function () {
  KJ.state.settings.hiddenNavItems = (KJ.DEFAULT_STATE.settings.hiddenNavItems || []).slice();
  KJ.saveState();
  KJ.renderOpsPortal();
};

KJ.NAV_GROUPS = [
  {
    label: 'Ringkasan',
    items: [
      { id: 'dashboard', label: 'Dashboard Eksekutif', icon: '◈' },
      { id: 'calendar',  label: 'Kalender & Jadwal',   icon: '◷' }
    ]
  },
  {
    label: 'AI & Commerce Hub',
    items: [
      { id: 'ai-command', label: 'AI Command Center',  icon: '✦' },
      { id: 'ai-trends',  label: 'AI Trend Radar',     icon: '↗', count: () => KJ.state.aiTrends.length },
      { id: 'ads-ops',    label: 'Digital Mkt & Ads',  icon: '◎' },
      { id: 'b2b-hub',    label: 'Dropship Hub',      icon: '⬡', count: () => KJ.state.b2bOrders.filter(o => !o.invoiced).length }
    ]
  },
  {
    label: 'Klien & Delivery',
    items: [
      { id: 'crm',       label: 'Klien & CRM',         icon: '◐', count: () => KJ.state.leads.filter(l => l.status === 'Baru').length },
      { id: 'proposals', label: 'Proposal Penawaran',  icon: '▤' },
      { id: 'projects',  label: 'Manajemen Proyek',    icon: '◫' },
      { id: 'kanban',    label: 'Papan Kanban',        icon: '▦' },
      { id: 'saas',      label: 'Produk SaaS',         icon: '⬢' },
      { id: 'support',   label: 'Tiket Support',       icon: '⚑', count: () => KJ.state.tickets.filter(t => t.status !== 'Selesai').length }
    ]
  },
  {
    label: 'Keuangan',
    items: [
      { id: 'invoices', label: 'Invoice & Penagihan',  icon: '¤', count: () => KJ.state.invoices.filter(i => i.status !== 'Lunas').length },
      { id: 'cashflow', label: 'Arus Kas',             icon: '⇅' }
    ]
  },
  {
    label: 'Konten & Tata Kelola',
    items: [
      { id: 'cms',        label: 'Live CMS kolajeda.id', icon: '✎' },
      { id: 'social',     label: 'Planner @kolajeda_id', icon: '◉' },
      { id: 'team',       label: 'Tim & Hak Akses',      icon: '⛨' },
      { id: 'governance', label: 'SOP & Pengaturan',     icon: '⚙' }
    ]
  }
];

KJ.renderOpsPortal = function () {
  const root = document.getElementById('ops-app');
  if (!KJ.session) {
    KJ.renderOpsLogin(root);
    return;
  }

  const allowed = KJ.ROLE_PERMISSIONS[KJ.session.role] || ['dashboard'];
  const hiddenNav = Array.isArray(KJ.state.settings.hiddenNavItems) ? KJ.state.settings.hiddenNavItems : [];
  const isVisibleNav = (id) => allowed.includes(id) && (KJ.sidebarEditMode || !hiddenNav.includes(id));
  const firstVisible = KJ.NAV_GROUPS.flatMap(g => g.items).find(it => allowed.includes(it.id) && !hiddenNav.includes(it.id));
  if (!allowed.includes(KJ.opsTab) || (!KJ.sidebarEditMode && hiddenNav.includes(KJ.opsTab))) {
    KJ.opsTab = (firstVisible && firstVisible.id) || allowed[0] || 'dashboard';
  }

  const unreadCount = KJ.state.notifications.filter(n => n.unread).length;
  const moduleFn = KJ.modules[KJ.opsTab] || KJ.modules['dashboard'];

  root.innerHTML = `
    <div class="ops-shell">
      <aside class="ops-sidebar ${KJ.sidebarOpen ? 'open' : ''}">
        <div class="ops-sidebar-header">
          <div style="display:flex;align-items:center;gap:9px;">
            <img src="assets/icon-kj.png" alt="KJ" style="height:28px;width:auto;" />
            <div>
              <div style="font-family:var(--font-heading);font-weight:700;font-size:14px;line-height:1.1;">KolaJeda Ops</div>
              <div class="mono" style="font-size:10.5px;color:var(--kj-primary);">ops.kolajeda.id</div>
            </div>
          </div>
          <button class="btn btn-ghost btn-xs mobile-menu-btn" onclick="KJ.toggleSidebar()">✕</button>
        </div>

        <nav class="ops-sidebar-nav">
          ${KJ.sidebarEditMode ? `<div style="margin:4px 0 10px;padding:10px 10px;border:1px dashed var(--kj-border);border-radius:10px;background:#FAFBF9;font-size:11.5px;color:var(--kj-text-muted);line-height:1.5;">Mode atur menu aktif. Sembunyikan fitur yang tidak dipakai, bisa dimunculkan lagi kapan saja. <button class="btn btn-ghost btn-xs" style="padding:0 4px;margin-left:4px;" onclick="KJ.resetSidebarNav()">Reset default</button></div>` : ''}
          ${KJ.NAV_GROUPS.map(g => {
            const visibleItems = g.items.filter(it => isVisibleNav(it.id));
            if (!visibleItems.length) return '';
            return `
              <div class="nav-group-label">${g.label}</div>
              ${visibleItems.map(it => {
                const cnt = typeof it.count === 'function' ? it.count() : 0;
                const hidden = hiddenNav.includes(it.id);
                return `
                  <div style="display:flex;align-items:center;gap:4px;margin-bottom:2px;">
                    <button class="nav-item ${KJ.opsTab === it.id ? 'active' : ''}" style="flex:1;margin-bottom:0;${hidden ? 'opacity:.55;' : ''}" onclick="KJ.setOpsTab('${it.id}')">
                      <span class="nav-item-left">
                        <span style="width:16px;text-align:center;font-size:13px;">${it.icon}</span>
                        <span>${it.label}</span>
                      </span>
                      ${cnt > 0 ? `<span class="nav-count">${cnt}</span>` : ''}
                    </button>
                    ${KJ.sidebarEditMode ? `<button class="btn btn-ghost btn-xs" title="${hidden ? 'Tampilkan' : 'Sembunyikan'}" onclick="KJ.toggleNavVisibility('${it.id}')" style="padding:4px 6px;min-width:28px;">${hidden ? '☐' : '☑'}</button>` : ''}
                  </div>
                `;
              }).join('')}
            `;
          }).join('')}
        </nav>

        <div class="ops-sidebar-footer">
          <div style="font-size:13px;font-weight:600;">${KJ.esc(KJ.session.name)}</div>
          <div style="font-size:11.5px;color:var(--kj-text-muted);margin-bottom:10px;">${KJ.esc(KJ.session.role)}</div>
          <div style="display:flex;gap:6px;margin-bottom:6px;">
            <button class="btn btn-secondary btn-xs" style="flex:1;" onclick="KJ.toggleSidebarEditMode()">${KJ.sidebarEditMode ? 'Selesai Atur' : 'Atur Menu'}</button>
            <button class="btn btn-ghost btn-xs" onclick="KJ.logoutOps()">Keluar</button>
          </div>
          <button class="btn btn-secondary btn-xs" style="width:100%;" onclick="KJ.closeOpsPortal()">Web Publik</button>
        </div>
      </aside>

      <div class="ops-main-wrap">
        <header class="ops-topbar">
          <div style="display:flex;align-items:center;gap:10px;">
            <button class="btn btn-secondary btn-sm mobile-menu-btn" onclick="KJ.toggleSidebar()">☰ Menu</button>
            <span class="badge badge-success">Portal Internal Terproteksi</span>
            <span class="mono" style="font-size:12px;color:var(--kj-text-muted);display:none;" id="ops-domain-tag">ops.kolajeda.id</span>
          </div>

          <div style="display:flex;align-items:center;gap:10px;position:relative;">
            <button class="btn btn-secondary btn-sm" onclick="KJ.toggleNotifPopover()">
              🔔 Notifikasi ${unreadCount > 0 ? `<span class="badge badge-error" style="padding:1px 6px;">${unreadCount}</span>` : ''}
            </button>
            <button class="btn btn-primary btn-sm" onclick="KJ.closeOpsPortal()">Pratinjau kolajeda.id ↗</button>

            ${KJ.notifOpen ? `
              <div class="card" style="position:absolute;top:46px;right:0;width:330px;padding:14px;z-index:60;box-shadow:var(--shadow-modal);">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                  <strong style="font-size:13.5px;">Notifikasi Operasional</strong>
                  <button class="btn btn-ghost btn-xs" onclick="KJ.markAllNotifRead()">Tandai Dibaca</button>
                </div>
                <div style="display:flex;flex-direction:column;gap:8px;max-height:240px;overflow-y:auto;">
                  ${KJ.state.notifications.map(n => `
                    <div style="font-size:12.5px;padding:8px;border-radius:8px;background:${n.unread ? 'var(--kj-primary-soft)' : '#FAFBF9'};">
                      <div>${KJ.esc(n.text)}</div>
                      <div style="font-size:11px;color:var(--kj-text-muted);margin-top:3px;">${KJ.esc(n.time)}</div>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          </div>
        </header>

        <main class="ops-content">
          ${moduleFn()}
        </main>
      </div>
    </div>
  `;

  if (KJ.opsTab === 'b2b-hub' && typeof KJ.updateMarginCalc === 'function') {
    KJ.updateMarginCalc();
  }
  if (KJ.opsTab === 'ai-command') {
    const box = document.getElementById('ai-chat-messages');
    if (box) box.scrollTop = box.scrollHeight;
  }
};

KJ.renderOpsLogin = function (root) {
  if (KJ.needsPasswordSetup) {
    root.innerHTML = `
      <div class="ops-auth-screen">
        <div class="ops-auth-card">
          <h2 style="font-size:21px;margin-bottom:8px;">Buat kata sandi akun</h2>
          <p style="font-size:13px;color:var(--kj-text-muted);margin-bottom:18px;">Undangan untuk ${KJ.esc(KJ.pendingAuthUser && KJ.pendingAuthUser.email)} berhasil diverifikasi. Buat kata sandi baru untuk melanjutkan.</p>
          <form onsubmit="KJ.handlePasswordSetup(event)">
            <div class="form-group">
              <label class="form-label">Kata sandi baru (minimal 12 karakter)</label>
              <input class="form-input" type="password" name="password" minlength="12" maxlength="128" autocomplete="new-password" required />
            </div>
            <div class="form-group">
              <label class="form-label">Ulangi kata sandi</label>
              <input class="form-input" type="password" name="confirmPassword" minlength="12" maxlength="128" autocomplete="new-password" required />
            </div>
            <div id="password-setup-error" style="color:var(--kj-error);font-size:12.5px;margin-bottom:10px;"></div>
            <button class="btn btn-primary" type="submit" style="width:100%;">Simpan kata sandi</button>
          </form>
        </div>
      </div>
    `;
    return;
  }
  const showDemo = !KJ.isHosted && !KJ.remoteAuth && KJ.state.settings.showDemoCredentials;
  root.innerHTML = `
    <div class="ops-auth-screen">
      <div class="ops-auth-card">
        <div style="text-align:center;margin-bottom:22px;">
          <img src="assets/logo-kolajeda.png" alt="KolaJeda" style="height:38px;margin:0 auto 14px;display:block;" />
          <span class="badge badge-info" style="margin-bottom:8px;">Akses Terbatas · ops.kolajeda.id</span>
          <h2 style="font-size:21px;">Gerbang Operasional Internal</h2>
          <p style="font-size:13px;color:var(--kj-text-muted);margin-top:4px;">${KJ.remoteAuth ? 'Login aman menggunakan akun undangan KolaJeda.' : (KJ.isHosted ? 'Backend login belum dikonfigurasi. Hubungi administrator.' : 'Hanya untuk admin dan tim terpilih KolaJeda.')}</p>
        </div>

        <form onsubmit="KJ.handleOpsLogin(event)">
          <div class="form-group">
            <label class="form-label">Email Tim</label>
            <input id="login-email" class="form-input" type="email" name="email" required placeholder="kalajeda25@gmail.com" />
          </div>
          <div class="form-group">
            <label class="form-label">Kata Sandi</label>
            <input id="login-pass" class="form-input" type="password" name="pass" required placeholder="••••••••" />
          </div>
          <div id="login-error" style="color:var(--kj-error);font-size:12.5px;margin-bottom:10px;"></div>
          <button class="btn btn-primary" type="submit" style="width:100%;margin-bottom:10px;">Masuk ke Portal Operasional</button>
          <button class="btn btn-ghost" type="button" style="width:100%;" onclick="KJ.closeOpsPortal()">← Kembali ke Halaman Publik (kolajeda.id)</button>
        </form>

        ${showDemo ? `
          <div style="margin-top:18px;padding-top:14px;border-top:1px solid var(--kj-border);">
            <div style="font-size:11.5px;font-weight:600;color:var(--kj-text-muted);margin-bottom:8px;">Akses Cepat Peran Default (Klik untuk isi otomatis):</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
              ${KJ.state.users.filter(u => u.status === 'Aktif').slice(0, 4).map(u => `
                <button type="button" class="btn btn-secondary btn-xs" style="justify-content:flex-start;overflow:hidden;" onclick="KJ.fillDemoLogin('${KJ.esc(u.email)}','${KJ.esc(u.pass)}')">
                  ${KJ.esc(u.role)}
                </button>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    </div>
  `;
};

KJ.handlePasswordSetup = async function (e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const password = fd.get('password');
  const errorEl = document.getElementById('password-setup-error');
  if (password !== fd.get('confirmPassword')) {
    errorEl.textContent = 'Kata sandi dan konfirmasi tidak sama.';
    return;
  }
  try {
    await KJ.apiRequest('/api/password', {
      method: 'POST',
      body: JSON.stringify({ password })
    });
    KJ.needsPasswordSetup = false;
    KJ.pendingAuthUser = null;
    KJ.authTokens = null;
    sessionStorage.removeItem('kolajeda_auth_tokens');
    sessionStorage.removeItem('kolajeda_ops_session');
    KJ.renderOpsLogin(document.getElementById('ops-app'));
    KJ.toast('Kata sandi disimpan. Silakan login dengan akun undangan.');
  } catch (error) {
    errorEl.textContent = error.message;
  }
};

KJ.fillDemoLogin = function (email, pass) {
  const e = document.getElementById('login-email');
  const p = document.getElementById('login-pass');
  if (e && p) {
    e.value = email;
    p.value = pass;
  }
};

KJ.handleOpsLogin = async function (e) {
  e.preventDefault();
  if (KJ.isHosted && !KJ.remoteAuth) {
    const errEl = document.getElementById('login-error');
    if (errEl) errEl.textContent = 'Supabase belum dikonfigurasi lengkap di server.';
    return;
  }
  const fd = new FormData(e.target);
  const email = fd.get('email').trim().toLowerCase();
  const pass = fd.get('pass');
  const errEl = document.getElementById('login-error');

  if (KJ.remoteAuth) {
    try {
      const { supabaseUrl, supabaseAnonKey } = KJ.publicConfig;
      const authResponse = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: { apikey: supabaseAnonKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass })
      });
      const authResult = await authResponse.json();
      if (!authResponse.ok) throw new Error(authResult.msg || authResult.message || 'Email atau kata sandi tidak cocok.');
      KJ.authTokens = {
        access_token: authResult.access_token,
        refresh_token: authResult.refresh_token
      };
      const profile = await KJ.apiRequest('/api/session');
      KJ.session = profile.user;
      sessionStorage.setItem('kolajeda_auth_tokens', JSON.stringify(KJ.authTokens));
      sessionStorage.setItem('kolajeda_ops_session', JSON.stringify(KJ.session));
      KJ.log(`Login Supabase berhasil sebagai ${KJ.session.role}`);
      KJ.renderOpsPortal();
      KJ.toast(`Selamat datang, ${KJ.session.name} (${KJ.session.role}).`);
    } catch (error) {
      KJ.authTokens = null;
      KJ.session = null;
      sessionStorage.removeItem('kolajeda_auth_tokens');
      if (errEl) errEl.textContent = error.message;
    }
    return;
  }

  const user = KJ.state.users.find(u => u.email.toLowerCase() === email && u.pass === pass);
  if (!user) {
    if (errEl) errEl.textContent = 'Email atau kata sandi tidak cocok.';
    return;
  }
  if (user.status !== 'Aktif') {
    if (errEl) errEl.textContent = 'Akun ini sedang dinonaktifkan oleh Super Admin.';
    return;
  }

  KJ.session = { id: user.id, name: user.name, email: user.email, role: user.role };
  sessionStorage.setItem('kolajeda_ops_session', JSON.stringify(KJ.session));
  KJ.log(`Login berhasil ke portal operasional sebagai ${user.role}`);
  KJ.renderOpsPortal();
  KJ.toast(`Selamat datang kembali, ${user.name} (${user.role}).`);
};

KJ.logoutOps = async function () {
  KJ.log('Logout dari portal operasional.');
  if (KJ.remoteAuth && KJ.authTokens && KJ.publicConfig) {
    try {
      await fetch(`${KJ.publicConfig.supabaseUrl}/auth/v1/logout`, {
        method: 'POST',
        headers: {
          apikey: KJ.publicConfig.supabaseAnonKey,
          Authorization: `Bearer ${KJ.authTokens.access_token}`
        }
      });
    } catch (error) {
      console.warn('Logout Supabase gagal:', error);
    }
  }
  KJ.session = null;
  KJ.authTokens = null;
  KJ.notifOpen = false;
  sessionStorage.removeItem('kolajeda_ops_session');
  sessionStorage.removeItem('kolajeda_auth_tokens');
  KJ.renderOpsPortal();
  KJ.toast('Anda telah keluar dari sesi operasional.');
};

KJ.toggleSidebar = function () {
  KJ.sidebarOpen = !KJ.sidebarOpen;
  KJ.renderOpsPortal();
};

KJ.toggleNotifPopover = function () {
  KJ.notifOpen = !KJ.notifOpen;
  KJ.renderOpsPortal();
};

KJ.markAllNotifRead = function () {
  KJ.state.notifications.forEach(n => { n.unread = false; });
  KJ.saveState();
  KJ.notifOpen = false;
  KJ.renderOpsPortal();
};
