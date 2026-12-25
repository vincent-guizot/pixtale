# PixTale 📸

PixTale adalah platform media sosial visual bergaya mobile-first (photo-first social platform) lengkap dengan **Stories 24 Jam** untuk Member dan **Panel Desktop Admin CMS Terintegrasi** (`/admin/**`). Proyek terbagi dalam dua aplikasi terpisah: backend REST API (`applications/api`) dan frontend Next.js (`applications/ui`).

---

## ✨ Fitur Utama (MVP v1.0)

### Member Experience (Mobile-First Shell `max-w-[440px]`)
- **Mandatory Authentication & Quick Demo Login**: Seluruh halaman terproteksi JWT; halaman `/login` menyediakan tombol akses cepat 1-klik untuk akun **Demo Member** (`dino@mail.com`) dan **Demo Admin CMS** (`tests@mail.com`) dengan password `123`.
- **24-Hour Stories (Image-Only)**: Bar cincin gradien di bagian atas Feed, viewer layar penuh dengan progress bar otomatis, navigasi ketuk kiri/kanan, pelacakan jumlah penonton unik (`StoryViews`), unggah story baru, dan kedaluwarsa otomatis setelah 24 jam.
- **Photo Feed & Infinite Scroll**: Tab *Untukmu* dan *Mengikuti* dengan pemuatan bertahap (`IntersectionObserver` + fallback tombol *Muat Lebih Banyak*).
- **Hashtag `#tag` & Pencarian Pengguna**: Hashtag di dalam caption otomatis menjadi tautan ke `/explore?tag=...`, dilengkapi tab pencarian **Postingan** dan **Akun** (`GET /users?search=...`) beserta tombol *Follow/Unfollow*.
- **Permalink Post (`/posts/[id]`) & Copy Link**: Setiap postingan memiliki halaman detail mandiri, tombol salin link, Like, Komentar, dan Bookmark (*Tersimpan*).
- **Manajemen Profil & Keamanan**: Ubah foto profil/bio, **Ganti Password** (`PUT /profile/password`), dan tombol **Keluar** eksplisit.

### Integrated Admin CMS (`/admin/**` — Desktop Layout Shell)
- **Auto-Redirect Admin**: Akun dengan role `admin` otomatis diarahkan ke `/admin` saat login, disertai pintasan **Lihat Feed Member** dan lencana **CMS** untuk berpindah tampilan kapan saja.
- **Overview KPI (`/admin`)**: Statistik pengguna, postingan, story aktif 24 jam, komentar, suka/simpan, kategori, serta daftar postingan & akun terbaru.
- **Kategori Konten (`/admin/categories`)**: CRUD kategori lengkap dengan proteksi `409 Conflict` bila kategori masih dipakai oleh postingan.
- **Moderasi Konten (`/admin/posts`, `/admin/stories`, `/admin/comments`)**: Pencarian, filter status/kategori, paginasi, dan penghapusan konten bermasalah.
- **Manajemen Pengguna (`/admin/users`)**: Pencarian pengguna, ubah role `admin` ↔ `user`, dan hapus akun (dengan pengaman anti-cabut/hapus akun sendiri).
- **Observabilitas & Log HTTP (`/admin/monitoring`)**: Pemantauan status database, provider (`local` / `neon`), uptime, memori Node.js, dan 100 jejak request terakhir beserta `X-Request-Id`.

---

## 🏛️ Struktur Proyek

```text
pixtale/
├── applications/
│   ├── api/            # Backend REST API (Node.js + Express + Sequelize + PostgreSQL)
│   └── ui/             # Frontend Web Client & Admin CMS (Next.js 16 + React 19 + Tailwind CSS v4)
├── documentations/
│   ├── api/            # Referensi API (API_REFERENCE.md) & OpenAPI 3.0.3 (openapi.json)
│   ├── architecture/   # Arsitektur sistem (ARCHITECTURE.md) & skema 13 tabel DB (DATABASE_SCHEMA.md)
│   ├── assets/         # Aset desain (design-system.jpg)
│   ├── guides/         # Setup & deployment (SETUP_AND_DEPLOYMENT.md) serta panduan Admin CMS (ADMIN_CMS_GUIDE.md)
│   ├── product/        # Spesifikasi produk & cakupan MVP v1.0 / v1.5 (MVP.md)
│   └── README.md       # Indeks dokumentasi lengkap
└── docker-compose.yml  # Stack lokal (PostgreSQL :1000, API :3520, UI :5020)
```

> Lihat [Indeks Dokumentasi (`documentations/README.md`)](./documentations/README.md) untuk panduan arsitektur, skema database, daftar 54 operasi API (46 paths), serta operasional Admin CMS.

---

## 🚀 Tech Stack

### Backend (`applications/api`)
- **Runtime & Framework**: Node.js + Express.js
- **Database & ORM**: PostgreSQL (otomatis fallback ke lokal port `1000` bila `NEON_DATABASE_URL` kosong), Sequelize ORM & CLI
- **Autentikasi & Otorisasi**: JWT Bearer + Bcryptjs + RBAC (`user`, `admin`)
- **Media Storage Adapter**: Penyimpanan lokal (`applications/api/files/`) secara bawaan + unggah otomatis ke **Cloudinary** bila kredensial `CLOUDINARY_*` diisi
- **Dokumentasi API**: OpenAPI 3.0.3 / Swagger UI (`/api/docs`, `/api/docs.json`)
- **Testing**: Node.js Native Test Runner (`node --test`)

### Frontend (`applications/ui`)
- **Framework**: Next.js 16 (App Router) + React 19
- **Styling & Animasi**: Tailwind CSS v4, Radix UI Primitives, Framer Motion, Lucide Icons
- **State & Data**: Zustand, TanStack React Query (`useQuery` & `useInfiniteQuery`), Axios API Client
- **Form & Validasi**: React Hook Form + Zod
- **Testing**: Vitest + React Testing Library + JSDOM

---

## 🛠️ Panduan Memulai

### 1. Docker Compose (1 perintah)
```bash
docker compose up --build
```
- PostgreSQL: `localhost:1000`
- API: `http://localhost:3520` (Swagger: `http://localhost:3520/api/docs`)
- UI & Admin CMS: `http://localhost:5020`

### 2. Development Lokal — Backend API
```bash
cd applications/api
npm ci
npm run db:create
npm run migrate
npm run seed
npm run dev
```

### 3. Development Lokal — Frontend UI
```bash
cd applications/ui
npm ci
npm run dev
```

---

## 🧪 Menjalankan Automated Tests

```bash
# Backend API
cd applications/api && npm test

# Frontend UI (Unit Test, Lint & Build)
cd applications/ui && npm test && npm run lint && npm run build
```
