# KolaJeda Dual-Website Ecosystem (`kolajeda.id` & `ops.kolajeda.id`)

Paket proyek web lengkap untuk **KolaJeda** — menggabungkan **Software & SaaS Development**, **AI Digital Marketing & Trend Intelligence (Shopee, Tokopedia, TikTok, Instagram)**, serta **B2B & Dropship Commerce Operations** dalam satu arsitektur dual-website yang saling tersinkronisasi.

---

## Struktur Folder

```text
kolajeda-website-ecosystem/
├── index.html                           # Entry point utama (tanpa perlu proses build)
├── assets/
│   ├── logo-kolajeda.png                # Logo horizontal transparan (header & login)
│   ├── icon-kj.png                      # Monogram KJ transparan (favicon, sidebar, trigger footer)
│   ├── logo-kolajeda-original.png       # Aset logo asli resolusi penuh
│   └── icon-kj-original.png             # Aset ikon asli resolusi penuh
├── css/
│   └── styles.css                       # Sistem desain tenang KolaJeda (60-30-10)
├── js/
│   ├── data.js                          # Penyimpanan localStorage, RBAC & seed data lintas divisi
│   ├── public-site.js                   # Website 1: Halaman publik kolajeda.id (bersih tanpa tombol admin)
│   ├── ops-modules-core.js              # Dashboard, Kalender, CRM, Proposal, Proyek, Kanban, SaaS, Support
│   ├── ops-modules-ai-commerce.js       # AI Command Center, AI Trend Radar, Ads Ops, B2B & Dropship Hub
│   ├── ops-modules-admin.js             # Invoice, Arus Kas, Live CMS, Planner Medsos, RBAC, SOP & Pengaturan
│   ├── ops-portal.js                    # Website 2: Login Gate & Shell 18 Modul Operasional
│   └── app.js                           # Bootstrap, shortcut tersembunyi, hash routing, modal & toast
├── docs/
│   └── brand-guideline-lengkap-kolajeda.md
└── README.md
```

---

## Cara Mengakses Portal Operasional Tersembunyi (`ops.kolajeda.id`)

Halaman publik (`kolajeda.id`) **tidak menampilkan tombol login atau admin** agar tetap bersih dan tenang di mata klien. Untuk membuka gerbang login internal, gunakan salah satu dari 3 pemicu berikut:

1. **Shortcut Keyboard:** Tekan **`Ctrl + Shift + K`** (Windows/Linux) atau **`Cmd + Shift + K`** (Mac).
2. **Monogram Footer:** Klik **3 kali cepat** pada monogram **`KJ`** di sudut kiri bawah footer.
3. **URL Hash:** Buka alamat dengan akhiran **`#ops`** atau **`#admin`** (contoh: `index.html#ops` atau `https://kolajeda.id/#ops`).

---

## Akun Pemilik Awal dan Akses Tim (RBAC)

| Peran (*Role*) | Email | Cara masuk | Akses Utama |
| :--- | :--- | :--- | :--- |
| **Super Admin / Pemilik** | `kalajeda25@gmail.com` | Undangan Supabase | Akses penuh 18 modul, Live CMS, AI, Keuangan, Tim & Hak Akses |

Pemilik adalah satu-satunya akun awal. Setelah backend Supabase disiapkan, undang email pemilik dari Supabase Auth dan jalankan query bootstrap di `supabase/schema.sql`. Tambahkan akun berikutnya melalui **Tim & Hak Akses**; orang yang diundang mengatur kata sandinya lewat email undangan Supabase. Role menentukan modul yang terlihat di portal.

Mode lokal tanpa Vercel tetap memakai akun demo yang tersimpan di browser dan **bukan autentikasi produksi**.

---

## Setup Supabase + Vercel untuk Auth, AI, dan Data Marketplace

Mode live memakai Vercel Functions untuk menjaga secret tetap di server. Login internal diverifikasi memakai Supabase Auth dan role dibaca dari `public.user_profiles`. Scrape marketplace hanya dapat dimulai Super Admin, hasil scrape disimpan di `market_research_runs`, dan Gemini API key / Apify token tidak pernah dikirim ke browser.

1. Buat project di Supabase. Dari **SQL Editor**, jalankan isi [`supabase/schema.sql`](supabase/schema.sql). Setelah pembaruan feed tren, jalankan kembali file ini agar tabel snapshot baru dibuat (`CREATE TABLE IF NOT EXISTS`).
2. Dari **Authentication → Users**, undang `kalajeda25@gmail.com`; setelah user muncul, jalankan query bootstrap pemilik yang dikomentari di bagian bawah `schema.sql`.
3. Hubungkan folder project ini ke Vercel. Jika repository berisi folder pembungkus, atur **Root Directory** Vercel ke folder `kolajeda-website-ecosystem/` yang berisi `index.html`.
4. Tambahkan Environment Variables di Vercel (Production dan Preview bila diperlukan):
   - `SUPABASE_URL` — Project URL dari Supabase.
   - `SUPABASE_ANON_KEY` — publishable/anon key Supabase; aman untuk dikirim ke browser.
   - `SUPABASE_SERVICE_ROLE_KEY` — service-role secret Supabase; **server only**, jangan pernah gunakan prefix `VITE_` atau mengirimkannya ke browser.
   - `PUBLIC_APP_URL` — domain aplikasi untuk link undangan, misalnya `https://nama-project.vercel.app`.
   - `APIFY_API_TOKEN` — token akun Apify.
   - `GEMINI_API_KEY` — API key Google Gemini **baru** setelah key yang pernah dibagikan dicabut.
