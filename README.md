# Achilla Laundry — Smart Commerce Platform

Aplikasi web full-stack untuk manajemen dan pemesanan layanan **Achilla Laundry** (cuci kiloan & satuan dengan layanan antar-jemput di sekitar Universitas Malahayati, Bandar Lampung). Dibangun dengan arsitektur terpisah antara **Frontend SPA (React + TypeScript + Vite)** dan **Backend REST & WebSocket API (NestJS + Prisma + PostgreSQL)** yang dikemas dalam **Docker Compose + Nginx + Certbot SSL**.

- **URL Produksi**: `https://achila-laundary.web.id`
- **API Prefix**: `/api/v1`
- **Swagger UI (non-produksi / opsional)**: `/api/docs`

---

## 1. Fitur Utama

### Pelanggan & Publik
- **Halaman Publik**: Beranda, Cara Kerja (`/cara-kerja`), Katalog Layanan & Kalkulator Estimasi Biaya (`/layanan`), serta Kontak & Google Maps (`/kontak`).
- **Autentikasi Akun**: Registrasi (`/register`), Login (`/login`), Refresh Token, Ubah Kata Sandi, dan Lupa/Reset Kata Sandi via email SMTP (`/forgot-password`, `/reset-password`).
- **Booking Laundry (`/booking`)**: Pemilihan layanan kiloan/satuan, perkiraan berat/jumlah, mode penyerahan (`DROP_OFF` / `PICKUP`), dan pemenuhan (`SELF_PICKUP` / `DELIVERY`).
- **Pelacakan Pesanan & Pembayaran Midtrans (`/profil`, `/orders/:id`)**: Riwayat booking dan pesanan, rincian berat timbangan, status real-time, pembayaran online via **Midtrans Snap** (QRIS, GoPay QRIS, Virtual Account) dengan tombol **Bayar Sekarang / Bayar Ulang**, serta **Struk Digital Resmi** (`/orders/:id/payment/success` & `/payment/success`).
- **Live Chat per Nomor Order (`/chat`)**: Komunikasi langsung dengan admin outlet secara real-time menggunakan Socket.IO.

### Admin Outlet
- **Dasbor Operasional (`/admin/dashboard`)**: Ringkasan pendapatan terbayar dengan filter rentang tanggal, jumlah booking menunggu, antrean pesanan perlu ditimbang/dibayar/dikerjakan/diantar/diambil, dan chat belum dibaca.
- **Manajemen Booking (`/admin/bookings`)**: Konfirmasi atau tolak booking, penugasan kurir penjemput, serta konversi booking `CONFIRMED` menjadi pesanan aktif (`PICKED_UP`).
- **Manajemen Pesanan (`/admin/orders`)**: Pembuatan pesanan walk-in atau dari booking, pencatatan berat timbangan (`WEIGHED`), penetapan harga final (`AWAITING_PAYMENT`), pembaruan progres (`COMPLETED` → `OUT_FOR_DELIVERY` → `DELIVERED` / `CANCELLED`), serta penugasan kurir pengantar.
- **Pembayaran & Rekonsiliasi (`/admin/payments`)**: Daftar transaksi Midtrans, sinkronisasi status manual (`sync`), dan pelunasan tunai (`mark-paid-cash`).
- **Pengingat (`/admin/reminders`)**: Daftar pesanan `AWAITING_PAYMENT` dan `COMPLETED` ambil sendiri yang melewati batas hari pengingat beserta tautan WhatsApp.
- **Manajemen Kurir, Layanan, Pengguna & Pengaturan (`/admin/couriers`, `/admin/services`, `/admin/users`, `/admin/settings`)**: Pengelolaan data master layanan, status aktif akun/kurir, dan profil/jam operasional toko.
- **Live Chat Admin (`/admin/chat`)**: Percakapan real-time dengan seluruh pelanggan beserta penandaan pesan terbaca.

