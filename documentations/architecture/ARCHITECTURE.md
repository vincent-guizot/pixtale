# Arsitektur Sistem — PixTale

Dokumen ini menjelaskan struktur arsitektur ekosistem **PixTale** yang memisahkan layanan REST API (`applications/api`) dan aplikasi web frontend + Admin CMS terintegrasi (`applications/ui`).

---

## 1. Gambaran Umum Arsitektur

```mermaid
flowchart LR
    subgraph Client["applications/ui (Next.js 16 + React 19)"]
        MemberUI["Member App Shell<br/>max-w-[440px] + BottomNav<br/>/, /explore, /create, /posts/[id], /profile"]
        AdminUI["Admin CMS Desktop Shell<br/>Sidebar + Wide Table Layout<br/>/admin/** (7 Modul)"]
        ApiClient["Axios ApiClient + TanStack Query<br/>Zustand Auth Store (JWT Bearer)"]
        MemberUI --> ApiClient
        AdminUI --> ApiClient
    end

    subgraph Backend["applications/api (Express + Sequelize)"]
        MW["Middleware Pipeline<br/>requestId → tracking → CORS → JSON → Auth/RBAC"]
        Routes["Express Routers<br/>Auth, Posts, Stories, Users, Categories,<br/>Comments, Likes, Bookmarks, Profile, Admin"]
        Services["Service Layer<br/>Business Rules & Validation"]
        Media["Media Storage Adapter<br/>utils/mediaStorage.js"]
        MW --> Routes --> Services
        Services --> Media
    end

    subgraph Storage["Persistence & Media"]
        PG["PostgreSQL 16/17<br/>Neon Cloud atau Fallback Lokal :1000"]
        LocalFS["Local Disk<br/>applications/api/files/"]
        Cloud["Cloudinary API<br/>(Opsional via env)"]
    end

    ApiClient -- "HTTP/JSON + Bearer JWT + X-Request-Id" --> MW
    Services --> PG
    Media -- "Default" --> LocalFS
    Media -- "Jika CLOUDINARY_* terisi" --> Cloud
```

---

## 2. Struktur Monorepo

```text
pixtale/
├── applications/
│   ├── api/                    # REST API (Node.js + Express + Sequelize + PostgreSQL)
│   │   ├── config/             # Resolusi koneksi DB (Neon → DATABASE_URL → Lokal :1000)
│   │   ├── constants/          # Konstanta aplikasi, batas paginasi, dan kode error
│   │   ├── controllers/        # HTTP handler tipis (validasi request & panggil service)
│   │   ├── docs/               # Generator spesifikasi OpenAPI 3.0.3 (swagger.js)
│   │   ├── files/              # Penyimpanan media lokal (disajikan di /files/*)
│   │   ├── middlewares/        # requestId, authenticate, authorizeAdmin, upload, errorHandler
│   │   ├── migrations/         # 14 berkas migrasi skema Sequelize CLI
│   │   ├── models/             # 13 model relasional Sequelize
│   │   ├── observability/      # Endpoint /health, /version, /public, /monitoring, /activities
│   │   ├── routes/             # Definisi endpoint per domain
│   │   ├── scripts/            # Utilitas createDb.js
│   │   ├── seeders/            # 5 seeder data awal (user, kategori, post, story 24 jam, v1.5)
│   │   ├── services/           # Logika bisnis utama & aturan kepemilikan
│   │   ├── test/               # Suite pengujian Node native test runner (53 test)
│   │   └── utils/              # ApiResponse, AppError, JwtUtil, mediaStorage, postAttributes
│   └── ui/                     # Web Client + Admin CMS (Next.js 16 App Router)
│       └── src/
│           ├── api/            # Modul pemanggil REST API per domain
│           ├── app/            # Route App Router (Member routes + /admin/**)
│           ├── components/     # Komponen UI (admin, layout, posts, profile, stories, ui)
│           ├── constants/      # Konstanta frontend
│           ├── hooks/          # TanStack React Query hooks (usePosts, useStories, useAdmin, dll.)
│           ├── lib/            # Helper gambar, waktu relatif, dan utilitas umum
│           ├── schemas/        # Skema validasi Zod (auth, post, profile, change password)
│           ├── services/       # Konfigurasi Axios apiClient & normalisasi error 6-key
│           ├── stores/         # Zustand store (authStore, postModalStore)
│           ├── styles/         # Token gaya global
│           ├── test/           # Suite pengujian Vitest + React Testing Library (37 test)
│           └── views/          # View halaman Member (Home, Explore, Profile, PostDetail, Login, dll.)
├── documentations/             # Dokumentasi proyek & OpenAPI JSON
└── docker-compose.yml          # Orkestrasi kontainer (db :1000, api :3520, ui :5020)
```

