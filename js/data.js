/* ==========================================================================
   KolaJeda Data Layer & State Store (localStorage + Default Seed)
   ========================================================================== */
window.KJ = window.KJ || {};

KJ.STORAGE_KEY = 'kolajeda_ecosystem_v3';

KJ.DIVISIONS = {
  software:  { label: 'Software & SaaS',    cls: 'div-software',  short: 'Software' },
  marketing: { label: 'Digital Marketing',  cls: 'div-marketing', short: 'Marketing' },
  b2b:       { label: 'B2B & Dropship',     cls: 'div-b2b',       short: 'B2B/Dropship' },
  ai:        { label: 'AI Intelligence',    cls: 'div-ai',        short: 'AI' }
};

KJ.ROLE_PERMISSIONS = {
  'Super Admin': [
    'dashboard','calendar','ai-command','ai-trends','ads-ops','b2b-hub',
    'crm','proposals','projects','kanban','saas','support',
    'invoices','cashflow','cms','social','team','governance'
  ],
  'Operations': [
    'dashboard','calendar','ai-command','crm','proposals','projects',
    'kanban','saas','support','social','governance'
  ],
  'Marketing & AI Analyst': [
    'dashboard','calendar','ai-command','ai-trends','ads-ops','b2b-hub',
    'crm','cms','social'
  ],
  'Finance': [
    'dashboard','b2b-hub','invoices','cashflow','proposals'
  ]
};

KJ.DEFAULT_STATE = {
  stateVersion: 2,
  cms: {
    showAnnouncement: false,
    announcementText: '',
    maintenanceMode: false,
    heroEyebrow: 'Calm Software Studio ? AI Marketing ? Dropship Commerce',
    heroTitle: 'Software, Digital Marketing, & Alur Bisnis yang Tenang dan Terukur.',
    heroSubtitle: 'KolaJeda merancang aplikasi web & SaaS yang ringan, sekaligus mendampingi pertumbuhan digital marketing berbasis AI dan operasional dropship yang terstruktur.',
    ctaPrimary: 'Lihat Layanan',
    ctaSecondary: 'Mulai Obrolan',
    contactEmail: 'kalajeda25@gmail.com',
    contactWhatsapp: '6289517354572',
    contactWhatsappDisplay: '0895-1735-4572',
    contactInstagram: '@kolajeda_id',
    contactInstagramUrl: 'https://www.instagram.com/kolajeda_id?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==',
    contactTiktok: '@kolajeda_id',
    contactLocation: 'Indonesia',
    pillars: [
      { num: '01', title: 'Tenang (Calm)', desc: 'Antarmuka dan strategi dirancang untuk menurunkan beban kognitif, fokus pada yang penting.' },
      { num: '02', title: 'Bersih (Clean)', desc: 'Setiap elemen punya tujuan. Tidak ada fitur atau proses yang tidak dipakai.' },
      { num: '03', title: 'Terstruktur (Structured)', desc: 'Alur kerja, data, dan funnel disusun logis agar mudah dijalankan sendiri.' }
    ],
    services: [
      { id: 'srv-1', division: 'software', title: 'Custom Web App & MVP SaaS', desc: 'Pengembangan aplikasi internal, dashboard operasional, hingga produk SaaS sesuai kebutuhan klien.' },
      { id: 'srv-2', division: 'software', title: 'UI/UX & Workflow Audit', desc: 'Merapikan alur kerja dan antarmuka agar lebih jelas dan mudah dipakai.' },
      { id: 'srv-3', division: 'marketing', title: 'AI Trend & Ads Ops', desc: 'Riset tren produk, pembuatan kreatif, dan pengelolaan iklan berbasis data.' },
      { id: 'srv-4', division: 'commerce', title: 'Dropship Operations', desc: 'Riset produk, kerja sama supplier/toko, dan operasional dropship tanpa stok.' }
    ],
    testimonials: []
  },

  users: [],

  leads: [],
  proposals: [],
  projects: [],
  kanban: [],
  saasProducts: [],
  tickets: [],
  invoices: [],
  cashflow: [],
  calendarEvents: [],
  aiTrends: [],
  adsCampaigns: [],
  b2bCatalog: [],
  b2bOrders: [],
  socialPosts: [],
  sops: [],

  aiMessages: [
    {
      role: 'assistant',
      text: 'Halo, saya KolaJeda AI Strategist. Tanyakan apa saja terkait tren produk, strategi dropship, copy iklan, atau rencana project SaaS.'
    }
  ],

  notifications: [],
  auditLogs: [],

  settings: {
    geminiApiKey: '',
    showDemoCredentials: false,
    marketplaceFeeDefault: 8.5,
    adsBudgetRatioDefault: 12.0,
    hiddenNavItems: ['calendar', 'kanban', 'saas', 'support', 'cashflow', 'cms', 'team', 'governance'],
    showB2BBlocks: false
  }
};

