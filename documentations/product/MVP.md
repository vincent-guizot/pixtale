# Spesifikasi Produk & MVP v1.0 — PixTale

Dokumen ini merumuskan tujuan produk, batasan MVP v1.0, arsitektur pengalaman pengguna (**Member** & **Admin CMS**), serta peta jalan pengembangan **PixTale**.

---

## 1. Visi & Posisi Produk

**PixTale** adalah aplikasi media sosial berbagi momen visual (*photo-first social platform* bergaya Instagram) yang dirancang sebagai **portfolio / showcase application** — bersih, realistis, responsif, serta siap didemokan secara lokal maupun online tanpa membebani infrastruktur dengan layanan transcoding video atau antrean terdistribusi yang berat.

### Alur Inti (*Core Loop*)
1. **Member**: `Login / Register` → `Lihat Feed & Stories 24 Jam` → `Follow Kreator` → `Like / Komentar / Simpan` → `Jelajahi Hashtag & Cari Akun di Explore` → `Unggah Foto / Story Baru` → `Terima Notifikasi`.
2. **Admin (CMS)**: `Login Admin` → `Otomatis Masuk ke Dashboard /admin` → `Pantau KPI & Aktivitas` → `Kelola Kategori` → `Moderasi Post, Story, Komentar, & Akun Pengguna`.

---

## 2. Keputusan Desain Utama

| Dimensi | Keputusan MVP v1.0 |
| --- | --- |
| **Target Penggunaan** | Portfolio / showcase yang siap demo lokal (`localhost:1000` PostgreSQL) maupun cloud (Neon + Cloudinary opsional). |
| **Layout Member** | **Mobile-First App Style** — kolom tengah terfokus (`max-w-[440px]`) di seluruh ukuran layar dengan navigasi bawah (*bottom nav*) tetap. |
| **Layout Admin CMS** | **Integrated Desktop Console** di `applications/ui` pada rute `/admin/**` (satu deployment Next.js, layout desktop terpisah dari shell mobile Member). |
| **Akses & Privasi** | **Wajib login untuk seluruh halaman** aplikasi (hanya `/login` dan `/register` yang terbuka untuk tamu). Saat akun `admin` login, otomatis diarahkan ke `/admin` dengan tombol **"Lihat Feed Member"** untuk pratinjau. |
| **Penyimpanan Media** | **Adapter Lokal + Cloud Opsional** — default menyimpan ke `applications/api/files/` saat pengembangan lokal, dan otomatis mengunggah ke **Cloudinary** apabila variabel environment Cloudinary terisi. |
| **Pengalaman Demo** | Seeder menghasilkan akun standar + konten foto ber-hashtag + **Stories aktif** (timestamp relatif agar selalu hidup dalam jendela 24 jam), dilengkapi tombol **Demo Account** satu-klik di `/login` (`dino@mail.com` untuk Member & `tests@mail.com` untuk Admin, kata sandi `123`). |

---

## 3. Cakupan Fitur MVP v1.0

### A. Pengalaman Member (`/`, `/explore`, `/create`, `/notifications`, `/profile`, `/users/[username]`, `/posts/[id]`)
1. **Autentikasi & Kelola Akun**
   - Login, Register, tombol **Demo Login** cepat di `/login`.
   - Pengaturan Akun di `/profile`: **Ganti Password** (`PUT /profile/password`), Edit Profil + Avatar, dan tombol **Logout** yang jelas.
2. **Stories 24 Jam (Gambar)**
   - Bar lingkaran gradien di bagian atas halaman Home (cincin oranye-merah muda untuk story yang belum dilihat, abu-abu bila sudah dilihat semua).
   - Unggah foto Story baru (`POST /stories`), kedaluwarsa otomatis 24 jam (`expiresAt`).
   - Fullscreen Story Viewer dengan *progress bar* otomatis, navigasi ketuk kiri/kanan antar-item & antar-kreator, pencatatan status dilihat per pengguna (`POST /stories/:id/view`), serta hapus story milik sendiri (`DELETE /stories/:id`).
3. **Feed, Hashtag Klikabel, & Permalink Post**
   - Tab **For You** & **Following** dengan pemuatan bertahap (**Load More / Infinite Scroll**) menggunakan `meta.pagination`.
   - Parsing otomatis `#hashtag` di caption postingan — klik hashtag langsung mengarahkan ke `/explore?tag=<nama>` (`GET /posts?tag=...`).
   - Halaman permalink `/posts/[id]` lengkap dengan komentar, like, simpan, dan tombol **Copy Link** yang menyalin URL `/posts/[id]`.
