# Panduan Setup, Pengujian & Deployment — PixTale

Panduan ini mencakup cara menjalankan **PixTale** di lingkungan lokal maupun Docker Compose, konfigurasi database & media cloud opsional, serta perintah verifikasi otomatis.

---

## 1. Prasyarat

- **Node.js** `>= 20` (teruji di Node `24.x`) & **npm**
- **PostgreSQL** `16` / `17` lokal pada port `1000` (atau akun cloud PostgreSQL seperti **Neon**), **atau** Docker Desktop untuk menjalankan lewat `docker compose`

---

## 2. Cara Cepat — Docker Compose (1 Perintah)

Dari direktori root repositori:

```bash
docker compose up --build
```

Layanan yang otomatis aktif:
| Layanan | Alamat Lokal | Keterangan |
| --- | --- | --- |
| **PostgreSQL** | `localhost:1000` | Database `pixtale` (`postgres` / `postgres`) |
| **PixTale API** | `http://localhost:3520` | REST API & Swagger di `/api/docs` |
| **PixTale UI & CMS** | `http://localhost:5020` | Member Feed & Admin CMS `/admin` |

> Jalankan migrasi & seeder pada kontainer API bila memulai dari volume database baru:
> ```bash
> docker compose exec api npm run migrate
> docker compose exec api npm run seed
> ```

---

## 3. Setup Development Lokal

### A. Backend API (`applications/api`)

1. Salin berkas contoh environment:
   ```bash
   cd applications/api
   cp .env.example .env
   ```
2. Atur koneksi database pada `.env`:
   - **Mode Lokal Default**: Biarkan `NEON_DATABASE_URL` dan `DATABASE_URL` kosong. Backend otomatis terhubung ke PostgreSQL lokal `localhost:1000` (`DB_NAME=pixtale`).
   - **Mode Cloud (Neon)**: Isi `NEON_DATABASE_URL` (dengan `sslmode=require`). Saat `NODE_ENV=test`, URL Neon dilewati otomatis demi keamanan pengujian.
3. *(Opsional)* **Mode Media Cloud (Cloudinary)**:
   - Kosongkan seluruh variabel `CLOUDINARY_*` untuk menyimpan file di `applications/api/files/`.
   - Isi `CLOUDINARY_URL` atau trio `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` untuk mengunggah media langsung ke Cloudinary.
4. Instal dependensi, siapkan database, dan jalankan server:
   ```bash
   npm ci
   npm run db:create
   npm run migrate
   npm run seed
   npm run dev
   ```
   API aktif di `http://localhost:5000` (Swagger UI: `http://localhost:5000/api/docs`).

### B. Frontend Web & Admin CMS (`applications/ui`)

1. Salin berkas contoh environment:
   ```bash
   cd applications/ui
   cp .env.example .env.local
   ```
   Pastikan `NEXT_PUBLIC_API_URL` dan `NEXT_PUBLIC_API_BASE_URL` mengarah ke URL backend (`http://localhost:5000` untuk dev lokal atau `http://localhost:3520` untuk Docker).
2. Instal dependensi dan jalankan server development:
   ```bash
   npm ci
   npm run dev
   ```
   Aplikasi aktif di `http://localhost:3000`.

---

## 4. Verifikasi & Pengujian Otomatis

```bash
# 1. Backend API (47 unit & HTTP integration test)
cd applications/api
npm test

# 2. Frontend UI (34 Vitest test, Oxlint, dan Next.js 16 production build)
cd applications/ui
npm test
npm run lint
npm run build
```

---

## 5. Checklist Deployment Production

- [ ] Atur `NODE_ENV=production` dan `JWT_SECRET` acak yang kuat (minimal 32 karakter).
- [ ] Isi `CORS_ALLOW_ORIGINS` secara eksplisit sesuai domain frontend production (hindari `*`).
- [ ] Gunakan PostgreSQL persisten (mis. Neon) dan jalankan `npm run migrate` sebelum start server.
- [ ] Untuk platform hosting ephemeral (tanpa disk persisten), aktifkan variabel `CLOUDINARY_*` agar unggahan foto Post, Story, dan Avatar tersimpan permanen.
- [ ] Verifikasi endpoint `GET /health` mengembalikan `databaseReady: true` dan `status: "healthy"`.
