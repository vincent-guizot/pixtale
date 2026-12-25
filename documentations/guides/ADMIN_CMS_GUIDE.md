# Panduan Operasional Panel Admin CMS — PixTale

Panel **Admin CMS** terintegrasi di dalam aplikasi Next.js (`applications/ui`) pada rute `/admin/**` dengan tata letak desktop mandiri (*sidebar + tabel lebar*), terpisah dari shell mobile Member (`max-w-[440px]`).

---

## 1. Akses & Alur Login Admin

1. Buka `/login`.
2. Gunakan tombol cepat **Demo Admin CMS** (`tests@mail.com` / password `123`) atau login dengan akun ber-role `admin` lainnya.
3. Sistem otomatis mengarahkan akun `admin` ke `/admin`.
4. Untuk meninjau tampilan Member tanpa logout, klik tombol **Lihat Feed Member** pada sidebar/header CMS. Dari tampilan Member, klik lencana **CMS** di header atau tombol **Panel Admin CMS** di `/profile` untuk kembali ke `/admin`.

> **Keamanan Akses**: Jika pengguna ber-role `user` (Member) mengakses `/admin/**`, `AdminRoute` akan mengarahkannya kembali ke `/`, dan seluruh endpoint `/admin/**`, `/monitoring`, `/activities`, serta `PUT/DELETE /categories/:id` akan menolak dengan status `403 Forbidden`.

---

## 2. Daftar Modul Admin CMS (8 Halaman)

| Rute | Modul | Kemampuan Utama |
| --- | --- | --- |
| `/admin` | **Overview KPI** | Kartu statistik real-time (Total Pengguna + rincian Member/Admin/Suspended, Laporan Terbuka, Total Postingan, Story Aktif 24 Jam, Total Komentar, Total Suka & Simpan, Kategori) serta daftar 5 postingan dan 5 akun terbaru. |
| `/admin/categories` | **Kategori Konten** | Tambah, ubah (`name` & `description`), dan hapus kategori konten. Kategori yang masih digunakan oleh post dilindungi penolakan `409 Conflict`. |
| `/admin/posts` | **Moderasi Post** | Pencarian berdasarkan caption/`#hashtag`, filter kategori, paginasi, tautan langsung ke permalink `/posts/[id]`, serta penghapusan post melanggar. |
| `/admin/stories` | **Moderasi Story 24j** | Filter status (`Semua`, `Aktif < 24 Jam`, `Kedaluwarsa`), pratinjau kartu gambar, jumlah penonton unik (`viewsCount`), waktu kedaluwarsa, dan hapus story. |
| `/admin/comments` | **Moderasi Komentar** | Pencarian isi pesan komentar, pratinjau tautan target postingan, dan hapus komentar bermasalah. |
| `/admin/reports` | **Antrean Laporan** | Filter status (`open`/`resolved`/`dismissed`/`all`) & target (`post`/`comment`/`story`/`user`), pratinjau langsung konten terlapor, serta aksi **Hapus Konten**, **Suspend Akun**, atau **Tolak**. |
| `/admin/users` | **Manajemen User** | Pencarian pengguna, filter role & status (`Aktif`/`Ditangguhkan`), ubah role, **Suspend (1/7/30 hari atau Permanen)**, **Aktifkan Kembali (Unsuspend)**, dan hapus akun. |
| `/admin/monitoring` | **Monitoring & Log** | Pemantauan status koneksi database & provider (`local`/`neon`), uptime server, total & error request, memori Node.js (RSS/Heap), dan tabel 100 aktivitas HTTP terakhir (auto-refresh 15 detik). |

---

## 3. Pengaman Operasional (*Guardrails*)

- **Anti-Lockout Admin**: Tombol ubah role, suspend, dan hapus akun dinonaktifkan pada baris akun admin yang sedang login di UI, dan divalidasi ulang di `AdminService` (`400 Bad Request`) agar admin tidak mencabut akses, menangguhkan, atau menghapus akunnya sendiri secara tidak sengaja.
- **Integritas Kategori**: Penghapusan kategori hanya berhasil bila tidak ada postingan yang masih merujuk `categoryId` tersebut.
- **Sinkronisasi Cache Instan**: Setiap aksi moderasi (hapus post, story, komentar, kategori, atau ubah role) otomatis memperbarui cache KPI dan daftar konten melalui invalidasi TanStack Query.
