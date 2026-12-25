# Skema Basis Data — PixTale

Basis data **PixTale** menggunakan **PostgreSQL** dengan manajemen skema berbasis **Sequelize CLI** (13 tabel, 14 migrasi, 5 seeder).

---

## 1. Diagram Relasi Entitas (ERD)

```mermaid
erDiagram
    Users ||--o| Profiles : "memiliki 1 profil"
    Users ||--o{ Posts : "membuat"
    Categories ||--o{ Posts : "mengelompokkan"
    Users ||--o{ Comments : "menulis"
    Posts ||--o{ Comments : "memiliki"
    Users ||--o{ Likes : "menyukai"
    Posts ||--o{ Likes : "disukai"
    Users ||--o{ Follows : "followerId"
    Users ||--o{ Follows : "followingId"
    Users ||--o{ Bookmarks : "menyimpan"
    Posts ||--o{ Bookmarks : "disimpan"
    Users ||--o{ Notifications : "recipientId / actorId"
    Posts ||--o{ Notifications : "postId (opsional)"
    Users ||--o{ Stories : "mengunggah 24j"
    Stories ||--o{ StoryViews : "dilihat"
    Users ||--o{ StoryViews : "viewerId"
    Posts ||--o{ PostMedia : "memiliki hingga 5 foto"
    Comments ||--o{ Comments : "parentId (reply 1-level)"
    Users ||--o{ Reports : "reporterId / resolvedBy"
```

---

## 2. Daftar Tabel (13 Tabel)

### 1. `Users`
| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| `id` | `SERIAL` | Primary Key |
| `username` | `VARCHAR(50)` | `UNIQUE`, `NOT NULL` |
| `email` | `VARCHAR(100)` | `UNIQUE`, `NOT NULL` |
| `password` | `VARCHAR(255)` | `NOT NULL` (hash `bcryptjs`) |
| `role` | `VARCHAR(20)` | `DEFAULT 'user'` (`'user'` atau `'admin'`) |
| `isSuspended` | `BOOLEAN` | `DEFAULT false` (status penangguhan akun) |
| `suspendedUntil` | `TIMESTAMP` | Nullable (`NULL` = permanen bila `isSuspended = true`) |
| `suspensionReason` | `TEXT` | Nullable (alasan penangguhan yang ditampilkan saat login) |
| `createdAt`, `updatedAt` | `TIMESTAMP` | Otomatis Sequelize |

### 2. `Profiles`
| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| `id` | `SERIAL` | Primary Key |
| `fullName` | `VARCHAR(100)` | Nullable |
| `bio` | `TEXT` | Nullable |
| `avatarUrl` | `TEXT` | URL avatar lokal `/files/...` atau eksternal |
| `userId` | `INTEGER` | `UNIQUE`, `NOT NULL`, FK → `Users.id` (`CASCADE`) |
| `createdAt`, `updatedAt` | `TIMESTAMP` | Otomatis Sequelize |

### 3. `Categories`
| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| `id` | `SERIAL` | Primary Key |
| `name` | `VARCHAR(100)` | `NOT NULL` |
| `description` | `TEXT` | Nullable |
| `createdAt`, `updatedAt` | `TIMESTAMP` | Otomatis Sequelize |

> Penghapusan kategori pada `DELETE /categories/:id` dilindungi oleh pengecekan bisnis: jika masih terdapat `Posts` yang merujuk kategori tersebut, API mengembalikan `409 Conflict`.

### 4. `Posts`
| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| `id` | `SERIAL` | Primary Key |
| `caption` | `TEXT` | Mendukung ekstraksi `#hashtag` |
| `imageUrl` | `TEXT` | URL gambar lokal `/files/...` atau cloud |
| `userId` | `INTEGER` | `NOT NULL`, FK → `Users.id` (`CASCADE`) |
| `categoryId` | `INTEGER` | `NOT NULL`, FK → `Categories.id` |
| `createdAt`, `updatedAt` | `TIMESTAMP` | Otomatis Sequelize |