### Otomatisasi Latar Belakang
- **Notifikasi WhatsApp Otomatis (Fonnte)**: Mengirim pemberitahuan ke pelanggan saat booking dikonfirmasi/ditolak dan pada setiap transisi status pesanan (diterima, ditimbang, tagihan terbit, lunas, siap diambil beserta alamat & jam buka outlet, diantar kurir, selesai).
- **Cron Scheduler (`@nestjs/schedule`)**:
  - **Rekonsiliasi Midtrans**: Mengecek transaksi `PENDING` secara berkala setiap **5 menit**.
  - **Pengingat Otomatis WhatsApp**: Mengirim pengingat tagihan `AWAITING_PAYMENT` dan pengingat ambil cucian `COMPLETED` (`SELF_PICKUP`) setiap **2 jam** tanpa duplikasi (`paymentReminderSentAt` & `selfPickupReminderSentAt`).

---

## 2. Arsitektur & Tech Stack

### Tech Stack

| Lapisan | Teknologi |
|---|---|
| **Frontend** | React 19, TypeScript 6, Vite 8, Tailwind CSS 4, React Router 7 |
| **State & Form** | TanStack Query 5, Zustand 5, React Hook Form 7, Zod 4, Axios |
| **Real-time Client** | `socket.io-client` |
| **Backend** | NestJS 12 (TypeScript, ESM `"type": "module"`), Passport JWT |
| **ORM & Database** | Prisma 7 (`@prisma/adapter-pg`), PostgreSQL 17 |
| **Integrasi & Tugas** | Midtrans Snap API (`fetch`), Fonnte WhatsApp Gateway, Nodemailer (SMTP), `@nestjs/schedule` |
| **API Docs** | Swagger / OpenAPI (`@nestjs/swagger`) |
| **Infrastruktur** | Docker Compose, Nginx (reverse proxy + rate limiting + SSL), Certbot |
| **QA & Tooling** | Vitest, oxlint (backend), ESLint + `tsc` (frontend) |

### Alur Arsitektur

```mermaid
flowchart LR
  Client["Browser dan Mobile"] -->|HTTP dan HTTPS| Nginx["Nginx Reverse Proxy"]
  Nginx -->|Halaman Web| FE["Frontend React dan Vite"]
  Nginx -->|REST API dan WebSocket| BE["Backend NestJS"]
  BE -->|Prisma ORM| DB["PostgreSQL 17"]
  BE -->|Snap API dan Webhook| Midtrans["Midtrans Payment Gateway"]
  BE -->|REST API| Fonnte["Fonnte WhatsApp Gateway"]
  BE -->|SMTP SSL| SMTP["SMTP Mail Server"]
```

### Siklus Status Pesanan

```
PICKED_UP ─▶ WEIGHED ─▶ AWAITING_PAYMENT ─▶ PAID ─▶ COMPLETED ─▶ OUT_FOR_DELIVERY ─▶ DELIVERED
    │           │               │
    └───────────┴───────────────┴──▶ CANCELLED
```

> Untuk pesanan **Ambil Sendiri (`SELF_PICKUP`)**, `deliveryAddress` bernilai `null` dan alur berakhir di status `COMPLETED` (otomatis mengirim notifikasi WA siap diambil + pengingat terjadwal).

---

## 3. Struktur Direktori Proyek