4. **Explore & Pencarian Pengguna**
   - Pencarian terpadu: hasil **Akun Pengguna** (`GET /users?search=...` berdasarkan `username` / `fullName`) beserta tombol Follow cepat, serta grid **Postingan** berdasarkan kata kunci, kategori, atau `#hashtag` dengan pemuatan bertahap.
5. **Interaksi Sosial & Notifikasi**
   - Follow / Unfollow, daftar Followers & Following, Like / Unlike, Komentar, Bookmark (tab **Tersimpan** di profil), dan Notifikasi in-app (`read` / `read-all`).

### B. Admin CMS Terintegrasi (`/admin/**`)
Khusus pengguna ber-role `admin` (pengguna `user` biasa yang mengakses `/admin` otomatis diarahkan kembali ke `/`):
1. **Overview (`/admin`)**: Kartu KPI real-time (Total Users, Total Posts, Active Stories 24h, Total Comments, Total Likes, Total Categories) & ringkasan aktivitas terbaru.
2. **Categories (`/admin/categories`)**: CRUD lengkap kategori postingan (`GET`, `POST`, `PUT /categories/:id`, `DELETE /categories/:id`).
3. **Posts Moderation (`/admin/posts`)**: Pencarian, pratinjau gambar & caption, dan penghapusan postingan melanggar (`GET /admin/posts`, `DELETE /admin/posts/:id`).
4. **Stories Moderation (`/admin/stories`)**: Daftar story termasuk status aktif/kedaluwarsa & jumlah penonton, serta hapus story (`GET /admin/stories`, `DELETE /admin/stories/:id`).
5. **Comments Moderation (`/admin/comments`)**: Pencarian & hapus komentar (`GET /admin/comments`, `DELETE /admin/comments/:id`).
6. **Users Management (`/admin/users`)**: Pencarian akun, ubah role (`admin` ↔ `user` via `PATCH /admin/users/:id/role` dengan proteksi tidak mencabut akses diri sendiri), dan hapus akun (`DELETE /admin/users/:id`).
7. **System Monitoring (`/admin/monitoring`)**: Metrik runtime server (`/monitoring`) dan tabel log aktivitas HTTP terbaru (`/activities`).

---

## 4. Rilis v1.5 — Rich Social Engagement & Moderation Loop (Tersedia)

Fitur berikut telah ditambahkan di atas MVP v1.0:
1. **Multi-Photo Carousel (Maks 5 Foto)**: Tabel `PostMedia` (`sortOrder`), `Posts.imageUrl` tetap sebagai foto sampul, multi-upload & ubah urutan foto di `/create` & edit post, slider prev/next, dot indicator, counter `1/5`, dan badge jumlah foto di grid.
2. **Threaded Comment Replies (1-Level) & `@mention`**: Kolom `parentId` pada `Comments` dengan perataan otomatis 1-level ala Instagram agar proporsional di kolom mobile `440px`, parsing `@mention` klikabel ke `/users/[username]` pada caption & komentar, serta notifikasi in-app tipe `reply` dan `mention`.
3. **Report Content & Admin Reports Queue**: Member dapat melaporkan **Post, Komentar, Story, dan Akun User** (`POST /reports`) dengan alasan standar; Admin meninjau dan menindaklanjuti di `/admin/reports` (**Hapus Konten**, **Suspend Akun**, atau **Tolak**).
4. **Suspend / Ban Akun Sementara & Permanen**: Admin dapat menangguhkan akun Member selama `1/7/30 hari` atau permanen di `/admin/users` (atau dari `/admin/reports`) dan mengaktifkannya kembali; pengecekan suspend diterapkan saat `POST /login` (`403 Forbidden` beserta alasan & masa berlaku).

---

## 5. Di Luar Cakupan v1.5 (*Post-v1.5 Roadmap*)

- **v2.0**: Direct Message (DM) 1-on-1, Story Highlights permanen di profil, akun privat (*follow request approval*), dan analitik tren harian di Admin CMS.
- **Sengaja Ditunda**: Video Reels / transcoding FFmpeg, live streaming, filter AR, dan mesin rekomendasi berbasis ML.