### 5. `Comments`
| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| `id` | `SERIAL` | Primary Key |
| `message` | `TEXT` | `NOT NULL` |
| `userId` | `INTEGER` | `NOT NULL`, FK → `Users.id` (`CASCADE`) |
| `postId` | `INTEGER` | `NOT NULL`, FK → `Posts.id` (`CASCADE`) |
| `parentId` | `INTEGER` | Nullable, FK → `Comments.id` (`CASCADE`) untuk reply 1-level |
| `createdAt`, `updatedAt` | `TIMESTAMP` | Otomatis Sequelize |

### 6. `Likes`
| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| `userId` | `INTEGER` | Composite Primary Key, FK → `Users.id` (`CASCADE`) |
| `postId` | `INTEGER` | Composite Primary Key, FK → `Posts.id` (`CASCADE`) |
| `createdAt`, `updatedAt` | `TIMESTAMP` | Otomatis Sequelize |

### 7. `Follows`
| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| `followerId` | `INTEGER` | Composite Primary Key, FK → `Users.id` (`CASCADE`) |
| `followingId` | `INTEGER` | Composite Primary Key, FK → `Users.id` (`CASCADE`) |
| `createdAt`, `updatedAt` | `TIMESTAMP` | Otomatis Sequelize |

Indeks: `Follows(followingId)` dan `Follows(followerId)`.

### 8. `Bookmarks`
| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| `id` | `SERIAL` | Primary Key |
| `userId` | `INTEGER` | `NOT NULL`, FK → `Users.id` (`CASCADE`) |
| `postId` | `INTEGER` | `NOT NULL`, FK → `Posts.id` (`CASCADE`) |
| `parentId` | `INTEGER` | Nullable, FK → `Comments.id` (`CASCADE`) untuk reply 1-level |
| `createdAt`, `updatedAt` | `TIMESTAMP` | Otomatis Sequelize |

Constraint & indeks: `UNIQUE (userId, postId)` (`bookmarks_user_id_post_id_unique`) dan indeks `bookmarks_post_id_idx` pada `postId`.

### 9. `Notifications`
| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| `id` | `SERIAL` | Primary Key |
| `type` | `VARCHAR(20)` | `'like'`, `'comment'`, `'follow'`, `'reply'`, atau `'mention'` |
| `message` | `TEXT` | `NOT NULL` |
| `isRead` | `BOOLEAN` | `DEFAULT false` |
| `recipientId` | `INTEGER` | `NOT NULL`, FK → `Users.id` (`CASCADE`) |
| `actorId` | `INTEGER` | `NOT NULL`, FK → `Users.id` (`CASCADE`) |
| `postId` | `INTEGER` | **Nullable** (`NULL` untuk notifikasi tipe `'follow'`), FK → `Posts.id` (`CASCADE`) |
| `createdAt`, `updatedAt` | `TIMESTAMP` | Otomatis Sequelize |

### 10. `Stories`
| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| `id` | `SERIAL` | Primary Key |
| `userId` | `INTEGER` | `NOT NULL`, FK → `Users.id` (`CASCADE`) |
| `imageUrl` | `TEXT` | `NOT NULL` (Story khusus gambar) |
| `expiresAt` | `TIMESTAMP` | `NOT NULL` (`createdAt + 24 jam`) |
| `createdAt`, `updatedAt` | `TIMESTAMP` | Otomatis Sequelize |

Indeks: `stories_expires_at_idx (expiresAt)` dan `stories_user_expires_idx (userId, expiresAt)`.