```text
Laundary-Web/
├── compose.yml                  # Orkestrasi PostgreSQL, Backend, Nginx, dan Certbot
├── .env                         # Variabel environment Docker root (domain, port, DB, CORS)
├── backend/
│   ├── Dockerfile
│   ├── .env.example             # Template konfigurasi environment backend
│   ├── prisma.config.ts         # Konfigurasi Prisma 7 & perintah seed
│   ├── prisma/
│   │   ├── schema.prisma        # Model data (User, Service, Booking, Order, Payment, Chat, Setting)
│   │   ├── migrations/          # Riwayat migrasi SQL PostgreSQL
│   │   └── seed.ts              # Seed idempoten pengaturan awal toko
│   └── src/
│       ├── auth/                # Register, login, refresh, logout, lupa/reset password
│       ├── users/               # Profil pelanggan & manajemen akun oleh admin
│       ├── services/            # Katalog layanan laundry publik & admin CRUD
│       ├── settings/            # Pengaturan bisnis & jam operasional
│       ├── bookings/            # Pemesanan jemput/antar & konfirmasi admin
│       ├── orders/              # Pesanan, timbangan, penetapan harga, status, tautan pengingat
│       ├── couriers/            # Master data kurir outlet
│       ├── payments/            # Integrasi Midtrans Snap, finish redirect, rekonsiliasi, webhook
│       ├── chat/                # REST & Socket.IO Gateway live chat per pesanan
│       ├── dashboard/           # Statistik operasional & pendapatan admin
│       ├── mail/                # Layanan email reset kata sandi (Nodemailer)
│       ├── whatsapp/            # Integrasi Fonnte WhatsApp Gateway
│       ├── scheduler/           # Cron rekonsiliasi Midtrans & pengingat WA otomatis
│       ├── health/              # Endpoint healthcheck (/api/v1/health)
│       ├── prisma/              # PrismaService & BootstrapSeedService
│       └── common/              # Guard JWT/Role, dekorator, validasi env, konfigurasi Swagger
└── frontend/
    ├── Dockerfile
    ├── nginx/                   # Konfigurasi Nginx (HTTP/HTTPS, rate limit, proxy API & WS)
    └── src/
        ├── routes/              # Halaman publik, pelanggan (/profil, /booking, /orders, /chat), dan admin/*
        ├── features/            # Modul domain (auth, bookings, chat, couriers, dashboard, orders, payments, services, settings, users)
        ├── components/          # Komponen UI reusable & feedback
        ├── layouts/             # Layout publik & panel admin
        ├── stores/              # Zustand auth store
        └── utils/               # Helper format IDR/tanggal, error API, filter URL
```

---

## 4. Prasyarat & Konfigurasi Environment

### Prasyarat
- **Node.js ≥ 20** dan **npm**
- **Docker** dan **Docker Compose**

### A. File `.env` di Root (untuk Docker Compose & Nginx)

Buat file `.env` di root proyek (`Laundary-Web/.env`):

```env
APP_PORT=8080
HTTPS_PORT=8443
DOMAIN=localhost
CERTBOT_EMAIL=admin@example.com

DB_USER=laundary_user
DB_PASSWORD=CHANGE_ME
DB_NAME=laundary_db
DB_PORT=5437

CORS_ORIGINS=http://localhost:8080,http://localhost:5173
FRONTEND_URL=http://localhost:8080
```

> Untuk server produksi HTTPS, sesuaikan `APP_PORT=80`, `HTTPS_PORT=443`, `DOMAIN=achila-laundary.web.id`, `CORS_ORIGINS=https://achila-laundary.web.id`, dan `FRONTEND_URL=https://achila-laundary.web.id`.

### B. File `backend/.env`

Salin template backend terlebih dahulu:

```bash
cp backend/.env.example backend/.env
```

Variabel penting di `backend/.env`:

| Variabel | Keterangan |
|---|---|
| `NODE_ENV` | `development` untuk lokal, `production` untuk server live |
| `PORT` | Port server NestJS (default `3000`) |
| `SWAGGER_ENABLED` | Set `true` jika ingin mengaktifkan `/api/docs` saat `NODE_ENV=production` |
| `DATABASE_URL` | Koneksi PostgreSQL (lokal: `@localhost:5437`, Docker: `@postgres:5432`) |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | Secret acak panjang untuk penandatanganan JWT |
| `JWT_ACCESS_TTL` / `JWT_REFRESH_TTL` | Masa berlaku token (default `15m` dan `7d`) |
| `CORS_ORIGINS` | Daftar origin frontend yang diizinkan (dipisah koma) |
| `FRONTEND_URL` | URL dasar frontend untuk tautan email reset password & callback Midtrans |
| `MIDTRANS_SERVER_KEY` / `MIDTRANS_CLIENT_KEY` | Key Midtrans (`SB-Mid-*` untuk Sandbox, `Mid-*` untuk Production) |
| `MIDTRANS_IS_PRODUCTION` | `false` untuk Sandbox, `true` untuk Production |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Konfigurasi SMTP pengiriman email reset kata sandi |
| `FONNTE_TOKEN` / `FONNTE_COUNTRY_CODE` | Token device Fonnte untuk pengiriman pesan WhatsApp otomatis |

