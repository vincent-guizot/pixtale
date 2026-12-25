# Dokumentasi PixTale

Dokumentasi resmi ekosistem **PixTale** — platform media sosial visual (*photo-first social platform*) dengan **Stories 24 Jam** untuk Member dan **Panel Desktop Admin CMS Terintegrasi** (`/admin/**`).

```text
documentations/
├── README.md                          ← indeks dokumentasi ini
├── product/
│   └── MVP.md                         ← visi produk, keputusan desain, cakupan MVP v1.0 & roadmap
├── architecture/
│   ├── ARCHITECTURE.md                ← arsitektur sistem, auth/RBAC, media adapter, & observability
│   └── DATABASE_SCHEMA.md             ← skema 13 tabel PostgreSQL, ERD, migrasi, & akun seed
├── api/
│   ├── API_REFERENCE.md               ← kontrak response 6-key, daftar 54 operasi API, & contoh cURL
│   └── openapi.json                   ← spesifikasi OpenAPI 3.0.3 (46 paths, 54 operations, 18 schemas)
├── guides/
│   ├── SETUP_AND_DEPLOYMENT.md        ← panduan instalasi lokal, Docker Compose, Neon/Cloudinary, & testing
│   └── ADMIN_CMS_GUIDE.md             ← panduan operasional Panel Admin CMS (/admin/**) & moderasi
└── assets/
    └── design-system.jpg              ← referensi visual design system PixTale
```

---

## 1. Produk & Spesifikasi (`documentations/product/`)

| Berkas | Deskripsi |
| ------ | --------- |
| [MVP.md](./product/MVP.md) | Visi produk, keputusan desain, cakupan lengkap fitur Member + Stories 24 jam, Admin CMS, dan roadmap pasca-MVP |

## 2. Arsitektur & Basis Data (`documentations/architecture/`)

| Berkas | Deskripsi |
| ------ | --------- |
| [ARCHITECTURE.md](./architecture/ARCHITECTURE.md) | Arsitektur monorepo (`applications/api` & `applications/ui`), alur JWT/RBAC, Media Storage Adapter (Lokal + Cloudinary), dan observability |
| [DATABASE_SCHEMA.md](./architecture/DATABASE_SCHEMA.md) | Dokumentasi lengkap 13 tabel PostgreSQL, diagram ERD, indeks performa, daftar 14 migrasi & 5 seeder |

## 3. Referensi & Spesifikasi API (`documentations/api/`)

| Berkas | Deskripsi |
| ------ | --------- |
| [API_REFERENCE.md](./api/API_REFERENCE.md) | Kontrak response envelope 6-key, `X-Request-Id`, kode error standar, tabel seluruh 54 operasi API, dan contoh cURL |
| [openapi.json](./api/openapi.json) | Spesifikasi OpenAPI 3.0.3 tervalidasi (juga tersedia interaktif di `/api/docs` & `/api/docs.json`) |

## 4. Panduan Instalasi & Operasional (`documentations/guides/`)

| Berkas | Deskripsi |
| ------ | --------- |
| [SETUP_AND_DEPLOYMENT.md](./guides/SETUP_AND_DEPLOYMENT.md) | Panduan menjalankan via Docker Compose maupun lokal, fallback PostgreSQL `:1000` / Neon, Cloudinary, dan suite pengujian otomatis |
| [ADMIN_CMS_GUIDE.md](./guides/ADMIN_CMS_GUIDE.md) | Panduan penggunaan 8 modul Admin CMS (`/admin/**`), kebijakan moderasi, serta daftar akun demo |

## 5. Aset Desain (`documentations/assets/`)

| Berkas | Deskripsi |
| ------ | --------- |
| [design-system.jpg](./assets/design-system.jpg) | Referensi design system dan palet warna PixTale |

---

## Tautan Aplikasi

- [README Root PixTale](../README.md)
- [PixTale API (`applications/api`)](../applications/api/README.md)
- [PixTale UI & Admin CMS (`applications/ui`)](../applications/ui/README.md)