### 11. `StoryViews`
| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| `storyId` | `INTEGER` | Composite Primary Key, FK → `Stories.id` (`CASCADE`) |
| `viewerId` | `INTEGER` | Composite Primary Key, FK → `Users.id` (`CASCADE`) |
| `viewedAt` | `TIMESTAMP` | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` |

### 12. `PostMedia`
| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| `id` | `SERIAL` | Primary Key |
| `postId` | `INTEGER` | `NOT NULL`, FK → `Posts.id` (`CASCADE`) |
| `imageUrl` | `TEXT` | `NOT NULL` |
| `sortOrder` | `INTEGER` | `NOT NULL`, `DEFAULT 0` (maks 5 foto per post) |
| `createdAt`, `updatedAt` | `TIMESTAMP` | Otomatis Sequelize |

Indeks: `post_media_post_sort_idx (postId, sortOrder)`.

### 13. `Reports`
| Kolom | Tipe | Keterangan |
| --- | --- | --- |
| `id` | `SERIAL` | Primary Key |
| `reporterId` | `INTEGER` | `NOT NULL`, FK → `Users.id` (`CASCADE`) |
| `targetType` | `VARCHAR(20)` | `'post'`, `'comment'`, `'story'`, atau `'user'` |
| `targetId` | `INTEGER` | `NOT NULL` |
| `reason` | `VARCHAR(30)` | `'spam'`, `'inappropriate'`, `'harassment'`, `'copyright'`, atau `'other'` |
| `description` | `TEXT` | Nullable |
| `status` | `VARCHAR(20)` | `'open'`, `'resolved'`, atau `'dismissed'` (`DEFAULT 'open'`) |
| `resolvedBy` | `INTEGER` | Nullable, FK → `Users.id` (`SET NULL`) |
| `resolutionNote` | `TEXT` | Nullable |
| `resolvedAt` | `TIMESTAMP` | Nullable |
| `createdAt`, `updatedAt` | `TIMESTAMP` | Otomatis Sequelize |

Indeks: `reports_status_created_idx (status, createdAt)` dan `reports_target_idx (targetType, targetId)`.

---

## 3. Urutan Migrasi & Seeder

### Migrasi (`applications/api/migrations/`)
1. `20260820000001-create-users.js`
2. `20260820000002-create-profiles.js`
3. `20260820000003-create-categories.js`
4. `20260820000004-create-posts.js`
5. `20260820000005-create-comments.js`
6. `20260820000006-create-likes.js`
7. `20260820000007-create-notifications.js`
8. `20261022000001-add-indexes.js`
9. `20261022000002-create-follows-and-update-notifications.js`
10. `20261128000001-create-bookmarks.js`
11. `20261225000001-create-stories-and-story-views.js`
12. `20261225000002-create-post-media.js`
13. `20261225000003-add-comment-parent-id.js`
14. `20261225000004-create-reports-and-user-suspension.js`

### Seeder (`applications/api/seeders/`)
1. `20260820000001-demo-users.js` — 8 akun standar + profil awal (idempoten)
2. `20260820000002-demo-categories.js` — kategori konten awal
3. `20260820000003-demo-posts-interactions.js` — postingan foto ber-`#hashtag`, komentar, like, dan relasi follow
4. `20261225000001-demo-stories.js` — story aktif 24 jam dengan timestamp relatif (`NOW() + 24h`)
5. `20261225000002-demo-v15-engagement.js` — post Carousel 3 foto, komentar berbalas + `@mention`, dan contoh laporan (`open` & `resolved`)

---

## 4. Akun Seed Bawaan (Password: `123`)

| Username | Email | Role | Keterangan |
| --- | --- | --- | --- |
| `testsadmin` | `tests@mail.com` | `admin` | Tombol 1-klik **Demo Admin CMS** di `/login` |
| `dino` | `dino@mail.com` | `user` | Tombol 1-klik **Demo Member** di `/login` |
| `dina` | `dina@mail.com` | `user` | Akun Member tambahan |
| `vincent` | `vincent@owner.com` | `admin` | Akun Owner/Admin |
| `adminmail` | `admin@mail.com` | `admin` | Akun Admin tambahan |
| `admin` | `admin@pixtale.com` | `admin` | Akun Admin PixTale |
| `jane` | `jane@pixtale.com` | `user` | Akun kreator demo |
| `john` | `john@pixtale.com` | `user` | Akun kreator demo |
