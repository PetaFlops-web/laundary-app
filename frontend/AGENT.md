# AGENT.md — Frontend (Achilla Laundry)

> **File ini adalah entry point bagi setiap AI Agent yang mengerjakan direktori `frontend/`.**
> Baca seluruh isi file ini sebelum melakukan analisis, perencanaan, atau modifikasi kode apa pun.

---

## 1. Source of Truth

Semua keputusan teknis, arsitektur, dan implementasi UI frontend **wajib dapat ditelusuri balik (traceable)** ke dokumen dan aset berikut:

| Dokumen / Sumber | Lokasi | Fungsi & Cakupan |
| :--- | :--- | :--- |
| **Product Requirements (PRD)** | [`docs/PRD.md`](docs/PRD.md) | Kebutuhan produk, profil pengguna (Publik, Pelanggan, Admin), user flows, prioritas fitur. |
| **System Requirements (SRS)** | [`docs/SRS.md`](docs/SRS.md) | Kontrak REST API (`/api/v1`), schema request/response, WebSocket gateway (`/chat`), aturan bisnis, error codes. |
| **Task Tracking** | [`docs/TASK.md`](docs/TASK.md) | Tracking status pengerjaan frontend (`[x]` selesai, `[ ]` belum), dependency task, dan referensi FR-ID. |
| **UI/UX Mockup (FigCraft)** | [`../ui_ux_app_laundary.figcraft`](../ui_ux_app_laundary.figcraft) | **Sumber kebenaran tunggal untuk visual & layout**: warna, tipografi, grid/layout, komponen, dan asset icon. |

> [!IMPORTANT]
> Jangan pernah mengasumsikan atau mengarang kontrak API atau desain tampilan jika tidak ada di PRD, SRS, atau file FigCraft. Tanyakan kepada owner jika terdapat perbedaan atau ambiguitas.

---

## 2. Skills & MCP Tools Wajib (Mandatory Tooling)

Setiap agent yang bekerja pada frontend **wajib mengaktifkan dan memanfaatkan skill serta MCP tool berikut**:

### 2.1 FigCraft MCP & Skill (`figcraft`)
- **Fungsi**: Membaca, memeriksa, dan mengekstrak layout, komponen, dan asset dari file desain `ui_ux_app_laundary.figcraft`.
- **Alat MCP Utama**:
  - `open_file`: Buka file `../ui_ux_app_laundary.figcraft`.
  - `inspect_document` / `get_node`: Dapatkan struktur node layer, bounding box, padding, warna, dan font styling.
  - `export`: Ekspor icon / gambar SVG langsung ke `frontend/public/` atau `frontend/src/assets/`.
  - `screenshot`: Ambil visual capture frame desain untuk memastikan akurasi implementasi.
- **Aturan**: Jangan menebak ukuran, padding, atau hex warna. Ekstrak langsung dari FigCraft.

### 2.2 React Best Practices Skill (`react-best-practices`)
- **Fungsi**: Panduan arsitektur modern React 19, TypeScript strict, clean code, hook rules, dan optimasi performa.
- **Lokasi Skill**: `.agents/skills/react-best-practices/SKILL.md` dan `~/.gemini/config/skills/react-best-practices/SKILL.md`.
- **Cakupan**: Pola komponen (SRP, Headless, Compound), penanganan state server vs client, TypeScript tanpa `any`, form handling dengan Zod.

### 2.3 Chrome DevTools MCP & Skill (`chrome-devtools`, `a11y-debugging`)
- **Fungsi**: Testing browser otomatis, verifikasi responsivitas, inspeksi DOM/CSS, pengecekan console error, dan audit aksesibilitas (a11y / WCAG).
- **Alat MCP Utama**:
  - `navigate_page`: Menavigasi ke dev server frontend (`http://localhost:5173`).
  - `take_screenshot`: Verifikasi rendering halaman di viewport desktop dan mobile.
  - `list_console_messages`: Memastikan tidak ada runtime error atau unhandled promise rejection.
  - `lighthouse_audit`: Mengukur performa, SEO, dan kepatuhan aksesibilitas.

---

## 3. Tech Stack & Standar Arsitektur Frontend

### 3.1 Stack Inti
- **Framework & Runtime**: React 19 + TypeScript (Strict Mode) + Vite 8.
- **Styling**: Tailwind CSS + `clsx` + `tailwind-merge` (utility helper `cn(...)`).
- **Routing**: React Router (v6/v7) dengan layout route (Public, Customer, Admin Protected Routes).
- **Server State & Caching**: TanStack Query (React Query) untuk fetching data, cache invalidation, dan optimistic update.
- **Client State**: Zustand (untuk state global ringan seperti auth session, preference) / React Context.
- **Form Handling & Validasi**: React Hook Form + Zod (skema validasi wajib simetris dengan DTO backend).
- **Real-Time Communication**: `socket.io-client` untuk modul Chat Pelanggan ↔ Admin (`/chat` WebSocket gateway).
- **HTTP Client**: Axios / Fetch Wrapper terpusat dengan interceptor otentikasi JWT Bearer dan silent refresh token (`POST /auth/refresh`).