---

## 3. Autentikasi, Privasi & RBAC

### Aturan Akses Halaman (Frontend)
- **Wajib Login (*Mandatory Auth Gate*)**: Hanya `/login` dan `/register` yang dapat diakses tanpa sesi aktif (dibungkus `GuestRoute`). Seluruh halaman Member dibungkus `ProtectedRoute`.
- **Auto-Redirect Berbasis Role**:
  - Pengguna ber-role `user` (Member) diarahkan ke `/` setelah login.
  - Pengguna ber-role `admin` otomatis diarahkan ke `/admin` setelah login, namun tetap dapat meninjau tampilan Member melalui tombol **Lihat Feed Member** dan kembali lewat lencana **CMS**.
- **Perlindungan Panel Admin (`AdminRoute`)**: Semua rute di bawah `/admin/**` memeriksa `isAuthenticated && user.role === 'admin'`; member biasa akan diarahkan kembali ke `/`.

### Aturan Akses API (Backend)
- **Publik**: `/`, `/health`, `/version`, `/public`, `/api/docs`, `/api/docs.json`, `/api-docs`, `/files/*`, `POST /register`, dan `POST /login`.
- **Terautentikasi (`authenticate`)**: Seluruh endpoint Member (`/posts`, `/stories`, `/users`, `/categories`, `/comments`, `/likes`, `/profile`, `/notifications`, `/upload`, `/posts/:id/bookmark`, `/users/me/bookmarks`).
- **Khusus Admin (`authenticate` + `authorizeAdmin`)**: Seluruh endpoint `/admin/**`, `PUT/DELETE /categories/:id`, `/monitoring`, dan `/activities`.
- **Kepemilikan (*Ownership*)**:
  - Edit post (`PUT /posts/:id`), edit profil (`PUT /profile`), ganti password (`PUT /profile/password`), dan hapus komentar Member (`DELETE /comments/:id`) hanya diizinkan untuk pemilik resource.
  - Hapus post (`DELETE /posts/:id`) dan hapus story (`DELETE /stories/:id`) diizinkan untuk pemilik atau role `admin`.
  - Di Admin CMS, admin tidak dapat menurunkan role miliknya sendiri (`400`) maupun menghapus akunnya sendiri (`400`).

---

## 4. Media Storage Adapter (`utils/mediaStorage.js`)

Seluruh unggahan gambar (`POST /upload`, pembuatan/pembaruan Post, avatar Profil, dan unggah Story 24 jam) melewati `Multer` (validasi MIME & ekstensi `jpeg`, `jpg`, `png`, `webp`, `gif`, maks `5 MB`) lalu diselesaikan oleh `resolveUploadedMedia`:

1. **Mode Cloud (Cloudinary)**: Jika `CLOUDINARY_URL` atau kombinasi `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, dan `CLOUDINARY_API_SECRET` valid (bukan placeholder), file ditandatangani dengan SHA-1 (`signCloudinaryParams`), diunggah ke Cloudinary REST API, lalu berkas temporer lokal dihapus otomatis.
2. **Mode Lokal (Default)**: Jika kredensial Cloudinary kosong, file dipertahankan di `applications/api/files/<filename>` dan dikembalikan sebagai path `/files/<filename>`.

---

## 5. Observabilitas & Pelacakan Request

- Setiap request diberi ID unik pada middleware `requestId` (menerima header `X-Request-Id` dari klien atau membuat UUID baru) yang dikembalikan pada header response `X-Request-Id` serta field `requestId` di body JSON.
- Middleware `trackingMiddleware` mencatat ringkasan hingga **100 request terakhir** di memori (method, path, status HTTP, durasi `ms`, timestamp, dan `requestId`) yang dapat dipantau secara real-time pada halaman `/admin/monitoring`.
