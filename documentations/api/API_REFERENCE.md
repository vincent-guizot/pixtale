# Referensi API — PixTale API

Spesifikasi OpenAPI 3.0.3 lengkap (46 paths, 54 operasi, 18 schemas) tersedia pada [openapi.json](./openapi.json) serta Swagger UI interaktif di `GET /api/docs` dan `GET /api/docs.json`.

---

## 1. Kontrak Response Standar (6-Key Envelope)

Seluruh endpoint PixTale API mengembalikan payload JSON seragam dengan 6 kunci utama dan header `X-Request-Id`:

### Response Sukses
```json
{
  "success": true,
  "message": "Posts fetched successfully",
  "data": [],
  "meta": {
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 24,
      "totalPages": 3,
      "hasNextPage": true,
      "hasPrevPage": false
    }
  },
  "error": null,
  "requestId": "6f7d2f0e-4d5a-4f33-b7c1-82b8d573d1c9"
}
```

### Response Error
```json
{
  "success": false,
  "message": "Conflict",
  "data": null,
  "meta": null,
  "error": {
    "code": "CONFLICT",
    "details": "Category is still used by 4 post(s)"
  },
  "requestId": "6f7d2f0e-4d5a-4f33-b7c1-82b8d573d1c9"
}
```

### Kode Error Umum
| HTTP Status | `error.code` | Keterangan |
| --- | --- | --- |
| `400` | `BAD_REQUEST` / `VALIDATION_ERROR` | Payload tidak valid, ID salah, atau proteksi aksi mandiri admin |
| `401` | `UNAUTHORIZED` | Header `Authorization: Bearer <token>` tidak ada atau token kedaluwarsa |
| `403` | `FORBIDDEN` | Role bukan `admin` atau bukan pemilik resource |
| `404` | `NOT_FOUND` | Endpoint atau data tidak ditemukan (termasuk Story kedaluwarsa) |
| `409` | `CONFLICT` | Duplikat email/username atau hapus kategori yang masih dipakai post |
| `500` | `INTERNAL_ERROR` | Kesalahan internal server (detail disanitasi saat `NODE_ENV=production`) |

---

## 2. Daftar Seluruh Endpoint (54 Operasi)

### Observability
| Method | Endpoint | Akses | Ringkasan |
| --- | --- | --- | --- |
| `GET` | `/health` | Publik | Status kesehatan layanan, kesiapan DB, dan provider DB |
| `GET` | `/version` | Publik | Versi API dan versi runtime Node.js |
| `GET` | `/public` | Publik | Metadata publik layanan dan tautan dokumentasi |
| `GET` | `/monitoring` | Admin | Metrik runtime server (uptime, total/error request, memori) |
| `GET` | `/activities` | Admin | Riwayat 100 aktivitas HTTP terakhir beserta `requestId` |

### Auth
| Method | Endpoint | Akses | Ringkasan |
| --- | --- | --- | --- |
| `POST` | `/register` | Publik | Registrasi akun Member baru (`role: user`) |
| `POST` | `/login` | Publik | Login dan mendapatkan `access_token` (JWT) + profil user |

### Posts & Bookmarks
| Method | Endpoint | Akses | Ringkasan |
| --- | --- | --- | --- |
| `GET` | `/posts` | JWT | Daftar post (`categoryId`, `userId`, `search`, `tag`, `feed=following`, `page`, `limit`) |
| `POST` | `/posts` | JWT | Buat post baru (JSON `imageUrl`/`mediaUrls` maks 5 foto atau `multipart/form-data`) |
| `GET` | `/posts/{id}` | JWT | Detail post lengkap beserta `Comments`, `likedBy`, `isLiked`, `isBookmarked` |
| `PUT` | `/posts/{id}` | JWT (Owner) | Perbarui caption, gambar, atau kategori post milik sendiri |
| `DELETE` | `/posts/{id}` | JWT (Owner/Admin) | Hapus post |
| `POST` | `/posts/{id}/bookmark` | JWT | Toggle simpan / batal simpan post |
| `GET` | `/users/me/bookmarks` | JWT | Daftar post tersimpan milik user login |

### Stories (24 Jam)
| Method | Endpoint | Akses | Ringkasan |
| --- | --- | --- | --- |
| `GET` | `/stories` | JWT | Daftar story aktif (`expiresAt > NOW()`) dikelompokkan per kreator |
| `POST` | `/stories` | JWT | Unggah story gambar baru (otomatis kedaluwarsa dalam 24 jam) |
| `POST` | `/stories/{id}/view` | JWT | Tandai story sebagai telah dilihat (idempoten per viewer) |
| `DELETE` | `/stories/{id}` | JWT (Owner/Admin) | Hapus story |