### 3.2 Struktur Direktori (`src/`)

```
src/
├── assets/                 # Logo, ilustrasi, SVG icons hasil export FigCraft
├── components/             # Reusable UI components
│   ├── ui/                 # Atomic UI primitives (Button, Input, Modal, Badge, Dropdown)
│   └── feedback/           # Skeletons, ErrorBoundary, Toast, LoadingSpinner
├── features/               # Modul berbasis domain / fitur (Feature-Driven Architecture)
│   ├── auth/               # Login, Register, Refresh Token, Guard
│   ├── services/           # Katalog Layanan & Harga
│   ├── bookings/           # Booking Pengambilan / Antar-Jemput
│   ├── orders/             # Pesanan, Timbangan, Riwayat
│   ├── payments/           # Integrasi Midtrans Snap & Status Bayar
│   ├── chat/               # Live Chat Pelanggan-Admin (Socket.IO)
│   └── dashboard/          # Dasbor Manajemen Owner/Admin
├── hooks/                  # Global custom hooks (useAuth, useSocket, useDebounce, useMediaQuery)
├── layouts/                # Template layout (RootLayout, CustomerLayout, AdminLayout)
├── routes/                 # Konfigurasi router dan page component (Lazy loaded)
├── services/               # API client instance, HTTP interceptors, WebSocket connector
├── types/                  # Shared TypeScript interfaces & API response definitions
└── utils/                  # Utility functions (currency formatter IDR, date-fns/dayjs, cn)
```

---

## 4. Standar Kode & Praktik Terbaik React (React Best Practices)

1. **Prinsip Single Responsibility (SRP)**:
   - Satu komponen hanya mengurus satu tanggung jawab. Jika file melebihi ~150-200 baris, pecah ke subkomponen atau pindahkan logic ke custom hook.
2. **TypeScript Tanpa Kompromi**:
   - `strict: true`, dilarang menggunakan tipe `any`. Gunakan `unknown` dengan type-guard jika tipe belum pasti.
   - Definisikan tipe eksplisit untuk seluruh props komponen (`interface ButtonProps { ... }`).
   - Gunakan Discriminated Union untuk state asinkron (`idle` | `loading` | `success` | `error`).
3. **Pemanfaatan Hook yang Tepat**:
   - **Dilarang menyalahgunakan `useEffect`** untuk derived state yang bisa dihitung saat render.
   - Pisahkan business logic dan side effects ke custom hooks (misal: `useBookingList`, `useAuthMutation`).
   - Gunakan fitur modern React 19: `useActionState`, `useOptimistic`, dan `useTransition` untuk form submission dan interaksi responsif.
4. **Pemisahan Server State vs Client State**:
   - Jangan menyalin data API ke dalam `useState` lokal kecuali untuk state draft/editing sementara.
   - Kelola data server melalui TanStack Query dengan Query Keys yang terstruktur.
5. **Penanganan Error & Resilience**:
   - Selalu bungkus route dan komponen kritikal dengan `ErrorBoundary`.
   - Sediakan fallback skeleton saat loading, bukan layar kosong atau spinner blocking penuh jika tidak diperlukan.
   - Tampilkan pesan feedback yang ramah pengguna via Toast notification.
6. **Aksesibilitas (a11y) & UX**:
   - Gunakan tag HTML semantik (`<nav>`, `<main>`, `<article>`, `<button>`).
   - Seluruh input form wajib terhubung dengan `<label htmlFor="...">`.
   - Dukung navigasi keyboard (Tab, Enter, Space, Escape pada modal/dialog).

---

## 5. Alur Kerja Wajib (Process Workflow)

```
Task Intake → Reference Check (PRD, SRS, FigCraft) → Planning → Approval Gate →
Implementation → Code Review & Testing → Verification (DevTools) → Documentation Sync (TASK.md)
```

1. **PLAN FIRST, IMPLEMENT LATER**:
   - Sebelum mengubah atau membuat file kode, jelaskan rencana implementasi secara terstruktur dan minta persetujuan owner/user jika menyangkut keputusan arsitektural.
2. **Sinkronisasi Desain FigCraft**:
   - Buka dan periksa `ui_ux_app_laundary.figcraft` menggunakan FigCraft MCP sebelum membangun antarmuka.
3. **Verifikasi Kualitas**:
   - Pastikan build (`npm run build`) dan linting (`npm run lint`) lolos tanpa error atau warning.
   - Lakukan verifikasi di browser menggunakan Chrome DevTools MCP.
4. **Task Tracking**:
   - Tandai task yang selesai pada [`docs/TASK.md`](docs/TASK.md) sesuai FR-ID terkait.