---

## 5. Cara Menjalankan Proyek

### Mode A: Development Lokal (Hot Reload)

1. **Jalankan database PostgreSQL** via Docker Compose:
   ```bash
   docker compose up -d postgres
   ```
2. **Siapkan backend, migrasi database, dan seed pengaturan awal**:
   ```bash
   cd backend
   npm install
   npx prisma migrate deploy
   npx prisma generate
   npx tsx prisma/seed.ts
   npm run start:dev
   ```
   Backend berjalan di `http://localhost:3000/api/v1` (Swagger UI di `http://localhost:3000/api/docs`).
3. **Jalankan frontend** di terminal terpisah:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Frontend berjalan di `http://localhost:5173`.

### Mode B: Full Stack dengan Docker Compose (Staging / Produksi)

1. Pastikan `.env` di root dan `backend/.env` sudah terisi sesuai environment target.
2. Build dan jalankan seluruh layanan (`postgres`, `backend`, `nginx`, `certbot`):
   ```bash
   docker compose up -d --build
   ```
3. Terapkan migrasi database pada container (jika baru pertama kali / ada perubahan skema):
   ```bash
   docker compose exec backend npx prisma migrate deploy
   ```
4. Verifikasi status layanan:
   ```bash
   docker compose ps
   curl -s http://localhost:${APP_PORT:-8080}/api/v1/health
   ```

---

## 6. Dokumentasi API (Swagger) & Pengaturan Midtrans

### Swagger / OpenAPI
- **Endpoint UI**: `GET /api/docs`
- **Spesifikasi JSON**: `GET /api/docs-json`
- Aktif otomatis saat `NODE_ENV !== 'production'`, atau di environment produksi dengan mengatur `SWAGGER_ENABLED=true` pada `backend/.env`.
- Klik **Authorize** di Swagger UI lalu tempelkan `accessToken` hasil login (`POST /api/v1/auth/login`) untuk menguji endpoint terproteksi.

### Konfigurasi Dashboard Midtrans
Pada **Midtrans Dashboard → Settings → Configuration / Snap Preferences**:
- **Payment Notification URL**: `https://<domain-anda>/api/v1/payments/webhook`
- **Finish Redirect URL**: `https://<domain-anda>/payment/success`
- **Unfinish / Error Redirect URL**: `https://<domain-anda>/profil?tab=orders`
- **Recurring Notification URL**: kosongkan (aplikasi hanya menggunakan transaksi sekali bayar Snap).

> Selain Finish Redirect URL global (`/payment/success?order_id=...`), backend juga mengirim `callbacks.finish` per transaksi ke `/orders/<orderId>/payment/success`.

---

## 7. Lint, Testing & Build

### Backend
```bash
cd backend
npm run lint       # oxlint --type-aware (0 warning/error)
npm test           # Vitest unit & integration tests (termasuk validasi OpenAPI Swagger)
npm run test:e2e   # End-to-end tests
npm run build      # Kompilasi NestJS ke dist/
```

### Frontend
```bash
cd frontend
npm run lint       # ESLint
npm run build      # TypeScript check (tsc -b) + production bundle Vite
```

---

## 8. Akun Demo & Panduan Uji Coba (`Admin` & `User`)

Demi keamanan produksi, [seed.ts](backend/prisma/seed.ts) dan [bootstrap-seed.service.ts](backend/src/prisma/bootstrap-seed.service.ts) **tidak membuat akun admin bawaan maupun layanan contoh secara otomatis** (hanya mengisi pengaturan usaha awal jika masih kosong). Untuk mencoba aplikasi di lingkungan **lokal/demo**, ikuti langkah berikut:

### 1. Ringkasan Akses Peran

| Peran | Halaman Login | Rute Utama Setelah Masuk |
|---|---|---|
| **User (Pelanggan)** | `/login` (daftar baru di `/register`) | `/booking`, `/profil`, `/orders/:id`, `/chat` |
| **Admin** | `/login` | `/admin/dashboard`, `/admin/bookings`, `/admin/orders`, `/admin/payments`, `/admin/services`, `/admin/settings` |

### 2. Menyiapkan Akun Demo Lokal

1. **Buat Akun Demo User (Pelanggan)**:
   - Buka halaman `/register` pada browser (atau kirim `POST /api/v1/auth/register`), lalu daftarkan akun demo pelanggan, misalnya:
     - **Email**: `demo.user@example.com`
     - **Password**: `DemoUser123!`
     - **No. HP**: `081234567890`
2. **Buat / Promosikan Akun Demo Admin**:
   - Daftarkan terlebih dahulu satu akun kedua melalui `/register` (mis. `demo.admin@example.com` dengan kata sandi `DemoAdmin123!`), lalu ubah perannya menjadi `ADMIN` langsung di database lokal:
     ```bash
     docker compose exec postgres psql -U laundary_user -d laundary_db \
       -c "UPDATE \"User\" SET role = 'ADMIN' WHERE email = 'demo.admin@example.com';"
     ```
3. **Tambahkan Layanan Uji (sebagai Admin)**:
   - Login menggunakan akun **Admin** di `/login`, buka `/admin/services`, lalu tambahkan minimal 1 layanan (mis. `Cuci Reguler` — `Rp 7.000/kg`, atau `Setrika Saja` — `Rp 5.000/kg`).

> **Catatan Keamanan**: Jangan gunakan kredensial demo sederhana di server produksi dan jangan pernah menyimpan password akun admin produksi ke dalam repositori Git.

### 3. Alur Uji Coba End-to-End (User ↔ Admin)

1. **User**: Login dengan `demo.user@example.com` → buka `/booking`, pilih layanan dan perkiraan berat, lalu kirim booking (`PENDING`).
2. **Admin**: Login dengan `demo.admin@example.com` → buka `/admin/bookings` → konfirmasi booking (`CONFIRMED`) → klik **Proses Pesanan** (`PICKED_UP`).
3. **Admin**: Buka detail pesanan di `/admin/orders` → catat berat timbangan (`WEIGHED`) → tetapkan harga final (`AWAITING_PAYMENT`).
4. **User**: Buka `/profil` → pilih pesanan → klik **Bayar Sekarang** → selesaikan simulasi/pembayaran di Midtrans Snap → status otomatis berubah menjadi `PAID` dan halaman diarahkan ke struk digital lunas (`/orders/:id/payment/success`).
5. **User & Admin**: Coba kirim pesan di `/chat` (pelanggan) dan balas di `/admin/chat` (admin) untuk memverifikasi live chat real-time.

---

## 9. Catatan Keamanan & Operasional

- **Nginx Rate Limiting**: Membatasi endpoint sensitif `/api/v1/auth/(login|register|forgot-password|reset-password)` (`10 req/menit`, burst `5`) dan `/api/` (`15 req/detik`, burst `30`).
- **Verifikasi Webhook Midtrans**: Endpoint `POST /api/v1/payments/webhook` memvalidasi `signature_key` (`SHA512(order_id + status_code + gross_amount + ServerKey)`), mencocokkan nominal pembayaran, dan mencatat event agar pemrosesan bersifat idempoten.
- **Security Headers & CORS**: Backend memakai `helmet()` dan whitelist `CORS_ORIGINS`; Nginx menambahkan `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, dan HSTS saat HTTPS aktif.

---

## 10. Lisensi

Proyek ini dirilis di bawah lisensi **MIT** — lihat berkas [LICENSE](LICENSE) untuk detail selengkapnya.
© 2026 Akbar Vabiansyah.