5. Deploy ulang setelah environment variables disimpan. Di Supabase **Authentication → URL Configuration**, set Site URL ke domain Vercel dan tambahkan URL preview yang dipakai sebagai redirect yang diizinkan.
6. Masuk dengan undangan pemilik dan buat kata sandi minimal 12 karakter saat link dibuka. Di **Tim & Hak Akses**, undang anggota dengan email, role, dan divisi yang dipilih. Mereka menerima email undangan Supabase dan membuat kata sandi masing-masing.

`api/` berisi backend endpoints; file `.env.example` hanya daftar nama environment, tanpa nilai rahasia. Untuk pengembangan lokal, gunakan Vercel CLI dengan environment variables lokal yang tidak masuk Git. Membuka `index.html` atau menjalankan `python -m http.server` tetap hanya menjalankan mode demo, bukan API Supabase/Vercel.

### Sumber data dan batas biaya scraping

Deep Market Analyzer memakai Actor Apify berikut untuk keyword Indonesia, maksimal 25 produk per marketplace:

| Marketplace | Actor | Tarif publik yang dipakai untuk estimasi cap |
| :--- | :--- | :--- |
| Shopee | [`lergassy/shopee-scraper`](https://apify.com/lergassy/shopee-scraper) | sekitar US$0.001/produk + US$0.005/run |
| Tokopedia | [`memo23/tokopedia-scraper`](https://apify.com/memo23/tokopedia-scraper) | sekitar US$0.0012/produk + US$0.005/run |
| TikTok Shop | [`lergassy/tiktok-shop-top-products-scraper`](https://apify.com/lergassy/tiktok-shop-top-products-scraper) | sekitar US$0.003/produk + US$0.025/run; analytics tambahan dimatikan |

Dengan batas 25 item, estimasi maksimum satu run adalah Shopee **US$0.030**, Tokopedia **US$0.035**, TikTok Shop **US$0.100**, atau **US$0.165 untuk ketiganya**. UI meminta persetujuan terlebih dahulu dan backend mengirim `maxTotalChargeUsd` sebagai cap untuk setiap Actor. Harga dapat berubah; estimasi ini mengikuti halaman Actor yang diperiksa pada 31 Desember 2026. Periksa halaman harga Apify sebelum pemakaian berbayar pertama.

Hasil adalah data yang bisa dibaca Actor saat run, bukan akses resmi ke data akun seller. Tokopedia dan TikTok Shop bisa punya batas akses/coverage. Revenue TikTok Shop dan estimasi revenue Shopee bukan angka akuntansi; field terjual/ratings dapat kosong atau bersifat rounded. Gemini menganalisis snapshot itu hanya setelah tombol **Analisis hasil dengan Gemini** diklik dan persetujuan penggunaan API diberikan. Google dapat membebankan biaya terpisah berdasarkan token.

### Feed tren marketplace

Tab **AI Trend & Market Intelligence** otomatis memuat snapshot feed terakhir dari Supabase; membuka tab tidak menjalankan Actor berbayar. Untuk mengambil snapshot baru, Super Admin memilih **Refresh feed**, meninjau estimasi maksimum, lalu menyetujui run. Hasil tersimpan sebagai satu snapshot bersama agar anggota tim melihat data yang sama. Tabel Supabase tambahan `market_trending_snapshots` dibuat oleh `supabase/schema.sql`.

Feed mengambil hingga 25 produk dari tiap sumber. Shopee memakai kueri pilihan `produk viral`, `terlaris`, dan `produk trending`, diurutkan berdasarkan penjualan; angka `soldRecent` adalah estimasi unit bulanan, bukan 7 hari. Tokopedia memakai feed populer/best seller tanpa keyword dan Actor tidak menetapkan jendela waktunya. TikTok Shop mengambil top products Indonesia dengan `period: last7Day`; analytics tambahan dimatikan. UI memberi label periode per baris karena angka-angka tersebut bukan periode yang setara. Maksimum biaya yang disetujui untuk satu refresh tiga sumber adalah **US$0.165**; tidak ada refresh berkala otomatis.

### Rotasi key

API key Google yang sempat ditempel di chat dan token Apify yang dibagikan kemudian harus dianggap terekspos. Cabut keduanya di Google AI Studio/Google Cloud dan Apify, lalu buat pengganti. Jangan taruh key/token di chat, source code, `localStorage`, atau file yang di-commit. Masukkan penggantinya hanya sebagai `GEMINI_API_KEY` dan `APIFY_API_TOKEN` di environment Vercel.

---

## Cara Menjalankan & Deploy

* **Jalankan Lokal:** Ekstrak file `.zip`, lalu buka `index.html` langsung di browser modern (Chrome, Edge, Safari, atau Firefox).
* **Demo lokal:** Ekstrak file lalu buka `index.html` atau gunakan server file statis. Tanpa backend, akun/data hanyalah demo lokal dan AI lokal tidak mengambil data marketplace aktual.
* **Mode live:** Deploy di Vercel agar `api/` Functions, Supabase Auth/DB, Apify, dan Gemini dapat digunakan. Netlify Drop atau cPanel statis hanya menyajikan halaman; tidak menjalankan endpoint Vercel ini.