### Users & Follow
| Method | Endpoint | Akses | Ringkasan |
| --- | --- | --- | --- |
| `GET` | `/users` | JWT | Cari akun berdasarkan `username` atau `fullName` (`search`, `page`, `limit`) |
| `GET` | `/users/suggestions` | JWT | Rekomendasi akun untuk diikuti |
| `GET` | `/users/{username}` | JWT | Profil publik user beserta statistik followers/following |
| `POST` | `/users/{id}/follow` | JWT | Toggle follow / unfollow user |
| `GET` | `/users/{id}/followers` | JWT | Daftar pengikut (*followers*) |
| `GET` | `/users/{id}/following` | JWT | Daftar akun yang diikuti (*following*) |

### Profile, Upload, Categories, Comments, Likes & Notifications
| Method | Endpoint | Akses | Ringkasan |
| --- | --- | --- | --- |
| `GET` | `/profile` | JWT | Ambil profil milik akun yang login |
| `PUT` | `/profile` | JWT | Perbarui `fullName`, `bio`, dan `avatarUrl` / file avatar |
| `PUT` | `/profile/password` | JWT | Ganti password (`currentPassword`, `newPassword` min 6 karakter) |
| `POST` | `/upload` | JWT | Upload file gambar (field `image`, maks `5 MB`) |
| `GET` | `/categories` | JWT | Daftar seluruh kategori konten |
| `POST` | `/categories` | JWT (Admin) | Tambah kategori baru |
| `PUT` | `/categories/{id}` | JWT (Admin) | Perbarui nama/deskripsi kategori |
| `DELETE` | `/categories/{id}` | JWT (Admin) | Hapus kategori (menolak `409` bila masih digunakan post) |
| `POST` | `/comments` | JWT | Tambah komentar atau balasan 1-level (`parentId` opsional) + notifikasi `@mention` |
| `DELETE` | `/comments/{id}` | JWT (Owner) | Hapus komentar milik sendiri |
| `POST` | `/likes/{postId}` | JWT | Sukai sebuah post |
| `DELETE` | `/likes/{postId}` | JWT | Batalkan suka pada post |
| `GET` | `/notifications` | JWT | Daftar notifikasi in-app (`like`, `comment`, `follow`, `reply`, `mention`) |
| `PUT` | `/notifications/{id}/read` | JWT | Tandai satu notifikasi telah dibaca |
| `PUT` | `/notifications/read-all` | JWT | Tandai seluruh notifikasi telah dibaca |
| `POST` | `/reports` | JWT | Kirim laporan konten/akun (`post`, `comment`, `story`, `user`) ke antrean Admin |

### Admin CMS (`/admin/**`)
| Method | Endpoint | Akses | Ringkasan |
| --- | --- | --- | --- |
| `GET` | `/admin/overview` | Admin | KPI ringkasan (termasuk `openReportsCount` & `suspendedUsersCount`), 5 post & user terbaru |
| `GET` | `/admin/users` | Admin | Daftar seluruh akun (`search`, `role`, `status=active|suspended`, `page`, `limit`) |
| `PATCH` | `/admin/users/{id}/role` | Admin | Ubah role `admin` ↔ `user` (blokir cabut role diri sendiri) |
| `PATCH` | `/admin/users/{id}/suspend` | Admin | Tangguhkan akun Member (`durationDays`: `1/7/30` atau `null` permanen, + `reason`) |
| `PATCH` | `/admin/users/{id}/unsuspend` | Admin | Aktifkan kembali akun yang sedang ditangguhkan |
| `DELETE` | `/admin/users/{id}` | Admin | Hapus akun pengguna (blokir hapus akun sendiri) |
| `GET` | `/admin/posts` | Admin | Daftar seluruh post untuk moderasi (`search`, `categoryId`, `page`, `limit`) |
| `DELETE` | `/admin/posts/{id}` | Admin | Hapus post melanggar |
| `GET` | `/admin/stories` | Admin | Daftar seluruh story (`status=all|active|expired`, `page`, `limit`) |
| `DELETE` | `/admin/stories/{id}` | Admin | Hapus story melanggar |
| `GET` | `/admin/comments` | Admin | Daftar seluruh komentar (`search`, `page`, `limit`) |
| `DELETE` | `/admin/comments/{id}` | Admin | Hapus komentar melanggar |
| `GET` | `/admin/reports` | Admin | Antrean laporan komunitas (`status`, `targetType`, `page`, `limit`) beserta pratinjau target |
| `PATCH` | `/admin/reports/{id}` | Admin | Tindak lanjuti laporan (`dismiss`, `resolve`, `delete_target`, `suspend_user`) |

---

## 3. Contoh Penggunaan Cepat (cURL)

```bash
# 1. Login sebagai Demo Admin CMS
curl -X POST http://localhost:5000/login \
  -H "Content-Type: application/json" \
  -d '{"email":"tests@mail.com","password":"123"}'

# 2. Ambil feed berfilter hashtag #sunset dengan paginasi
curl "http://localhost:5000/posts?tag=sunset&page=1&limit=6" \
  -H "Authorization: Bearer <ACCESS_TOKEN>"

# 3. Ambil overview KPI Admin CMS
curl "http://localhost:5000/admin/overview" \
  -H "Authorization: Bearer <ADMIN_TOKEN>"
```
