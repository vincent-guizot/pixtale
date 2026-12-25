# 🎨 PixTale UI & Admin CMS

Frontend web client dan panel desktop Admin CMS terintegrasi untuk **PixTale** — dibangun menggunakan **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4**, **Radix UI**, **Framer Motion**, **TanStack React Query**, dan **Zustand**.

---

## ✨ Fitur & Struktur Rute

### 1. Member Experience (Mobile-First Shell `max-w-[440px]`)
- `/login` & `/register` — Autentikasi + tombol 1-klik **Demo Member** (`dino@mail.com`) & **Demo Admin CMS** (`tests@mail.com`).
- `/` — Feed *Untukmu* & *Mengikuti* dengan **Stories 24 Jam** (fullscreen viewer + progress bar + view count) dan *infinite scroll*.
- `/explore` — Pencarian **Postingan** (filter kategori & `#hashtag`) dan **Akun** beserta tombol Follow cepat.
- `/create` & `/posts/[id]/edit` — Unggah dan sunting postingan foto.
- `/posts/[id]` — Halaman permalink mandiri lengkap dengan salin link, Like, Bookmark, dan Komentar.
- `/notifications` — Notifikasi in-app (`like`, `comment`, `follow`) dengan tandai dibaca.
- `/profile` & `/users/[username]` — Profil, tab *Postingan* / *Tersimpan*, Edit Profil, **Ganti Password**, tombol **Keluar** eksplisit, dan pintasan **Panel Admin CMS** bagi admin.

### 2. Integrated Desktop Admin CMS (`/admin/**`)
- `/admin` — Overview KPI & ringkasan konten/pengguna terbaru.
- `/admin/categories` — CRUD kategori konten.
- `/admin/posts` — Moderasi postingan (pencarian, filter kategori, paginasi, hapus).
- `/admin/stories` — Moderasi story 24 jam (`all` / `active` / `expired`, views count, hapus).
- `/admin/comments` — Moderasi komentar.
- `/admin/users` — Manajemen pengguna (ubah role `admin` ↔ `user` & hapus akun dengan anti-self-lockout).
- `/admin/monitoring` — Pemantauan status database, memori, uptime, dan 100 aktivitas HTTP terakhir.

---

## 💻 Menjalankan Secara Lokal

```bash
cd applications/ui
cp .env.example .env.local
npm ci
npm run dev
```

### Skrip Penting

| Perintah | Kegunaan |
| --- | --- |
| `npm run dev` | Menjalankan server development Next.js (port `3000`) |
| `npm run build` | Membangun bundle production (`next build`) |
| `npm run start` | Menjalankan server production hasil build |
| `npm run lint` | Menjalankan linter `oxlint src` |
| `npm test` | Menjalankan unit & component test Vitest (`34` test) |

---

## 📚 Dokumentasi Lengkap

- [Indeks Dokumentasi PixTale](../../documentations/README.md)
- [Spesifikasi Produk & MVP v1.0](../../documentations/product/MVP.md)
- [Panduan Operasional Admin CMS](../../documentations/guides/ADMIN_CMS_GUIDE.md)
- [Panduan Setup & Deployment](../../documentations/guides/SETUP_AND_DEPLOYMENT.md)