KJ.loadState = function () {
  try {
    const raw = localStorage.getItem(KJ.STORAGE_KEY);
    if (!raw) return JSON.parse(JSON.stringify(KJ.DEFAULT_STATE));
    const parsed = JSON.parse(raw);
    // Reset state dummy lama ke state real kosong
    if (parsed.stateVersion !== KJ.DEFAULT_STATE.stateVersion) {
      const fresh = JSON.parse(JSON.stringify(KJ.DEFAULT_STATE));
      return fresh;
    }
    const state = Object.assign(JSON.parse(JSON.stringify(KJ.DEFAULT_STATE)), parsed);
    state.settings = Object.assign({}, KJ.DEFAULT_STATE.settings, parsed.settings || {});
    if (!Array.isArray(state.settings.hiddenNavItems)) state.settings.hiddenNavItems = KJ.DEFAULT_STATE.settings.hiddenNavItems.slice();
    state.cms = Object.assign({}, KJ.DEFAULT_STATE.cms, parsed.cms || {});
    // Paksa info kontak real (bukan dummy lama)
    state.cms.contactEmail = KJ.DEFAULT_STATE.cms.contactEmail;
    state.cms.contactWhatsapp = KJ.DEFAULT_STATE.cms.contactWhatsapp;
    state.cms.contactWhatsappDisplay = KJ.DEFAULT_STATE.cms.contactWhatsappDisplay;
    state.cms.contactInstagram = KJ.DEFAULT_STATE.cms.contactInstagram;
    state.cms.contactInstagramUrl = KJ.DEFAULT_STATE.cms.contactInstagramUrl;
    state.cms.contactTiktok = KJ.DEFAULT_STATE.cms.contactTiktok;
    const owner = Array.isArray(state.users)
      ? state.users.find(user => user.id === 'usr-1' && user.email === 'admin@kolajeda.id')
      : null;

    if (owner) {
      owner.name = 'hifzhi';
      owner.email = 'kalajeda25@gmail.com';
      owner.role = 'Super Admin';
      owner.status = 'Aktif';
      state.users = state.users.filter(user => !(
        (user.id === 'usr-2' && user.email === 'ops@kolajeda.id') ||
        (user.id === 'usr-3' && user.email === 'marketing@kolajeda.id') ||
        (user.id === 'usr-4' && user.email === 'finance@kolajeda.id')
      ));
      if (state.settings) state.settings.showDemoCredentials = false;
      const previousStaffNames = ['Arief Rahman', 'Dina Pertiwi', 'Farhan Malik', 'Sinta Wijaya'];
      if (Array.isArray(state.kanban)) {
        state.kanban.forEach(task => {
          if (previousStaffNames.includes(task.assignee)) task.assignee = 'hifzhi';
        });
      }
      if (Array.isArray(state.calendarEvents)) {
        state.calendarEvents.forEach(event => {
          if (previousStaffNames.includes(event.owner)) event.owner = 'hifzhi';
        });
      }
      if (Array.isArray(state.auditLogs)) {
        state.auditLogs.forEach(log => {
          if (previousStaffNames.includes(log.user)) log.user = 'hifzhi';
        });
      }
    }

    return state;
  } catch (e) {
    return JSON.parse(JSON.stringify(KJ.DEFAULT_STATE));
  }
};

KJ.state = KJ.loadState();

KJ.saveState = function () {
  try {
    localStorage.setItem(KJ.STORAGE_KEY, JSON.stringify(KJ.state));
  } catch (e) {
    console.warn('Gagal menyimpan ke localStorage:', e);
  }
};

KJ.log = function (action) {
  const now = new Date();
  const ts = now.toISOString().slice(0, 16).replace('T', ' ');
  const who = (KJ.session && KJ.session.name) ? KJ.session.name : 'Publik / Sistem';
  KJ.state.auditLogs.unshift({ time: ts, user: who, action });
  if (KJ.state.auditLogs.length > 80) KJ.state.auditLogs.pop();
  KJ.saveState();
};

KJ.notify = function (text) {
  KJ.state.notifications.unshift({
    id: 'NTF-' + Date.now(),
    text,
    time: 'Baru saja',
    unread: true
  });
  KJ.saveState();
};

KJ.fmtIDR = function (num) {
  const n = Number(num) || 0;
  return 'Rp ' + n.toLocaleString('id-ID');
};

KJ.esc = function (str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

KJ.divBadge = function (key) {
  const d = KJ.DIVISIONS[key] || KJ.DIVISIONS.software;
  return `<span class="div-badge ${d.cls}">${d.label}</span>`;
};

KJ.statusBadge = function (status) {
  const s = String(status || '').toLowerCase();
  if (['lunas','selesai','aktif','live','disetujui','siap tayang','dikirim'].includes(s)) {
    return `<span class="badge badge-success">${KJ.esc(status)}</span>`;
  }
  if (['menunggu','berjalan','diproses','diskusi','produksi','perlu optimasi','beta','siap tagih','terkirim','negosiasi'].includes(s)) {
    return `<span class="badge badge-warning">${KJ.esc(status)}</span>`;
  }
  if (['baru','terbuka','tinggi'].includes(s)) {
    return `<span class="badge badge-info">${KJ.esc(status)}</span>`;
  }
  if (['terlambat','gagal','nonaktif','error'].includes(s)) {
    return `<span class="badge badge-error">${KJ.esc(status)}</span>`;
  }
  return `<span class="badge badge-neutral">${KJ.esc(status)}</span>`;
};
