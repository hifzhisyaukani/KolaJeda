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
  cms: {
    showAnnouncement: true,
    announcementText: 'Slot kolaborasi Q1 2027 dibuka untuk Custom Software, Audit Digital Marketing AI, dan Kemitraan B2B.',
    maintenanceMode: false,
    heroEyebrow: 'Calm Software Studio · AI Marketing · B2B Commerce',
    heroTitle: 'Software, Digital Marketing, & Alur Bisnis yang Tenang dan Terukur.',
    heroSubtitle: 'KolaJeda merancang aplikasi web & SaaS yang ringan, sekaligus mendampingi pertumbuhan digital marketing berbasis AI serta ekosistem B2B dan dropship yang terstruktur.',
    ctaPrimary: 'Lihat Karya',
    ctaSecondary: 'Mulai Obrolan',
    contactEmail: 'halo@kolajeda.id',
    contactInstagram: '@kolajeda_id',
    contactTiktok: '@kolajeda_id',
    contactLocation: 'Jakarta & Bandung, Indonesia',
    pillars: [
      { num: '01', title: 'Tenang (Calm)', desc: 'Tanpa notifikasi memaksa atau warna menyilaukan. Setiap antarmuka dan strategi dirancang untuk menurunkan beban kognitif tim.' },
      { num: '02', title: 'Bersih (Clean)', desc: 'Ruang kosong dipakai sebagai elemen aktif. Setiap tombol di aplikasi dan setiap rupiah di iklan memiliki tujuan fungsional yang jelas.' },
      { num: '03', title: 'Terstruktur (Structured)', desc: 'Hierarki data, kode, funnel marketing, hingga suplai B2B disusun logis agar mudah diadopsi dan tahan jangka panjang.' }
    ],
    services: [
      { id: 'srv-1', division: 'software', title: 'Custom Web App & MVP SaaS', desc: 'Pengembangan aplikasi internal, dashboard operasional, hingga produk SaaS siap rilis dengan arsitektur bersih dan cepat.' },
      { id: 'srv-2', division: 'software', title: 'UI/UX & Workflow Audit', desc: 'Merapikan antarmuka software lama yang penuh feature bloat menjadi alur kerja yang intuitif bagi pengguna harian.' },
      { id: 'srv-3', division: 'marketing', title: 'AI Trend & Marketplace Ads Ops', desc: 'Riset tren lintas Shopee, Tokopedia, TikTok, dan Instagram dilengkapi manajemen iklan berbasis data ROAS & retensi.' },
      { id: 'srv-4', division: 'b2b', title: 'B2B Supply & Dropship Automation', desc: 'Pengadaan produk pemenang berbasis riset tren, kalkulasi margin bersih, katalog reseller, hingga integrasi stok otomatis.' }
    ],
    testimonials: [
      { id: 'testi-1', quote: 'Tim gudang kami langsung paham memakai dashboard stok buatan KolaJeda di hari pertama tanpa pelatihan panjang.', author: 'Raka Pratama', role: 'Head of Ops, Kopi Nalar Roastery', division: 'software' },
      { id: 'testi-2', quote: 'Riset tren TikTok & Shopee mereka memotong biaya uji coba produk kami hingga separuh, ROAS stabil di atas 5.8x.', author: 'Nadia Kusuma', role: 'Founder, Senja Home Living', division: 'marketing' },
      { id: 'testi-3', quote: 'Katalog B2B dan kalkulasi fee marketplace KolaJeda bikin kami tenang saat ekspansi reseller tanpa takut margin tergerus.', author: 'Budi Santoso', role: 'Director, Distribusi Sinar Jaya', division: 'b2b' }
    ]
  },

  users: [
    { id: 'usr-1', name: 'hifzhi', email: 'kalajeda25@gmail.com', pass: 'kolajeda2026', role: 'Super Admin', status: 'Aktif', division: 'software' }
  ],

  leads: [
    { id: 'LD-101', name: 'Hendra Wijaya', company: 'CV Karya Mandiri', email: 'hendra@karyamandiri.co.id', division: 'software', source: 'kolajeda.id', budget: 45000000, status: 'Baru', notes: 'Butuh aplikasi manajemen order produksi + laporan margin harian.', createdAt: '2026-12-30' },
    { id: 'LD-102', name: 'Rina Marlina', company: 'Loka Skincare', email: 'rina@lokaskincare.id', division: 'marketing', source: 'Instagram @kolajeda_id', budget: 18000000, status: 'Diskusi', notes: 'Ingin audit Shopee Ads & TikTok Shop affiliate untuk Q1 2027.', createdAt: '2026-12-29' },
    { id: 'LD-103', name: 'Taufik Hidayat', company: 'Grosir Nusantara', email: 'taufik@grosirnusantara.id', division: 'b2b', source: 'kolajeda.id', budget: 75000000, status: 'Proposal Dikirim', notes: 'Pengadaan paket B2B aksesoris smart home & sistem dropship reseller.', createdAt: '2026-12-27' }
  ],

  proposals: [
    { id: 'PRP-2601', client: 'CV Karya Mandiri', title: 'Sistem ERP Ringan & Portal Produksi', division: 'software', amount: 48000000, status: 'Draft', validUntil: '2027-01-15' },
    { id: 'PRP-2602', client: 'Loka Skincare', title: 'Retainer Digital Marketing & AI Trend Ops (3 Bulan)', division: 'marketing', amount: 24000000, status: 'Terkirim', validUntil: '2027-01-10' },
    { id: 'PRP-2603', client: 'Grosir Nusantara', title: 'Kontrak Suplai B2B & Portal Reseller Dropship', division: 'b2b', amount: 72500000, status: 'Disetujui', validUntil: '2027-01-20' }
  ],

  projects: [
    { id: 'PRJ-01', name: 'JedaKas — Portal Keuangan & Stok Kopi Nalar', client: 'Kopi Nalar Roastery', division: 'software', status: 'Selesai', progress: 100, showOnWeb: true, summary: 'Menyederhanakan pencatatan stok biji kopi, HPP, dan invoice grosir dari 5 spreadsheet menjadi 1 dashboard tenang.' },
    { id: 'PRJ-02', name: 'Growth Engine Shopee & TikTok Senja Living', client: 'Senja Home Living', division: 'marketing', status: 'Berjalan', progress: 78, showOnWeb: true, summary: 'Optimasi funnel live TikTok + Shopee Ads berbasis riset AI Trend; meningkatkan ROAS dari 3.1x menjadi 6.2x.' },
    { id: 'PRJ-03', name: 'Katalog B2B & Auto-Sync Reseller Sinar Jaya', client: 'Distribusi Sinar Jaya', division: 'b2b', status: 'Berjalan', progress: 65, showOnWeb: true, summary: 'Sistem katalog grosir & dropship dengan kalkulator margin otomatis serta sinkronisasi stok ke 3 marketplace.' },
    { id: 'PRJ-04', name: 'Audit Alur Kerja CRM Klinik Sehat Bersama', client: 'Klinik Sehat Bersama', division: 'software', status: 'Berjalan', progress: 45, showOnWeb: false, summary: 'Perancangan ulang layar pendaftaran pasien agar waktu antrean turun 40%.' }
  ],

  kanban: [
    { id: 'TSK-1', title: 'Finalisasi API Webhook Stok Shopee & Tokopedia', project: 'PRJ-03', division: 'b2b', assignee: 'hifzhi', priority: 'Tinggi', col: 'Dikerjakan' },
    { id: 'TSK-2', title: 'Audit Keyword CPC Shopee Ads Kategori Home Living', project: 'PRJ-02', division: 'marketing', assignee: 'hifzhi', priority: 'Tinggi', col: 'Dikerjakan' },
    { id: 'TSK-3', title: 'Desain Wireframe Halaman Laporan Harian', project: 'PRJ-04', division: 'software', assignee: 'hifzhi', priority: 'Sedang', col: 'Backlog' },
    { id: 'TSK-4', title: 'QA Export CSV Invoice PPN 11%', project: 'PRJ-01', division: 'software', assignee: 'hifzhi', priority: 'Sedang', col: 'Review' },
    { id: 'TSK-5', title: 'Rilis Skrip Konten Reels Tren Smart Desk Lamp', project: 'PRJ-02', division: 'marketing', assignee: 'hifzhi', priority: 'Rendah', col: 'Selesai' }
  ],

  saasProducts: [
    { id: 'SAAS-1', name: 'JedaNote Workspace', version: 'v2.4.1', users: 342, mrr: 18500000, uptime: '99.96%', status: 'Live' },
    { id: 'SAAS-2', name: 'KolaSync Reseller Bridge', version: 'v1.8.0', users: 128, mrr: 14200000, uptime: '99.91%', status: 'Live' },
    { id: 'SAAS-3', name: 'JedaTrend Radar ID', version: 'v0.9.3-beta', users: 64, mrr: 6400000, uptime: '99.85%', status: 'Beta' }
  ],

  tickets: [
    { id: 'TKT-401', client: 'Kopi Nalar Roastery', subject: 'Ekspor PDF invoice multi-halaman terpotong di Safari', division: 'software', priority: 'Tinggi', status: 'Diproses', updated: '2026-12-31' },
    { id: 'TKT-402', client: 'Distribusi Sinar Jaya', subject: 'Sinkronisasi varian warna SKU-209 dari supplier', division: 'b2b', priority: 'Sedang', status: 'Terbuka', updated: '2026-12-30' },
    { id: 'TKT-403', client: 'Senja Home Living', subject: 'Permintaan penambahan metrik GMV Live di laporan mingguan', division: 'marketing', priority: 'Rendah', status: 'Selesai', updated: '2026-12-28' }
  ],

  invoices: [
    { id: 'INV-2026-081', client: 'Kopi Nalar Roastery', title: 'Termin Akhir JedaKas v1.0', division: 'software', amount: 25000000, dueDate: '2026-12-20', status: 'Lunas' },
    { id: 'INV-2026-082', client: 'Senja Home Living', title: 'Retainer Digital Marketing Des 2026', division: 'marketing', amount: 12000000, dueDate: '2027-01-05', status: 'Menunggu' },
    { id: 'INV-2026-083', client: 'Distribusi Sinar Jaya', title: 'PO Batch #12 Smart Home & Integrasi Dropship', division: 'b2b', amount: 34500000, dueDate: '2027-01-08', status: 'Menunggu' },
    { id: 'INV-2026-084', client: 'Langganan SaaS (Agregat Des)', title: 'MRR JedaNote + KolaSync', division: 'software', amount: 32700000, dueDate: '2026-12-28', status: 'Lunas' }
  ],

  cashflow: [
    { id: 'CF-01', date: '2026-12-28', desc: 'Pendapatan Langganan SaaS Desember', type: 'Masuk', category: 'SaaS MRR', amount: 32700000 },
    { id: 'CF-02', date: '2026-12-20', desc: 'Pelunasan INV-2026-081 Kopi Nalar', type: 'Masuk', category: 'Proyek Software', amount: 25000000 },
    { id: 'CF-03', date: '2026-12-22', desc: 'Top-up Infrastruktur Cloud & Server', type: 'Keluar', category: 'Infrastruktur', amount: 4200000 },
    { id: 'CF-04', date: '2026-12-26', desc: 'Pembelian Sampel & Deposit Supplier B2B', type: 'Keluar', category: 'Modal B2B', amount: 9800000 },
    { id: 'CF-05', date: '2026-12-29', desc: 'Budget Testing Iklan Internal @kolajeda_id', type: 'Keluar', category: 'Marketing', amount: 2600000 }
  ],

  calendarEvents: [
    { id: 'EVT-1', date: '2027-01-02', time: '10:00', title: 'Kickoff Sprint ERP Ringan — CV Karya Mandiri', division: 'software', owner: 'hifzhi' },
    { id: 'EVT-2', date: '2027-01-03', time: '14:00', title: 'Review ROAS & Tren Produk 1.1 Shopee/TikTok', division: 'marketing', owner: 'hifzhi' },
    { id: 'EVT-3', date: '2027-01-05', time: '11:00', title: 'Negosiasi MOQ Supplier Smart Desk Organizer', division: 'b2b', owner: 'hifzhi' },
    { id: 'EVT-4', date: '2027-01-07', time: '16:00', title: 'Demo MVP KolaSync v1.9 ke Partner Reseller', division: 'software', owner: 'hifzhi' }
  ],

  aiTrends: [
    {
      id: 'TRD-01',
      keyword: 'Lampu Meja Minimalis Rechargeable Magnetic',
      category: 'Home & Workspace',
      platforms: ['TikTok', 'Shopee', 'Instagram'],
      velocity: 94,
      estDemand: '48.200+ pencarian/minggu',
      avgPrice: 129000,
      estCogs: 54000,
      competition: 'Sedang',
      hook: '"Meja kerja sempit tapi pengen kelihatan rapi? Lampu magnet ini nggak makan tempat sama sekali."',
      hashtags: '#desksetupid #mejakosminimalis #racunshopee #lampubelajar'
    },
    {
      id: 'TRD-02',
      keyword: 'Tumbler Insulated Matte Stainless 900ml',
      category: 'Lifestyle & Corporate Gift',
      platforms: ['Shopee', 'Tokopedia', 'TikTok'],
      velocity: 91,
      estDemand: '62.500+ pencarian/minggu',
      avgPrice: 165000,
      estCogs: 68000,
      competition: 'Tinggi (Kuat di B2B Custom Grafir)',
      hook: '"Es batu tahan 18 jam — dan bisa grafir logo kantor mulai 25 pcs untuk hampers tim."',
      hashtags: '#tumblerviral #souvenirkantor #b2bgift #tokopediaseller'
    },
    {
      id: 'TRD-03',
      keyword: 'Organizer Kabel Bawah Meja Tanpa Bor',
      category: 'WFH & Office',
      platforms: ['Tokopedia', 'Instagram', 'Shopee'],
      velocity: 87,
      estDemand: '29.800+ pencarian/minggu',
      avgPrice: 89000,
      estCogs: 34000,
      competition: 'Rendah-Sedang',
      hook: '"Cuma 2 menit beresin kabel kusut di bawah meja tanpa merusak kayu."',
      hashtags: '#cablemanagement #wfhindonesia #rapihkankerja'
    },
    {
      id: 'TRD-04',
      keyword: 'Skincare Barrier Mist Travel Size Refillable',
      category: 'Beauty & Personal Care',
      platforms: ['TikTok', 'Instagram', 'Shopee'],
      velocity: 89,
      estDemand: '54.100+ pencarian/minggu',
      avgPrice: 78000,
      estCogs: 26000,
      competition: 'Tinggi',
      hook: '"Kena AC kantor seharian kulit ketarik? Satu semprotan cukup tanpa geser makeup."',
      hashtags: '#skincarekantoran #tiktokshopid #barrierrepair'
    },
    {
      id: 'TRD-05',
      keyword: 'Mini Thermal Printer Resi Bluetooth Tanpa Tinta',
      category: 'UMKM & Seller Tools',
      platforms: ['Shopee', 'Tokopedia', 'TikTok'],
      velocity: 85,
      estDemand: '33.400+ pencarian/minggu',
      avgPrice: 285000,
      estCogs: 148000,
      competition: 'Sedang',
      hook: '"Cetak 100 resi Shopee & Tokopedia langsung dari HP tanpa beli tinta seumur hidup."',
      hashtags: '#tipsjualanonline #dropshipindonesia #printerresi'
    }
  ],

  adsCampaigns: [
    { id: 'ADS-01', name: 'Shopee Pencarian — Senja Desk Lamp', platform: 'Shopee Ads', client: 'Senja Home Living', spend: 4800000, revenue: 31200000, clicks: 6400, orders: 242, status: 'Aktif' },
    { id: 'ADS-02', name: 'TikTok GMV Max — Tumbler Matte 900ml', platform: 'TikTok Ads', client: 'KolaJeda Commerce', spend: 6200000, revenue: 38440000, clicks: 9800, orders: 233, status: 'Aktif' },
    { id: 'ADS-03', name: 'Tokopedia TopAds — Thermal Printer UMKM', platform: 'Tokopedia Ads', client: 'Distribusi Sinar Jaya', spend: 3100000, revenue: 14570000, clicks: 2950, orders: 51, status: 'Perlu Optimasi' },
    { id: 'ADS-04', name: 'Meta Reels Retargeting — Audit Workflow SaaS', platform: 'Instagram/Meta Ads', client: 'KolaJeda Internal', spend: 2400000, revenue: 18000000, clicks: 1820, orders: 14, status: 'Aktif' }
  ],

  b2bCatalog: [
    { id: 'SKU-101', name: 'Lampu Meja Magnet Rechargeable', supplier: 'Shenzhen-JKT Direct Hub', mode: 'Dropship & B2B', moq: 1, cogs: 54000, sellPrice: 129000, stock: 420 },
    { id: 'SKU-102', name: 'Tumbler Insulated Matte 900ml (Custom Ready)', supplier: 'PT Logam Bersih Bandung', mode: 'B2B Grosir', moq: 25, cogs: 68000, sellPrice: 165000, stock: 1200 },
    { id: 'SKU-103', name: 'Tray Kabel Bawah Meja Clamp Besi', supplier: 'Bengkel Presisi Bekasi', mode: 'Dropship & B2B', moq: 1, cogs: 34000, sellPrice: 89000, stock: 310 },
    { id: 'SKU-104', name: 'Mini Thermal Printer 58mm Bluetooth', supplier: 'IndoTech Grosir Mangga Dua', mode: 'B2B & Reseller', moq: 5, cogs: 148000, sellPrice: 285000, stock: 145 }
  ],

  b2bOrders: [
    { id: 'PO-2026-041', buyer: 'PT Ruang Nyaman Indonesia', item: 'Tumbler Insulated Matte 900ml (Grafir Logo)', qty: 200, unitPrice: 132000, status: 'Siap Tagih', invoiced: false },
    { id: 'PO-2026-042', buyer: 'Reseller Network Bandung (Batch #9)', item: 'Lampu Meja Magnet Rechargeable', qty: 85, unitPrice: 92000, status: 'Dikirim', invoiced: true },
    { id: 'PO-2026-043', buyer: 'CV Sentosa Office Supply', item: 'Tray Kabel Bawah Meja Clamp Besi', qty: 150, unitPrice: 64000, status: 'Negosiasi', invoiced: false }
  ],

  socialPosts: [
    { id: 'SOC-01', date: '2027-01-02', channel: 'Instagram Carousel (1:1)', pillar: 'Brand Intro & Filosofi', title: 'Kenapa Software Penuh Tombol Justru Memperlambat Tim?', status: 'Siap Tayang' },
    { id: 'SOC-02', date: '2027-01-04', channel: 'TikTok Video (9:16)', pillar: 'Problem & Perspective', title: 'Bedah Margin Dropship Shopee 2027 Biar Nggak Boncos Fee Admin', status: 'Produksi' },
    { id: 'SOC-03', date: '2027-01-06', channel: 'Instagram + TikTok', pillar: 'Build in Public', title: 'Intip Cara Kami Gabungkan Dashboard Software + AI Trend Radar', status: 'Ide' }
  ],

  sops: [
    { id: 'SOP-01', division: 'software', title: 'SOP Onboarding & Kickoff Proyek Software', steps: '1. Audit alur kerja lama → 2. Wireframe 1 layar utama → 3. Sprint mingguan transparan → 4. QA Brand & Aksesibilitas.' },
    { id: 'SOP-02', division: 'marketing', title: 'SOP Riset Tren AI & Launch Iklan Marketplace', steps: '1. Scan velocity Shopee/TikTok/Tokped/IG → 2. Validasi margin bersih minimal 22% → 3. Produksi 3 variasi hook → 4. Evaluasi ROAS hari ke-3.' },
    { id: 'SOP-03', division: 'b2b', title: 'SOP Validasi Supplier Dropship & PO B2B', steps: '1. Cek sampel fisik & SLA kirim <24 jam → 2. Kunci harga grosir & MOQ → 3. Terbitkan PO & DP 50% → 4. Konversi otomatis ke Invoice.' }
  ],

  aiMessages: [
    {
      role: 'assistant',
      text: 'Halo, saya KolaJeda AI Strategist. Saya membaca data live workspace Anda (Proyek Software, Tren Shopee/Tokopedia/TikTok/IG, Performa Iklan, dan Katalog B2B/Dropship).\n\nTanyakan apa saja — misalnya:\n• "Analisis produk tren paling menguntungkan minggu ini untuk dropship"\n• "Audit kampanye iklan yang perlu dioptimasi"\n• "Buatkan estimasi ruang lingkup proyek software & bundling marketing"'
    }
  ],

  notifications: [
    { id: 'NTF-1', text: 'Lead baru masuk dari kolajeda.id: CV Karya Mandiri (Software & SaaS)', time: 'Baru saja', unread: true },
    { id: 'NTF-2', text: 'AI Trend Radar mendeteksi lonjakan +94% pada Lampu Meja Magnet di TikTok & Shopee', time: '2 jam lalu', unread: true }
  ],

  auditLogs: [
    { time: '2026-12-31 13:10', user: 'Sistem', action: 'Sinkronisasi AI Trend Radar (Shopee, Tokopedia, TikTok, Instagram) selesai.' },
    { time: '2026-12-31 11:45', user: 'hifzhi', action: 'Mengaktifkan penanda divisi terpadu pada halaman publik kolajeda.id.' }
  ],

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
    const state = Object.assign(JSON.parse(JSON.stringify(KJ.DEFAULT_STATE)), parsed);
    state.settings = Object.assign({}, KJ.DEFAULT_STATE.settings, parsed.settings || {});
    if (!Array.isArray(state.settings.hiddenNavItems)) state.settings.hiddenNavItems = KJ.DEFAULT_STATE.settings.hiddenNavItems.slice();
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
