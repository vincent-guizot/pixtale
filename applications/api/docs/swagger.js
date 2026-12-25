/**
 * OpenAPI 3.0 spec ditulis manual (bukan swagger-jsdoc) supaya lebih
 * mudah dikontrol dan tidak bergantung pada parsing komentar JSDoc.
 * Mencakup SEMUA endpoint di aplikasi: Auth, Posts, Categories,
 * Comments, Likes, Profile, dan Notifications.
 */
const swaggerSpec = {
  openapi: "3.0.3",
  info: {
    title: "PixTale API",
    version: "1.0.0",
    description:
      "REST API platform media sosial visual PixTale — Express + Sequelize + PostgreSQL (Neon / lokal port 1000). Seluruh response memakai envelope 6-key { success, message, data, meta, error, requestId } dan header X-Request-Id.",
  },
  servers: [{ url: "/", description: "Current server" }],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
    schemas: {
      ErrorBody: {
        type: "object",
        nullable: true,
        required: ["code", "message"],
        properties: {
          code: { type: "string", example: "UNAUTHORIZED" },
          message: { type: "string", example: "Unauthorized" },
          details: { type: "string", nullable: true, example: "Invalid or expired token" },
        },
      },
      PaginationMeta: {
        type: "object",
        required: ["page", "limit", "total", "totalPages", "hasNextPage", "hasPrevPage"],
        properties: {
          page: { type: "integer", example: 1 },
          limit: { type: "integer", example: 20 },
          total: { type: "integer", example: 42 },
          totalPages: { type: "integer", example: 3 },
          hasNextPage: { type: "boolean", example: true },
          hasPrevPage: { type: "boolean", example: false },
        },
      },
      SuccessResponse: {
        type: "object",
        required: ["success", "message", "data", "meta", "error", "requestId"],
        properties: {
          success: { type: "boolean", example: true },
          message: { type: "string", example: "Operation successful" },
          data: {
            nullable: true,
            description: "Payload respons (object, array, atau null).",
          },
          meta: {
            type: "object",
            nullable: true,
            properties: {
              pagination: { $ref: "#/components/schemas/PaginationMeta" },
            },
          },
          error: { $ref: "#/components/schemas/ErrorBody", nullable: true, example: null },
          requestId: { type: "string", format: "uuid" },
        },
      },
      ErrorResponse: {
        type: "object",
        required: ["success", "message", "data", "meta", "error", "requestId"],
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string", example: "Unauthorized" },
          data: { type: "object", nullable: true, example: null },
          meta: { type: "object", nullable: true, example: null },
          error: { $ref: "#/components/schemas/ErrorBody" },
          requestId: { type: "string", format: "uuid" },
        },
      },
      User: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          username: { type: "string", example: "jane" },
          email: { type: "string", example: "jane@pixtale.com" },
          role: { type: "string", example: "user" },
          isSuspended: { type: "boolean", example: false },
          suspendedUntil: { type: "string", format: "date-time", nullable: true },
          suspensionReason: { type: "string", nullable: true },
          postsCount: { type: "integer", example: 4 },
          Profile: { $ref: "#/components/schemas/Profile", nullable: true },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      Profile: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          fullName: { type: "string", nullable: true, example: "Jane Doe" },
          bio: { type: "string", nullable: true, example: "Suka jalan-jalan & fotografi" },
          avatarUrl: {
            type: "string",
            nullable: true,
            example: "https://example.com/avatar.jpg",
          },
          userId: { type: "integer", example: 1 },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
          User: {
            type: "object",
            properties: {
              id: { type: "integer" },
              username: { type: "string" },
              email: { type: "string" },
              role: { type: "string" },
            },
          },
        },
      },
      Category: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          name: { type: "string", example: "Travel" },
          description: { type: "string", nullable: true, example: "Kategori Travel" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      PostMedia: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          imageUrl: { type: "string", example: "/files/photo-1.jpg" },
          sortOrder: { type: "integer", example: 0 },
        },
      },
      Post: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          caption: { type: "string", example: "Liburan ke Bali 🏝️ #travel @dina" },
          imageUrl: {
            type: "string",
            example: "https://example.com/image.jpg",
          },
          media: {
            type: "array",
            description: "Daftar media carousel (maks 5 foto, terurut berdasarkan sortOrder)",
            items: { $ref: "#/components/schemas/PostMedia" },
          },
          userId: { type: "integer", example: 2 },
          categoryId: { type: "integer", example: 1 },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
          likesCount: {
            type: "integer",
            example: 2,
            description: "Total like, selalu ada di list & detail",
          },
          commentsCount: {
            type: "integer",
            example: 3,
            description: "Total komentar (tersedia pada endpoint /admin/posts)",
          },
          isLiked: {
            type: "boolean",
            example: false,
            description: "true jika user login sudah me-like post ini (false untuk guest)",
          },
          isBookmarked: {
            type: "boolean",
            example: false,
            description: "true jika user login sudah menyimpan post ini (false untuk guest)",
          },
          User: {
            type: "object",
            properties: {
              id: { type: "integer" },
              username: { type: "string" },
              email: { type: "string" },
              Profile: { $ref: "#/components/schemas/Profile", nullable: true },
            },
          },
          Category: {
            type: "object",
            properties: { id: { type: "integer" }, name: { type: "string" } },
          },
          Comments: {
            type: "array",
            description:
              "Hanya ada di response GET /posts/{id} (detail), tidak di list",
            items: { $ref: "#/components/schemas/Comment" },
          },
          likedBy: {
            type: "array",
            description:
              "Daftar user yang like post ini. Hanya ada di response GET /posts/{id} (detail), tidak di list",
            items: {
              type: "object",
              properties: {
                id: { type: "integer" },
                username: { type: "string" },
              },
            },
          },
        },
      },
      Comment: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          message: { type: "string", example: "Keren banget!" },
          userId: { type: "integer", example: 3 },
          postId: { type: "integer", example: 1 },
          parentId: { type: "integer", nullable: true, example: null },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
          User: {
            type: "object",
            properties: {
              id: { type: "integer" },
              username: { type: "string" },
              email: { type: "string" },
              Profile: { $ref: "#/components/schemas/Profile", nullable: true },
            },
          },
          Post: {
            type: "object",
            nullable: true,
            properties: {
              id: { type: "integer" },
              caption: { type: "string", nullable: true },
              imageUrl: { type: "string", nullable: true },
            },
          },
        },
      },
      Like: {
        type: "object",
        properties: {
          userId: { type: "integer", example: 3 },
          postId: { type: "integer", example: 1 },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      Notification: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          type: {
            type: "string",
            enum: ["like", "comment", "follow", "reply", "mention"],
            example: "like",
          },
          message: { type: "string", example: "john menyukai post kamu" },
          isRead: { type: "boolean", example: false },
          recipientId: { type: "integer", example: 2 },
          actorId: { type: "integer", example: 3 },
          postId: { type: "integer", nullable: true, example: 1 },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
          actor: {
            type: "object",
            properties: {
              id: { type: "integer" },
              username: { type: "string" },
            },
          },
          Post: {
            type: "object",
            nullable: true,
            properties: {
              id: { type: "integer" },
              caption: { type: "string", nullable: true },
            },
          },
        },
      },
      Story: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          userId: { type: "integer", example: 2 },
          imageUrl: { type: "string", example: "/files/1792823677644-352718132.jpeg" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
          expiresAt: { type: "string", format: "date-time" },
          isViewed: { type: "boolean", example: false },
          viewsCount: { type: "integer", example: 3 },
          isActive: { type: "boolean", example: true },
          User: {
            type: "object",
            properties: {
              id: { type: "integer" },
              username: { type: "string" },
              email: { type: "string" },
              Profile: { $ref: "#/components/schemas/Profile", nullable: true },
            },
          },
        },
      },
      StoryGroup: {
        type: "object",
        properties: {
          user: {
            type: "object",
            properties: {
              id: { type: "integer", example: 2 },
              username: { type: "string", example: "jane" },
              Profile: { $ref: "#/components/schemas/Profile", nullable: true },
            },
          },
          hasUnviewed: { type: "boolean", example: true },
          latestAt: { type: "string", format: "date-time" },
          stories: {
            type: "array",
            items: { $ref: "#/components/schemas/Story" },
          },
        },
      },
      UserSummary: {
        type: "object",
        properties: {
          id: { type: "integer", example: 2 },
          username: { type: "string", example: "jane" },
          role: { type: "string", example: "user" },
          isSuspended: { type: "boolean", example: false },
          suspendedUntil: { type: "string", format: "date-time", nullable: true },
          suspensionReason: { type: "string", nullable: true },
          createdAt: { type: "string", format: "date-time" },
          isFollowing: { type: "boolean", example: false },
          postsCount: { type: "integer", example: 4 },
          followersCount: { type: "integer", example: 12 },
          followingCount: { type: "integer", example: 9 },
          followedAt: { type: "string", format: "date-time", nullable: true },
          Profile: { $ref: "#/components/schemas/Profile", nullable: true },
        },
      },
      UploadResult: {
        type: "object",
        properties: {
          fileUrl: { type: "string", example: "/files/1792823677644-352718132.jpeg" },
          provider: { type: "string", enum: ["local", "cloudinary"], example: "local" },
          filename: { type: "string", example: "1792823677644-352718132.jpeg" },
          mimetype: { type: "string", example: "image/jpeg" },
          size: { type: "integer", example: 204800 },
        },
      },
      Report: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          reporterId: { type: "integer", example: 4 },
          targetType: { type: "string", enum: ["post", "comment", "story", "user"], example: "post" },
          targetId: { type: "integer", example: 10 },
          reason: {
            type: "string",
            enum: ["spam", "inappropriate", "harassment", "copyright", "other"],
            example: "spam",
          },
          description: { type: "string", nullable: true, example: "Tautan promosi berulang" },
          status: { type: "string", enum: ["open", "resolved", "dismissed"], example: "open" },
          resolvedBy: { type: "integer", nullable: true },
          resolutionNote: { type: "string", nullable: true },
          resolvedAt: { type: "string", format: "date-time", nullable: true },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
          reporter: {
            type: "object",
            properties: {
              id: { type: "integer" },
              username: { type: "string" },
              email: { type: "string" },
              Profile: { $ref: "#/components/schemas/Profile", nullable: true },
            },
          },
          resolver: {
            type: "object",
            nullable: true,
            properties: {
              id: { type: "integer" },
              username: { type: "string" },
            },
          },
          targetPreview: {
            type: "object",
            nullable: true,
            description: "Ringkasan target laporan (post, comment, story, atau user) pada GET /admin/reports",
            additionalProperties: true,
          },
        },
      },
      AdminOverview: {
        type: "object",
        properties: {
          kpis: {
            type: "object",
            properties: {
              totalUsers: { type: "integer", example: 8 },
              adminUsersCount: { type: "integer", example: 4 },
              memberUsersCount: { type: "integer", example: 4 },
              suspendedUsersCount: { type: "integer", example: 0 },
              totalPosts: { type: "integer", example: 12 },
              activeStoriesCount: { type: "integer", example: 5 },
              totalStoriesCount: { type: "integer", example: 7 },
              totalComments: { type: "integer", example: 18 },
              totalLikes: { type: "integer", example: 35 },
              totalBookmarks: { type: "integer", example: 9 },
              totalCategories: { type: "integer", example: 4 },
              openReportsCount: { type: "integer", example: 2 },
            },
          },
          recentPosts: {
            type: "array",
            items: { $ref: "#/components/schemas/Post" },
          },
          recentUsers: {
            type: "array",
            items: { $ref: "#/components/schemas/User" },
          },
        },
      },
    },
  },
  tags: [
    { name: "Observability", description: "Health, version, metadata publik, monitoring, & log aktivitas" },
    { name: "Auth", description: "Register & Login" },
    { name: "Posts", description: "CRUD post, filter kategori, pencarian, hashtag, & feed following" },
    { name: "Stories", description: "Stories 24 jam (gambar, status dilihat, & auto-expire)" },
    { name: "Categories", description: "Kategori post (CRUD Admin)" },
    { name: "Comments", description: "Comment pada post" },
    { name: "Likes", description: "Like / unlike post" },
    { name: "Bookmarks", description: "Simpan / batal simpan post (Saved Posts)" },
    { name: "Users", description: "Pencarian user, profil publik, follow/unfollow, & saran akun" },
    { name: "Profile", description: "Profil pribadi & ganti password user login" },
    { name: "Notifications", description: "Notifikasi like, comment, follow, reply, & mention" },
    { name: "Reports", description: "Pelaporan konten/akun dari Member ke antrean moderasi Admin" },
    { name: "Upload", description: "Upload gambar (lokal / Cloudinary opsional)" },
    { name: "Admin CMS", description: "Endpoint manajemen & moderasi khusus role admin" },
  ],
  paths: {
    "/health": {
      get: {
        tags: ["Observability"],
        summary: "Status kesehatan layanan dan koneksi database",
        responses: {
          200: {
            description: "Layanan sehat",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    {
                      type: "object",
                      properties: {
                        data: {
                          type: "object",
                          properties: {
                            status: { type: "string", example: "healthy" },
                            service: { type: "string", example: "pixtale-api" },
                            version: { type: "string", example: "1.0.0" },
                            environment: { type: "string", example: "development" },
                            databaseReady: { type: "boolean", example: true },
                            dbProvider: { type: "string", enum: ["local", "neon", "url"], example: "local" },
                            uptimeSeconds: { type: "integer", example: 120 },
                            timestamp: { type: "string", format: "date-time" },
                          },
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
        },
      },
    },
    "/version": {
      get: {
        tags: ["Observability"],
        summary: "Versi API dan runtime Node.js",
        responses: {
          200: {
            description: "Versi berhasil diambil",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    {
                      type: "object",
                      properties: {
                        data: {
                          type: "object",
                          properties: {
                            service: { type: "string", example: "pixtale-api" },
                            version: { type: "string", example: "1.0.0" },
                            nodeVersion: { type: "string", example: "v24.18.1" },
                          },
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
        },
      },
    },
    "/public": {
      get: {
        tags: ["Observability"],
        summary: "Metadata publik layanan PixTale API",
        responses: {
          200: {
            description: "Metadata berhasil diambil",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    {
                      type: "object",
                      properties: {
                        data: {
                          type: "object",
                          properties: {
                            name: { type: "string", example: "PixTale API" },
                            service: { type: "string", example: "pixtale-api" },
                            version: { type: "string", example: "1.0.0" },
                            docsUrl: { type: "string", example: "/api/docs" },
                            openapiUrl: { type: "string", example: "/api/docs.json" },
                            healthUrl: { type: "string", example: "/health" },
                          },
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
        },
      },
    },
    "/monitoring": {
      get: {
        tags: ["Observability"],
        summary: "Metrik runtime & request (Admin only)",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Metrik monitoring",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    {
                      type: "object",
                      properties: {
                        data: {
                          type: "object",
                          properties: {
                            service: { type: "string", example: "pixtale-api" },
                            environment: { type: "string", example: "development" },
                            databaseReady: { type: "boolean", example: true },
                            dbProvider: { type: "string", enum: ["local", "neon", "url"], example: "local" },
                            uptimeSeconds: { type: "integer", example: 120 },
                            requests: {
                              type: "object",
                              properties: {
                                total: { type: "integer", example: 42 },
                                errors: { type: "integer", example: 1 },
                              },
                            },
                            memory: {
                              type: "object",
                              properties: {
                                rssMB: { type: "number", example: 84.2 },
                                heapUsedMB: { type: "number", example: 35.1 },
                              },
                            },
                            timestamp: { type: "string", format: "date-time" },
                          },
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          403: { description: "Khusus admin", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
    "/activities": {
      get: {
        tags: ["Observability"],
        summary: "Log aktivitas HTTP terbaru (Admin only)",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Aktivitas terbaru",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    {
                      type: "object",
                      properties: {
                        data: {
                          type: "array",
                          items: {
                            type: "object",
                            properties: {
                              requestId: { type: "string", example: "uuid" },
                              method: { type: "string", example: "GET" },
                              path: { type: "string", example: "/posts" },
                              status: { type: "integer", example: 200 },
                              durationMs: { type: "integer", example: 14 },
                              timestamp: { type: "string", format: "date-time" },
                            },
                          },
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          403: { description: "Khusus admin", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
    // ===================== AUTH =====================
    "/register": {
      post: {
        tags: ["Auth"],
        summary: "Register user baru",
        description:
          "Membuat user baru sekaligus profile kosong bawaannya (relasi 1-1).",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["username", "email", "password"],
                properties: {
                  username: { type: "string", example: "johndoe" },
                  email: { type: "string", example: "john@example.com" },
                  password: { type: "string", example: "secret123" },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: "User berhasil dibuat",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    {
                      type: "object",
                      properties: {
                        data: { $ref: "#/components/schemas/User" },
                      },
                    },
                  ],
                },
              },
            },
          },
          400: {
            description: "Validasi gagal (field wajib kosong)",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          409: {
            description: "Username/email sudah terpakai",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/login": {
      post: {
        tags: ["Auth"],
        summary: "Login user",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", example: "john@example.com" },
                  password: { type: "string", example: "secret123" },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: "Login berhasil, mengembalikan access_token",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    {
                      type: "object",
                      properties: {
                        data: {
                          type: "object",
                          properties: {
                            access_token: {
                              type: "string",
                              example: "eyJhbGciOiJIUzI1NiIs...",
                            },
                            user: { $ref: "#/components/schemas/User" },
                          },
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
          400: {
            description: "Validasi gagal",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          401: {
            description: "Email atau password salah",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          403: {
            description: "Akun sedang ditangguhkan (suspended)",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },

    // ===================== POSTS =====================
    "/posts": {
      get: {
        tags: ["Posts"],
        summary: "Ambil daftar post (mendukung filter kategori, search, hashtag, feed following, & paginasi)",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "categoryId", in: "query", schema: { type: "integer" }, description: "Filter berdasarkan ID kategori" },
          { name: "userId", in: "query", schema: { type: "integer" }, description: "Filter berdasarkan ID penulis" },
          { name: "search", in: "query", schema: { type: "string" }, description: "Pencarian teks pada caption" },
          { name: "tag", in: "query", schema: { type: "string" }, description: "Filter berdasarkan hashtag tanpa/dengan # (mis. bali)" },
          { name: "feed", in: "query", schema: { type: "string", enum: ["following"] }, description: "Set 'following' untuk hanya menampilkan post akun yang diikuti" },
          { name: "page", in: "query", schema: { type: "integer", minimum: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 100 } },
        ],
        responses: {
          200: {
            description: "Daftar post",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    {
                      type: "object",
                      properties: {
                        data: {
                          type: "array",
                          items: { $ref: "#/components/schemas/Post" },
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
      post: {
        tags: ["Posts"],
        summary: "Buat post baru (mendukung Carousel maks 5 foto)",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["categoryId"],
                properties: {
                  caption: { type: "string", example: "Sunset di pantai 🌅 #travel @dina" },
                  imageUrl: {
                    type: "string",
                    example: "https://example.com/image.jpg",
                  },
                  mediaUrls: {
                    type: "array",
                    maxItems: 5,
                    items: { type: "string" },
                    description: "Daftar 1-5 URL foto untuk Carousel (opsional; foto pertama jadi sampul)",
                    example: ["/files/slide-1.jpg", "/files/slide-2.jpg"],
                  },
                  categoryId: { type: "integer", example: 1 },
                },
              },
            },
            "multipart/form-data": {
              schema: {
                type: "object",
                required: ["categoryId"],
                properties: {
                  caption: { type: "string" },
                  categoryId: { type: "integer" },
                  image: { type: "string", format: "binary", description: "1-5 file gambar (jpg/png/webp/gif, maks 5MB/file)" },
                  imageUrl: { type: "string" },
                  mediaUrls: { type: "string", description: "JSON array URL gambar opsional" },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: "Post berhasil dibuat",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    {
                      type: "object",
                      properties: {
                        data: { $ref: "#/components/schemas/Post" },
                      },
                    },
                  ],
                },
              },
            },
          },
          400: {
            description: "categoryId wajib diisi",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          401: {
            description: "Token tidak valid",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          404: {
            description: "Category tidak ditemukan",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/posts/{id}": {
      get: {
        tags: ["Posts"],
        summary: "Ambil detail post (beserta Comments & likedBy)",
        security: [{ bearerAuth: [] }],
        description:
          "Berbeda dengan list, response detail ini menyertakan array Comments lengkap dan array likedBy (daftar user yang like post ini).",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          200: {
            description: "Detail post",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    {
                      type: "object",
                      properties: {
                        data: { $ref: "#/components/schemas/Post" },
                      },
                    },
                  ],
                },
              },
            },
          },
          400: {
            description: "ID post tidak valid",
            content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
          },
          401: {
            description: "Token tidak valid",
            content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
          },
          404: {
            description: "Post tidak ditemukan",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
      put: {
        tags: ["Posts"],
        summary: "Update post (khusus pemilik, mendukung Carousel maks 5 foto)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        requestBody: {
          required: false,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  caption: { type: "string" },
                  imageUrl: { type: "string" },
                  mediaUrls: {
                    type: "array",
                    maxItems: 5,
                    items: { type: "string" },
                    description: "Daftar 1-5 URL foto untuk memperbarui urutan/isi Carousel",
                  },
                  categoryId: { type: "integer" },
                },
              },
            },
            "multipart/form-data": {
              schema: {
                type: "object",
                properties: {
                  caption: { type: "string" },
                  categoryId: { type: "integer" },
                  image: { type: "string", format: "binary", description: "1-5 file gambar baru (maks 5MB/file)" },
                  imageUrl: { type: "string" },
                  mediaUrls: { type: "string", description: "JSON array URL gambar eksisting" },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: "Post berhasil diupdate",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    {
                      type: "object",
                      properties: {
                        data: { $ref: "#/components/schemas/Post" },
                      },
                    },
                  ],
                },
              },
            },
          },
          400: {
            description: "Validasi gagal (mis. melebihi 5 foto Carousel)",
            content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
          },
          401: {
            description: "Token tidak valid",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          403: {
            description: "Bukan pemilik post",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          404: {
            description: "Post tidak ditemukan",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
      delete: {
        tags: ["Posts"],
        summary: "Hapus post (pemilik atau admin)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          200: {
            description: "Post berhasil dihapus",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/SuccessResponse" },
              },
            },
          },
          401: {
            description: "Token tidak valid",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          403: {
            description: "Bukan pemilik post / bukan admin",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          404: {
            description: "Post tidak ditemukan",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },

    // ===================== CATEGORIES =====================
    "/categories": {
      get: {
        tags: ["Categories"],
        summary: "Ambil semua kategori",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Daftar kategori",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    {
                      type: "object",
                      properties: {
                        data: {
                          type: "array",
                          items: { $ref: "#/components/schemas/Category" },
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
      post: {
        tags: ["Categories"],
        summary: "Buat kategori baru (Admin only)",
        description: "Memerlukan autentikasi role admin.",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name"],
                properties: {
                  name: { type: "string", example: "Sports" },
                  description: { type: "string", example: "Kategori Sports" },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: "Kategori berhasil dibuat",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    {
                      type: "object",
                      properties: {
                        data: { $ref: "#/components/schemas/Category" },
                      },
                    },
                  ],
                },
              },
            },
          },
          400: {
            description: "name wajib diisi",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          401: {
            description: "Token tidak valid",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          403: {
            description: "Khusus admin",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },

    // ===================== COMMENTS =====================
    "/comments": {
      post: {
        tags: ["Comments"],
        summary: "Buat komentar baru atau balasan 1-level (reply)",
        description:
          "Mendukung balasan 1-level lewat `parentId` serta memicu notifikasi `comment`, `reply`, dan `mention`.",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["postId", "message"],
                properties: {
                  postId: { type: "integer", example: 1 },
                  message: { type: "string", example: "Keren banget fotonya @dino!" },
                  parentId: {
                    type: "integer",
                    nullable: true,
                    description: "ID komentar induk untuk balasan 1-level (opsional)",
                    example: null,
                  },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: "Comment berhasil dibuat",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    {
                      type: "object",
                      properties: {
                        data: { $ref: "#/components/schemas/Comment" },
                      },
                    },
                  ],
                },
              },
            },
          },
          400: {
            description: "postId / message wajib diisi",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          401: {
            description: "Token tidak valid",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          404: {
            description: "Post tidak ditemukan",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/comments/{id}": {
      delete: {
        tags: ["Comments"],
        summary: "Hapus comment (pemilik comment atau admin)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          200: {
            description: "Comment berhasil dihapus",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/SuccessResponse" },
              },
            },
          },
          401: {
            description: "Token tidak valid",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          403: {
            description: "Bukan pemilik comment atau admin",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          404: {
            description: "Comment tidak ditemukan",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },

    // ===================== LIKES =====================
    "/likes/{postId}": {
      post: {
        tags: ["Likes"],
        summary: "Like sebuah post",
        description:
          "Memicu Notification ke pemilik post (kecuali like post sendiri).",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "postId",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          201: {
            description: "Post berhasil di-like",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    {
                      type: "object",
                      properties: {
                        data: { $ref: "#/components/schemas/Like" },
                      },
                    },
                  ],
                },
              },
            },
          },
          401: {
            description: "Token tidak valid",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          404: {
            description: "Post tidak ditemukan",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          409: {
            description: "Sudah pernah like post ini",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
      delete: {
        tags: ["Likes"],
        summary: "Unlike sebuah post",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "postId",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          200: {
            description: "Post berhasil di-unlike",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/SuccessResponse" },
              },
            },
          },
          401: {
            description: "Token tidak valid",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          404: {
            description: "Like tidak ditemukan (belum pernah like)",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },

    // ===================== PROFILE =====================
    "/profile": {
      get: {
        tags: ["Profile"],
        summary: "Ambil profile milik user yang login",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Detail profile",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    {
                      type: "object",
                      properties: {
                        data: { $ref: "#/components/schemas/Profile" },
                      },
                    },
                  ],
                },
              },
            },
          },
          401: {
            description: "Token tidak valid",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          404: {
            description: "Profile tidak ditemukan",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
      put: {
        tags: ["Profile"],
        summary: "Update profile milik sendiri (JSON atau multipart/form-data)",
        description:
          "Ownership terjamin: selalu update berdasarkan user dari token, bukan id yang dikirim client.",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: false,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  fullName: { type: "string", example: "Jane Doe" },
                  bio: {
                    type: "string",
                    example: "Suka jalan-jalan & fotografi",
                  },
                  avatarUrl: {
                    type: "string",
                    example: "https://example.com/avatar.jpg",
                  },
                },
              },
            },
            "multipart/form-data": {
              schema: {
                type: "object",
                properties: {
                  fullName: { type: "string" },
                  bio: { type: "string" },
                  avatar: { type: "string", format: "binary", description: "File avatar (jpg/png/webp/gif, maks 5MB)" },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: "Profile berhasil diupdate",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    {
                      type: "object",
                      properties: {
                        data: { $ref: "#/components/schemas/Profile" },
                      },
                    },
                  ],
                },
              },
            },
          },
          400: {
            description: "Validasi file avatar gagal",
            content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
          },
          401: {
            description: "Token tidak valid",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },

    // ===================== NOTIFICATIONS =====================
    // ===================== BOOKMARKS =====================
    "/posts/{id}/bookmark": {
      post: {
        tags: ["Bookmarks"],
        summary: "Toggle bookmark post (simpan / batal simpan)",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "integer" } },
        ],
        responses: {
          200: {
            description: "Status bookmark terbaru",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    {
                      type: "object",
                      properties: {
                        data: {
                          type: "object",
                          properties: {
                            isBookmarked: { type: "boolean", example: true },
                            message: { type: "string", example: "Post saved to bookmarks" },
                          },
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
          400: {
            description: "ID post tidak valid",
            content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
          },
          401: {
            description: "Token tidak valid",
            content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
          },
          404: {
            description: "Post tidak ditemukan",
            content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
          },
        },
      },
    },
    "/users/me/bookmarks": {
      get: {
        tags: ["Bookmarks"],
        summary: "Daftar post yang disimpan user login (terbaru di-bookmark lebih dulu)",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "List post tersimpan",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    {
                      type: "object",
                      properties: {
                        data: {
                          type: "array",
                          items: {
                            allOf: [
                              { $ref: "#/components/schemas/Post" },
                              {
                                type: "object",
                                properties: {
                                  bookmarkedAt: { type: "string", format: "date-time" },
                                },
                              },
                            ],
                          },
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
          401: {
            description: "Token tidak valid",
            content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } },
          },
        },
      },
    },
    "/notifications": {
      get: {
        tags: ["Notifications"],
        summary: "Ambil semua notifikasi milik user yang login",
        description:
          "Otomatis terisi tiap ada like/comment ke post kamu (kecuali dari diri sendiri). Diurutkan dari yang terbaru.",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Daftar notifikasi",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    {
                      type: "object",
                      properties: {
                        data: {
                          type: "array",
                          items: { $ref: "#/components/schemas/Notification" },
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
          401: {
            description: "Token tidak valid",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/notifications/{id}/read": {
      put: {
        tags: ["Notifications"],
        summary: "Tandai satu notifikasi sebagai sudah dibaca",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          200: {
            description: "Notifikasi ditandai sudah dibaca",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    {
                      type: "object",
                      properties: {
                        data: { $ref: "#/components/schemas/Notification" },
                      },
                    },
                  ],
                },
              },
            },
          },
          401: {
            description: "Token tidak valid",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          403: {
            description: "Bukan pemilik notifikasi",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
          404: {
            description: "Notifikasi tidak ditemukan",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/notifications/read-all": {
      put: {
        tags: ["Notifications"],
        summary: "Tandai semua notifikasi milik user sebagai sudah dibaca",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Semua notifikasi ditandai sudah dibaca",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/SuccessResponse" },
              },
            },
          },
          401: {
            description: "Token tidak valid",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },

    // ===================== CATEGORIES UPDATE & DELETE =====================
    "/categories/{id}": {
      put: {
        tags: ["Categories"],
        summary: "Perbarui kategori (Admin only)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string", example: "Photography" },
                  description: { type: "string", example: "Koleksi fotografi visual" },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: "Kategori diperbarui",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    { type: "object", properties: { data: { $ref: "#/components/schemas/Category" } } },
                  ],
                },
              },
            },
          },
          400: { description: "Validasi gagal", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          403: { description: "Khusus admin", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          404: { description: "Kategori tidak ditemukan", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
      delete: {
        tags: ["Categories"],
        summary: "Hapus kategori kosong (Admin only)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: { description: "Kategori dihapus", content: { "application/json": { schema: { $ref: "#/components/schemas/SuccessResponse" } } } },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          403: { description: "Khusus admin", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          404: { description: "Kategori tidak ditemukan", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          409: { description: "Kategori masih memiliki post", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },

    // ===================== PROFILE PASSWORD & UPLOAD =====================
    "/profile/password": {
      put: {
        tags: ["Profile"],
        summary: "Ganti password akun yang sedang login",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["currentPassword", "newPassword"],
                properties: {
                  currentPassword: { type: "string", example: "123" },
                  newPassword: { type: "string", minLength: 6, example: "newSecret123" },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: "Password berhasil diperbarui",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    { type: "object", properties: { data: { type: "object", properties: { updated: { type: "boolean", example: true } } } } },
                  ],
                },
              },
            },
          },
          400: { description: "Password lama salah atau password baru < 6 karakter", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
    "/upload": {
      post: {
        tags: ["Upload"],
        summary: "Upload file gambar (lokal /files atau Cloudinary opsional)",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                required: ["image"],
                properties: {
                  image: { type: "string", format: "binary" },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: "File berhasil diunggah",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    { type: "object", properties: { data: { $ref: "#/components/schemas/UploadResult" } } },
                  ],
                },
              },
            },
          },
          400: { description: "File tidak valid / melebihi 5MB", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },

    // ===================== USERS & FOLLOW =====================
    "/users": {
      get: {
        tags: ["Users"],
        summary: "Cari user berdasarkan username atau fullName",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "search", in: "query", schema: { type: "string" } },
          { name: "page", in: "query", schema: { type: "integer", minimum: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 100 } },
        ],
        responses: {
          200: {
            description: "Daftar user hasil pencarian",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    { type: "object", properties: { data: { type: "array", items: { $ref: "#/components/schemas/UserSummary" } } } },
                  ],
                },
              },
            },
          },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
    "/users/suggestions": {
      get: {
        tags: ["Users"],
        summary: "Rekomendasi akun untuk diikuti",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "limit", in: "query", schema: { type: "integer", default: 5 } }],
        responses: {
          200: {
            description: "Daftar rekomendasi user",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    { type: "object", properties: { data: { type: "array", items: { $ref: "#/components/schemas/UserSummary" } } } },
                  ],
                },
              },
            },
          },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
    "/users/{id}/follow": {
      post: {
        tags: ["Users"],
        summary: "Toggle follow / unfollow user",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: {
            description: "Status follow diperbarui",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    { type: "object", properties: { data: { type: "object", properties: { isFollowing: { type: "boolean" } } } } },
                  ],
                },
              },
            },
          },
          400: { description: "ID tidak valid / follow diri sendiri", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          404: { description: "User tidak ditemukan", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
    "/users/{id}/followers": {
      get: {
        tags: ["Users"],
        summary: "Daftar followers suatu user",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: {
            description: "Daftar followers",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    { type: "object", properties: { data: { type: "array", items: { $ref: "#/components/schemas/UserSummary" } } } },
                  ],
                },
              },
            },
          },
          400: { description: "ID user tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          404: { description: "User tidak ditemukan", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
    "/users/{id}/following": {
      get: {
        tags: ["Users"],
        summary: "Daftar akun yang diikuti suatu user",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: {
            description: "Daftar following",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    { type: "object", properties: { data: { type: "array", items: { $ref: "#/components/schemas/UserSummary" } } } },
                  ],
                },
              },
            },
          },
          400: { description: "ID user tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          404: { description: "User tidak ditemukan", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
    "/users/{username}": {
      get: {
        tags: ["Users"],
        summary: "Profil publik user berdasarkan username",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "username", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          200: {
            description: "Profil user",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    { type: "object", properties: { data: { $ref: "#/components/schemas/UserSummary" } } },
                  ],
                },
              },
            },
          },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          404: { description: "User tidak ditemukan", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },

    // ===================== STORIES 24H =====================
    "/stories": {
      get: {
        tags: ["Stories"],
        summary: "Ambil daftar story aktif (< 24 jam) dikelompokkan per kreator",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Daftar grup story aktif",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    { type: "object", properties: { data: { type: "array", items: { $ref: "#/components/schemas/StoryGroup" } } } },
                  ],
                },
              },
            },
          },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
      post: {
        tags: ["Stories"],
        summary: "Buat story gambar baru (kedaluwarsa otomatis 24 jam)",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                properties: {
                  image: { type: "string", format: "binary" },
                  imageUrl: { type: "string" },
                },
              },
            },
            "application/json": {
              schema: {
                type: "object",
                required: ["imageUrl"],
                properties: {
                  imageUrl: { type: "string", example: "https://picsum.photos/seed/story/720/1280" },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: "Story berhasil dibuat",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    { type: "object", properties: { data: { $ref: "#/components/schemas/Story" } } },
                  ],
                },
              },
            },
          },
          400: { description: "Gambar story wajib diisi", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
    "/stories/{id}/view": {
      post: {
        tags: ["Stories"],
        summary: "Tandai story telah dilihat oleh user login",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: {
            description: "Story ditandai dilihat",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    {
                      type: "object",
                      properties: {
                        data: {
                          type: "object",
                          properties: {
                            storyId: { type: "integer" },
                            isViewed: { type: "boolean", example: true },
                          },
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          404: { description: "Story tidak ditemukan atau sudah kedaluwarsa", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
    "/stories/{id}": {
      delete: {
        tags: ["Stories"],
        summary: "Hapus story (pemilik atau admin)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: { description: "Story dihapus", content: { "application/json": { schema: { $ref: "#/components/schemas/SuccessResponse" } } } },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          403: { description: "Bukan pemilik / bukan admin", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          404: { description: "Story tidak ditemukan", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },

    // ===================== ADMIN CMS =====================
    "/admin/overview": {
      get: {
        tags: ["Admin CMS"],
        summary: "KPI overview & aktivitas konten terbaru (Admin only)",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Overview berhasil diambil",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    { type: "object", properties: { data: { $ref: "#/components/schemas/AdminOverview" } } },
                  ],
                },
              },
            },
          },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          403: { description: "Khusus admin", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
    "/admin/users": {
      get: {
        tags: ["Admin CMS"],
        summary: "Daftar seluruh akun pengguna dengan filter & paginasi (Admin only)",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "search", in: "query", schema: { type: "string" } },
          { name: "role", in: "query", schema: { type: "string", enum: ["admin", "user"] } },
          { name: "status", in: "query", schema: { type: "string", enum: ["active", "suspended"] } },
          { name: "page", in: "query", schema: { type: "integer", minimum: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 100 } },
        ],
        responses: {
          200: {
            description: "Daftar user",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    { type: "object", properties: { data: { type: "array", items: { $ref: "#/components/schemas/User" } } } },
                  ],
                },
              },
            },
          },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          403: { description: "Khusus admin", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
    "/admin/users/{id}/role": {
      patch: {
        tags: ["Admin CMS"],
        summary: "Ubah role pengguna antara admin dan user (Admin only)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["role"],
                properties: {
                  role: { type: "string", enum: ["admin", "user"], example: "admin" },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: "Role user diperbarui",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    { type: "object", properties: { data: { $ref: "#/components/schemas/User" } } },
                  ],
                },
              },
            },
          },
          400: { description: "Role tidak valid / mencabut admin diri sendiri", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          403: { description: "Khusus admin", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          404: { description: "User tidak ditemukan", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
    "/admin/users/{id}": {
      delete: {
        tags: ["Admin CMS"],
        summary: "Hapus akun pengguna (Admin only)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: { description: "User dihapus", content: { "application/json": { schema: { $ref: "#/components/schemas/SuccessResponse" } } } },
          400: { description: "Tidak dapat menghapus akun sendiri", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          403: { description: "Khusus admin", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          404: { description: "User tidak ditemukan", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
    "/admin/posts": {
      get: {
        tags: ["Admin CMS"],
        summary: "Daftar seluruh post untuk moderasi (Admin only)",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "search", in: "query", schema: { type: "string" } },
          { name: "categoryId", in: "query", schema: { type: "integer" } },
          { name: "page", in: "query", schema: { type: "integer", minimum: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 100 } },
        ],
        responses: {
          200: {
            description: "Daftar post",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    { type: "object", properties: { data: { type: "array", items: { $ref: "#/components/schemas/Post" } } } },
                  ],
                },
              },
            },
          },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          403: { description: "Khusus admin", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
    "/admin/posts/{id}": {
      delete: {
        tags: ["Admin CMS"],
        summary: "Moderasi hapus post (Admin only)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: { description: "Post dihapus", content: { "application/json": { schema: { $ref: "#/components/schemas/SuccessResponse" } } } },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          403: { description: "Khusus admin", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          404: { description: "Post tidak ditemukan", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
    "/admin/stories": {
      get: {
        tags: ["Admin CMS"],
        summary: "Daftar seluruh story aktif & kedaluwarsa untuk moderasi (Admin only)",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "status", in: "query", schema: { type: "string", enum: ["all", "active", "expired"], default: "all" } },
          { name: "page", in: "query", schema: { type: "integer", minimum: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 100 } },
        ],
        responses: {
          200: {
            description: "Daftar story",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    { type: "object", properties: { data: { type: "array", items: { $ref: "#/components/schemas/Story" } } } },
                  ],
                },
              },
            },
          },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          403: { description: "Khusus admin", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
    "/admin/stories/{id}": {
      delete: {
        tags: ["Admin CMS"],
        summary: "Moderasi hapus story (Admin only)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: { description: "Story dihapus", content: { "application/json": { schema: { $ref: "#/components/schemas/SuccessResponse" } } } },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          403: { description: "Khusus admin", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          404: { description: "Story tidak ditemukan", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
    "/admin/comments": {
      get: {
        tags: ["Admin CMS"],
        summary: "Daftar seluruh komentar untuk moderasi (Admin only)",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "search", in: "query", schema: { type: "string" } },
          { name: "page", in: "query", schema: { type: "integer", minimum: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 100 } },
        ],
        responses: {
          200: {
            description: "Daftar komentar",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    { type: "object", properties: { data: { type: "array", items: { $ref: "#/components/schemas/Comment" } } } },
                  ],
                },
              },
            },
          },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          403: { description: "Khusus admin", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
    "/admin/comments/{id}": {
      delete: {
        tags: ["Admin CMS"],
        summary: "Moderasi hapus komentar (Admin only)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: { description: "Komentar dihapus", content: { "application/json": { schema: { $ref: "#/components/schemas/SuccessResponse" } } } },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          403: { description: "Khusus admin", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          404: { description: "Komentar tidak ditemukan", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
    "/reports": {
      post: {
        tags: ["Reports"],
        summary: "Kirim laporan konten atau akun (post, comment, story, user)",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["targetType", "targetId", "reason"],
                properties: {
                  targetType: { type: "string", enum: ["post", "comment", "story", "user"] },
                  targetId: { type: "integer", example: 1 },
                  reason: {
                    type: "string",
                    enum: ["spam", "inappropriate", "harassment", "copyright", "other"],
                  },
                  description: { type: "string", nullable: true },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: "Laporan berhasil dikirim",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    { type: "object", properties: { data: { $ref: "#/components/schemas/Report" } } },
                  ],
                },
              },
            },
          },
          400: { description: "Input tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          404: { description: "Target laporan tidak ditemukan", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          409: { description: "Laporan terbuka sudah ada", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
    "/admin/users/{id}/suspend": {
      patch: {
        tags: ["Admin CMS"],
        summary: "Tangguhkan / suspend akun pengguna (sementara atau permanen) (Admin only)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: false,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  durationDays: {
                    type: "integer",
                    nullable: true,
                    minimum: 1,
                    maximum: 365,
                    description: "Durasi suspend dalam hari (1-365) atau null untuk permanen",
                    example: 7,
                  },
                  reason: { type: "string", example: "Pelanggaran pedoman komunitas (spam)" },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: "User berhasil ditangguhkan",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    { type: "object", properties: { data: { $ref: "#/components/schemas/User" } } },
                  ],
                },
              },
            },
          },
          400: { description: "Tidak valid / anti-self-suspend", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          403: { description: "Khusus admin", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          404: { description: "User tidak ditemukan", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
    "/admin/users/{id}/unsuspend": {
      patch: {
        tags: ["Admin CMS"],
        summary: "Aktifkan kembali akun pengguna yang ditangguhkan (Admin only)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: {
            description: "Akun berhasil diaktifkan kembali",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    { type: "object", properties: { data: { $ref: "#/components/schemas/User" } } },
                  ],
                },
              },
            },
          },
          400: { description: "ID user tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          403: { description: "Khusus admin", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          404: { description: "User tidak ditemukan", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
    "/admin/reports": {
      get: {
        tags: ["Admin CMS"],
        summary: "Daftar antrean laporan konten & akun untuk moderasi (Admin only)",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "status", in: "query", schema: { type: "string", enum: ["open", "resolved", "dismissed", "all"], default: "open" } },
          { name: "targetType", in: "query", schema: { type: "string", enum: ["post", "comment", "story", "user"] } },
          { name: "page", in: "query", schema: { type: "integer", minimum: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 100 } },
        ],
        responses: {
          200: {
            description: "Daftar laporan",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    { type: "object", properties: { data: { type: "array", items: { $ref: "#/components/schemas/Report" } } } },
                  ],
                },
              },
            },
          },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          403: { description: "Khusus admin", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
    "/admin/reports/{id}": {
      patch: {
        tags: ["Admin CMS"],
        summary: "Tindak lanjuti laporan (dismiss, resolve, delete_target, atau suspend_user) (Admin only)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["action"],
                properties: {
                  action: { type: "string", enum: ["dismiss", "resolve", "delete_target", "suspend_user"] },
                  resolutionNote: { type: "string", nullable: true },
                  durationDays: { type: "integer", nullable: true, example: 7 },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: "Laporan berhasil diperbarui",
            content: {
              "application/json": {
                schema: {
                  allOf: [
                    { $ref: "#/components/schemas/SuccessResponse" },
                    { type: "object", properties: { data: { $ref: "#/components/schemas/Report" } } },
                  ],
                },
              },
            },
          },
          400: { description: "Aksi tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          401: { description: "Token tidak valid", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          403: { description: "Khusus admin", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
          404: { description: "Laporan tidak ditemukan", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } },
        },
      },
    },
  },
};

module.exports = swaggerSpec;
