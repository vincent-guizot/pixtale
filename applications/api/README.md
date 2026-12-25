# 📸 PixTale API

Backend REST API untuk platform media sosial visual **PixTale** — dibangun dengan **Node.js**, **Express**, **Sequelize CLI**, dan **PostgreSQL** (Neon Cloud atau fallback otomatis lokal port `1000`).

---

## ✨ Ringkasan Fitur (MVP v1.0)

- **Autentikasi & Otorisasi**: JWT Bearer + `bcryptjs`, wajib login untuk seluruh endpoint privat Member, kepemilikan resource (*ownership*), dan RBAC (`user`, `admin`).
- **Fitur Sosial Member**: Postingan foto + filter hashtag `#tag`, **Stories 24 Jam** (`Stories` & `StoryViews`), pencarian akun, Follow/Unfollow, Like, Komentar, Bookmark (*Tersimpan*), Notifikasi in-app, Profil, dan Ganti Password.
- **Admin CMS API (`/admin/**`)**: Overview KPI, CRUD kategori (`409` guard), manajemen pengguna (toggle role & hapus dengan anti-self-lockout), serta moderasi Post, Story, dan Komentar.
- **Media Storage Adapter** (`utils/mediaStorage.js`): Penyimpanan lokal `/files/*` secara default + unggah otomatis ke **Cloudinary** bila variabel `CLOUDINARY_*` diisi.
- **Kontrak Response & Observabilitas**: Response envelope 6-key `{ success, message, data, meta, error, requestId }`, header `X-Request-Id`, serta endpoint `/health`, `/version`, `/public`, `/monitoring` (Admin), dan `/activities` (Admin).
- **OpenAPI 3.0.3**: Tersedia interaktif di `/api/docs`, `/api-docs`, dan `/api/docs.json` (`41` paths, `49` operasi, `16` schemas).

---

## 🗄️ Prioritas Koneksi Database (`config/config.js`)

1. `NEON_DIRECT_URL` / `NEON_DATABASE_URL` (dilewati otomatis saat `NODE_ENV=test`)
2. `DIRECT_URL` / `DATABASE_URL`
3. Fallback otomatis ke PostgreSQL lokal `localhost:1000` (`pixtale`)

---

## 🛠️ Menjalankan Secara Lokal

```bash
cd applications/api
cp .env.example .env
npm ci
npm run db:create
npm run migrate
npm run seed
npm test
npm run dev
```

### Skrip Penting

| Perintah | Kegunaan |
| --- | --- |
| `npm run dev` | Menjalankan API dalam mode development (`nodemon`, port `5000`) |
| `npm run start` | Menjalankan server production (`node server.js`) |
| `npm run db:create` | Membuat database `pixtale` bila belum tersedia |
| `npm run migrate` | Menjalankan 11 migrasi skema (11 tabel PostgreSQL) |
| `npm run seed` | Mengisi 4 seeder data awal (8 akun, kategori, post `#hashtag`, story 24 jam) |
| `npm run db:reset` | Reset penuh: `db:create` → `migrate:undo:all` → `migrate` → `seed` |
| `npm test` | Menjalankan seluruh unit & HTTP integration test (`47` test) |

---

## 👤 Akun Seed Default (Password: `123`)

| Username | Email | Role |
| --- | --- | --- |
| `testsadmin` | `tests@mail.com` | `admin` |
| `dino` | `dino@mail.com` | `user` |
| `dina` | `dina@mail.com` | `user` |
| `vincent` | `vincent@owner.com` | `admin` |
| `adminmail` | `admin@mail.com` | `admin` |
| `admin` | `admin@pixtale.com` | `admin` |
| `jane` | `jane@pixtale.com` | `user` |
| `john` | `john@pixtale.com` | `user` |

---

## 📚 Dokumentasi Lengkap

- [Indeks Dokumentasi PixTale](../../documentations/README.md)
- [Arsitektur Sistem](../../documentations/architecture/ARCHITECTURE.md)
- [Skema Database & ERD (11 Tabel)](../../documentations/architecture/DATABASE_SCHEMA.md)
- [Referensi API & Daftar 49 Endpoint](../../documentations/api/API_REFERENCE.md)
- [Spesifikasi OpenAPI 3.0.3 JSON](../../documentations/api/openapi.json)
