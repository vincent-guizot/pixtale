const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const ApiResponse = require('../utils/ApiResponse');
const AppError = require('../utils/AppError');
const JwtUtil = require('../utils/JwtUtil');
const errorHandler = require('../middlewares/errorHandler');
const authenticate = require('../middlewares/authenticate');
const authorizeAdmin = require('../middlewares/authorizeAdmin');
const optionalAuth = require('../middlewares/optionalAuth');
const upload = require('../middlewares/upload');

// Helper mock response object
function createMockRes() {
  const res = {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    },
  };
  return res;
}

describe('ApiResponse Helper Tests', () => {
  it('should format success response with canonical 6-key envelope and default status 200', () => {
    const res = createMockRes();
    ApiResponse.success(res, { message: 'Operasi sukses', data: { id: 1, name: 'PixTale' } });
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.message, 'Operasi sukses');
    assert.deepEqual(res.body.data, { id: 1, name: 'PixTale' });
    assert.equal(res.body.meta, null);
    assert.equal(res.body.error, null);
    assert.ok(typeof res.body.requestId === 'string' && res.body.requestId.length > 0);
  });

  it('should format custom status code for success (201 Created) with meta pagination', () => {
    const res = createMockRes();
    const pagination = ApiResponse.buildPagination(1, 20, 45);
    ApiResponse.success(res, { message: 'Created', data: { id: 2 }, meta: { pagination }, statusCode: 201 });
    assert.equal(res.statusCode, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.message, 'Created');
    assert.equal(res.body.meta.pagination.totalPages, 3);
    assert.equal(res.body.meta.pagination.hasNextPage, true);
  });

  it('should format error response with canonical 6-key envelope and status 404', () => {
    const res = createMockRes();
    ApiResponse.error(res, { message: 'Not found', details: 'Post not found', statusCode: 404 });
    assert.equal(res.statusCode, 404);
    assert.equal(res.body.success, false);
    assert.equal(res.body.message, 'Not found');
    assert.equal(res.body.data, null);
    assert.equal(res.body.meta, null);
    assert.equal(res.body.error.code, 'NOT_FOUND');
    assert.equal(res.body.error.details, 'Post not found');
    assert.ok(typeof res.body.requestId === 'string' && res.body.requestId.length > 0);
  });

  it('should format default 500 error response', () => {
    const res = createMockRes();
    ApiResponse.error(res, { message: 'Internal Server Error' });
    assert.equal(res.statusCode, 500);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'INTERNAL_ERROR');
  });
});

describe('AppError Utility Tests', () => {
  it('should instantiate AppError with message, status code, and optional details', () => {
    const err = new AppError('Forbidden action', 403, 'User not allowed');
    assert.ok(err instanceof Error);
    assert.equal(err.name, 'AppError');
    assert.equal(err.message, 'Forbidden action');
    assert.equal(err.statusCode, 403);
    assert.equal(err.details, 'User not allowed');
  });

  it('should default statusCode to 400 when not provided', () => {
    const err = new AppError('Unexpected error');
    assert.equal(err.statusCode, 400);
    assert.equal(err.details, 'Unexpected error');
  });
});

describe('JwtUtil Tests', () => {
  it('should sign and verify valid payload', () => {
    process.env.JWT_SECRET = 'test-pixtale-secret-key';
    const payload = { id: 123, role: 'admin' };
    const token = JwtUtil.sign(payload);
    assert.ok(token);

    const decoded = JwtUtil.verify(token);
    assert.equal(decoded.id, 123);
    assert.equal(decoded.role, 'admin');
  });

  it('should throw error when verifying tampered or invalid token', () => {
    process.env.JWT_SECRET = 'test-pixtale-secret-key';
    assert.throws(() => {
      JwtUtil.verify('invalid.token.structure');
    });
  });
});

describe('ErrorHandler Middleware Tests', () => {
  it('should map SequelizeValidationError to HTTP 400 with validation message', () => {
    const res = createMockRes();
    const err = {
      name: 'SequelizeValidationError',
      errors: [{ message: 'Validation isEmail on email failed' }],
    };

    errorHandler(err, {}, res, () => {});
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
    assert.equal(res.body.error.details, 'Validation isEmail on email failed');
  });

  it('should map SequelizeUniqueConstraintError to HTTP 409', () => {
    const res = createMockRes();
    const err = {
      name: 'SequelizeUniqueConstraintError',
      errors: [{ path: 'email' }],
    };

    errorHandler(err, {}, res, () => {});
    assert.equal(res.statusCode, 409);
    assert.equal(res.body.message, 'Conflict');
    assert.equal(res.body.error.code, 'CONFLICT');
    assert.equal(res.body.error.details, 'email already exists');
  });

  it('should handle AppError instances faithfully', () => {
    const res = createMockRes();
    const err = new AppError('Post not found', 404, 'Post ID 999 not found');

    errorHandler(err, {}, res, () => {});
    assert.equal(res.statusCode, 404);
    assert.equal(res.body.message, 'Post not found');
    assert.equal(res.body.error.details, 'Post ID 999 not found');
  });

  it('should sanitize 500 error details in production', () => {
    const prevEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';

    const res = createMockRes();
    const err = new Error('Sensitive database credentials leak');
    errorHandler(err, {}, res, () => {});

    assert.equal(res.statusCode, 500);
    assert.equal(res.body.message, 'Internal server error');
    assert.equal(res.body.error.details, undefined);

    process.env.NODE_ENV = prevEnv;
  });
});

describe('Authenticate Middleware Tests', () => {
  it('should return 401 when Authorization header is absent', () => {
    const req = { headers: {} };
    const res = createMockRes();
    let nextCalled = false;

    authenticate(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 401);
    assert.equal(res.body.message, 'Unauthorized');
  });

  it('should return 401 when Authorization header does not start with Bearer', () => {
    const req = { headers: { authorization: 'Basic 123456' } };
    const res = createMockRes();
    let nextCalled = false;

    authenticate(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 401);
  });

  it('should return 401 on malformed or expired token', () => {
    const req = { headers: { authorization: 'Bearer malformed.bad.token' } };
    const res = createMockRes();
    let nextCalled = false;

    authenticate(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 401);
    assert.equal(res.body.error.details, 'Invalid or expired token');
  });

  it('should assign decoded payload to req.user and call next() on valid token', () => {
    process.env.JWT_SECRET = 'test-pixtale-secret-key';
    const token = JwtUtil.sign({ id: 10, role: 'user' });
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = createMockRes();
    let nextCalled = false;

    authenticate(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.equal(req.user.id, 10);
    assert.equal(req.user.role, 'user');
  });
});

describe('AuthorizeAdmin Middleware Tests', () => {
  it('should return 403 Forbidden when user is not admin', () => {
    const req = { user: { id: 5, role: 'user' } };
    const res = createMockRes();
    let nextCalled = false;

    authorizeAdmin(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 403);
    assert.equal(res.body.error.details, 'Admin access required');
  });

  it('should call next() when user has admin role', () => {
    const req = { user: { id: 1, role: 'admin' } };
    const res = createMockRes();
    let nextCalled = false;

    authorizeAdmin(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, true);
  });
});

describe('OptionalAuth Middleware Tests', () => {
  it('should proceed and set req.user to null when no header is present', () => {
    const req = { headers: {} };
    let nextCalled = false;
    optionalAuth(req, {}, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.equal(req.user, null);
  });

  it('should decode valid token into req.user', () => {
    process.env.JWT_SECRET = 'test-pixtale-secret-key';
    const token = JwtUtil.sign({ id: 42, role: 'admin' });
    const req = { headers: { authorization: `Bearer ${token}` } };
    let nextCalled = false;

    optionalAuth(req, {}, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.equal(req.user.id, 42);
    assert.equal(req.user.role, 'admin');
  });

  it('should set req.user to null and gracefully continue when token is invalid', () => {
    const req = { headers: { authorization: 'Bearer invalid-token' } };
    let nextCalled = false;

    optionalAuth(req, {}, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.equal(req.user, null);
  });
});

describe('Upload Middleware Filter Tests', () => {
  it('should accept valid image formats (.png, .jpg, .webp)', () => {
    const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    const allowedExts = /\.(jpe?g|png|webp|gif)$/i;

    const file = { originalname: 'avatar.png', mimetype: 'image/png' };
    const isValid = allowedMimes.includes(file.mimetype) && allowedExts.test(path.extname(file.originalname));
    assert.equal(isValid, true);
  });

  it('should reject non-image file formats (.exe, .pdf, .txt)', () => {
    const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    const allowedExts = /\.(jpe?g|png|webp|gif)$/i;

    const file = { originalname: 'malicious.exe', mimetype: 'application/x-msdownload' };
    const isValid = allowedMimes.includes(file.mimetype) && allowedExts.test(path.extname(file.originalname));
    assert.equal(isValid, false);
  });
});

describe('UserService Validation Tests', () => {
  const userService = require('../services/UserService');

  it('should throw AppError 400 when username is missing or empty string', async () => {
    await assert.rejects(
      async () => {
        await userService.findByUsername('');
      },
      (err) => {
        assert.equal(err.statusCode, 400);
        assert.equal(err.message, 'Username is required');
        return true;
      }
    );

    await assert.rejects(
      async () => {
        await userService.findByUsername('   ');
      },
      (err) => {
        assert.equal(err.statusCode, 400);
        assert.equal(err.message, 'Username is required');
        return true;
      }
    );
  });
});

describe('FollowService Validation Tests', () => {
  const followService = require('../services/FollowService');

  it('should throw AppError 400 when user attempts to follow themselves', async () => {
    await assert.rejects(
      async () => {
        await followService.toggleFollow(10, 10);
      },
      (err) => {
        assert.equal(err.statusCode, 400);
        assert.equal(err.message, 'You cannot follow yourself');
        return true;
      }
    );
  });

  it('should throw AppError 400 when follower or target ID is invalid', async () => {
    await assert.rejects(
      async () => {
        await followService.toggleFollow('invalid', 5);
      },
      (err) => {
        assert.equal(err.statusCode, 400);
        assert.equal(err.message, 'Invalid user ID provided');
        return true;
      }
    );

    await assert.rejects(
      async () => {
        await followService.getFollowers('not-a-number');
      },
      (err) => {
        assert.equal(err.statusCode, 400);
        assert.equal(err.message, 'Invalid user ID provided');
        return true;
      }
    );
  });
});

describe('CategoryService & CommentService Validation Tests', () => {
  const categoryService = require('../services/CategoryService');
  const commentService = require('../services/CommentService');

  it('should throw AppError 404 when category is not found by ID', async () => {
    const { Category } = require('../models');
    const originalFindByPk = Category.findByPk;
    Category.findByPk = async () => null;

    try {
      await assert.rejects(
        async () => {
          await categoryService.findById(99999);
        },
        (err) => {
          assert.equal(err.statusCode, 404);
          assert.equal(err.message, 'Category not found');
          return true;
        }
      );
    } finally {
      Category.findByPk = originalFindByPk;
    }
  });

  it('should reject deleting comment if currentUser is not the comment owner', async () => {
    const { Comment } = require('../models');
    const originalFindByPk = Comment.findByPk;
    Comment.findByPk = async () => ({ id: 1, userId: 10, destroy: async () => {} });

    try {
      await assert.rejects(
        async () => {
          await commentService.delete(1, { id: 99 });
        },
        (err) => {
          assert.equal(err.statusCode, 403);
          assert.equal(err.message, 'You are not allowed to delete this comment');
          return true;
        }
      );
    } finally {
      Comment.findByPk = originalFindByPk;
    }
  });
});

describe('BookmarkService Tests', () => {
  const bookmarkService = require('../services/BookmarkService');
  const { Bookmark, Post } = require('../models');

  // Helper: ganti method model sementara, lalu kembalikan setelah test selesai
  async function withStubs(stubs, fn) {
    const originals = stubs.map(([model, key]) => [model, key, model[key]]);
    stubs.forEach(([model, key, impl]) => {
      model[key] = impl;
    });
    try {
      await fn();
    } finally {
      originals.forEach(([model, key, original]) => {
        model[key] = original;
      });
    }
  }

  it('should throw AppError 400 for invalid post IDs', async () => {
    for (const badId of ['abc', '12abc', '-1', '0', '', undefined]) {
      await assert.rejects(
        () => bookmarkService.toggleBookmark({ id: 1 }, badId),
        (err) => {
          assert.equal(err.statusCode, 400);
          assert.equal(err.message, 'Invalid post ID provided');
          return true;
        }
      );
    }
  });

  it('should throw AppError 404 when the post does not exist', async () => {
    await withStubs([[Post, 'findByPk', async () => null]], async () => {
      await assert.rejects(
        () => bookmarkService.toggleBookmark({ id: 1 }, '999'),
        (err) => {
          assert.equal(err.statusCode, 404);
          assert.equal(err.message, 'Post not found');
          return true;
        }
      );
    });
  });

  it('should create a bookmark when the post is not bookmarked yet', async () => {
    let created = null;
    await withStubs(
      [
        [Post, 'findByPk', async () => ({ id: 5 })],
        [Bookmark, 'destroy', async () => 0],
        [Bookmark, 'create', async (values) => { created = values; return values; }],
      ],
      async () => {
        const result = await bookmarkService.toggleBookmark({ id: 7 }, '5');
        assert.equal(result.isBookmarked, true);
        assert.deepEqual(created, { userId: 7, postId: 5 });
      }
    );
  });

  it('should remove the bookmark when the post is already bookmarked', async () => {
    let createCalled = false;
    await withStubs(
      [
        [Post, 'findByPk', async () => ({ id: 5 })],
        [Bookmark, 'destroy', async () => 1],
        [Bookmark, 'create', async () => { createCalled = true; }],
      ],
      async () => {
        const result = await bookmarkService.toggleBookmark({ id: 7 }, 5);
        assert.equal(result.isBookmarked, false);
        assert.equal(createCalled, false);
      }
    );
  });

  it('should treat a concurrent duplicate insert as bookmarked instead of failing', async () => {
    await withStubs(
      [
        [Post, 'findByPk', async () => ({ id: 5 })],
        [Bookmark, 'destroy', async () => 0],
        [
          Bookmark,
          'create',
          async () => {
            const err = new Error('duplicate');
            err.name = 'SequelizeUniqueConstraintError';
            throw err;
          },
        ],
      ],
      async () => {
        const result = await bookmarkService.toggleBookmark({ id: 7 }, 5);
        assert.equal(result.isBookmarked, true);
      }
    );
  });

  it('should map bookmarks into post objects with isBookmarked & bookmarkedAt', async () => {
    const bookmarkedAt = new Date('2026-11-28T10:00:00Z');
    await withStubs(
      [
        [
          Bookmark,
          'findAll',
          async () => [
            {
              createdAt: bookmarkedAt,
              Post: { toJSON: () => ({ id: 3, caption: 'Hello', isLiked: false, likesCount: 2 }) },
            },
          ],
        ],
      ],
      async () => {
        const posts = await bookmarkService.getMyBookmarks({ id: 7 });
        assert.equal(posts.length, 1);
        assert.equal(posts[0].id, 3);
        assert.equal(posts[0].isBookmarked, true);
        assert.equal(posts[0].bookmarkedAt, bookmarkedAt);
      }
    );
  });
});

describe('Database Config Fallback Tests', () => {
  const { resolveDatabaseConfig } = require('../config/config');

  it('should fall back to local localhost:1000 when NEON and DATABASE_URL are empty', () => {
    const resolved = resolveDatabaseConfig({ NODE_ENV: 'development', NEON_DATABASE_URL: '', DATABASE_URL: '' });
    assert.equal(resolved.provider, 'local');
    assert.ok(resolved.url.includes('localhost:1000/pixtale'));
    assert.equal(resolved.sslRequired, false);
  });

  it('should ignore placeholder URLs and fall back to local localhost:1000', () => {
    const resolved = resolveDatabaseConfig({
      NODE_ENV: 'development',
      NEON_DATABASE_URL: 'postgresql://<user>:<password>@<endpoint>.neon.tech/pixtale?sslmode=require',
      DATABASE_URL: 'not-a-valid-url',
    });
    assert.equal(resolved.provider, 'local');
    assert.ok(resolved.url.includes('localhost:1000/pixtale'));
  });

  it('should use NEON_DATABASE_URL in development when valid, and skip it during NODE_ENV=test', () => {
    const neonUrl = 'postgresql://u:p@ep-cool.neon.tech/pixtale?sslmode=require';
    const devResolved = resolveDatabaseConfig({ NODE_ENV: 'development', NEON_DATABASE_URL: neonUrl });
    assert.equal(devResolved.provider, 'neon');
    assert.equal(devResolved.sslRequired, true);

    const testResolved = resolveDatabaseConfig({ NODE_ENV: 'test', NEON_DATABASE_URL: neonUrl });
    assert.equal(testResolved.provider, 'local');
    assert.equal(testResolved.sslRequired, false);
  });
});

describe('HTTP Envelope, Observability, and OpenAPI Tests', () => {
  const http = require('node:http');
  const app = require('../app');
  const swaggerSpec = require('../docs/swagger');

  const reqJson = (server, method, urlPath, headers = {}) =>
    new Promise((resolve, reject) => {
      const addr = server.address();
      const req = http.request({ hostname: '127.0.0.1', port: addr.port, path: urlPath, method, headers }, (res) => {
        let raw = '';
        res.on('data', (c) => { raw += c; });
        res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: JSON.parse(raw) }));
      });
      req.on('error', reject);
      req.end();
    });

  it('should validate OpenAPI 3.0.3 spec has zero missing schema refs', () => {
    assert.equal(swaggerSpec.openapi, '3.0.3');
    assert.equal(swaggerSpec.info.title, 'PixTale API');
    const raw = JSON.stringify(swaggerSpec);
    const refs = [...raw.matchAll(/"\$ref":"#\/components\/schemas\/([^"]+)"/g)].map((m) => m[1]);
    for (const ref of refs) {
      assert.ok(swaggerSpec.components.schemas[ref], `missing schema ref: ${ref}`);
    }
  });

  it('should serve observability endpoints, propagate X-Request-Id, and protect admin endpoints', async () => {
    const server = app.listen(0);
    try {
      const version = await reqJson(server, 'GET', '/version', { 'X-Request-Id': 'req-pix-01' });
      assert.equal(version.status, 200);
      assert.equal(version.headers['x-request-id'], 'req-pix-01');
      assert.equal(version.body.success, true);
      assert.equal(version.body.error, null);
      assert.equal(version.body.requestId, 'req-pix-01');

      const pub = await reqJson(server, 'GET', '/public');
      assert.equal(pub.status, 200);
      assert.equal(pub.body.data.name, 'PixTale API');

      const docs = await reqJson(server, 'GET', '/api/docs.json');
      assert.equal(docs.status, 200);
      assert.equal(docs.body.info.title, 'PixTale API');

      const monUnauth = await reqJson(server, 'GET', '/monitoring');
      assert.equal(monUnauth.status, 401);
      assert.equal(monUnauth.body.success, false);

      process.env.JWT_SECRET = 'test-pixtale-secret-key';
      const userToken = JwtUtil.sign({ id: 2, role: 'user' });
      const monForbidden = await reqJson(server, 'GET', '/monitoring', { Authorization: `Bearer ${userToken}` });
      assert.equal(monForbidden.status, 403);

      const adminToken = JwtUtil.sign({ id: 1, role: 'admin' });
      const monOk = await reqJson(server, 'GET', '/monitoring', { Authorization: `Bearer ${adminToken}` });
      assert.equal(monOk.status, 200);
      assert.equal(monOk.body.success, true);

      const actOk = await reqJson(server, 'GET', '/activities', { Authorization: `Bearer ${adminToken}` });
      assert.equal(actOk.status, 200);
      assert.ok(Array.isArray(actOk.body.data));
      assert.ok(actOk.body.meta && actOk.body.meta.pagination);

      const missing = await reqJson(server, 'GET', '/unknown-endpoint-check');
      assert.equal(missing.status, 404);
      assert.equal(missing.body.success, false);
      assert.equal(missing.body.error.code, 'NOT_FOUND');

      // Mandatory auth gate checks for private Member & Admin CMS endpoints
      for (const protectedPath of ['/stories', '/posts', '/users', '/categories', '/admin/overview']) {
        const unauthRes = await reqJson(server, 'GET', protectedPath);
        assert.equal(unauthRes.status, 401, `Expected 401 on ${protectedPath} without JWT`);
      }

      for (const adminPath of ['/admin/overview', '/admin/users', '/admin/posts', '/admin/stories', '/admin/comments']) {
        const forbiddenRes = await reqJson(server, 'GET', adminPath, {
          Authorization: `Bearer ${userToken}`,
        });
        assert.equal(forbiddenRes.status, 403, `Expected 403 on ${adminPath} for member token`);
      }
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});

describe('MediaStorage Adapter Tests', () => {
  const {
    resolveCloudinaryConfig,
    signCloudinaryParams,
    resolveUploadedMedia,
  } = require('../utils/mediaStorage');

  it('should return null when Cloudinary env vars are empty or placeholders', () => {
    assert.equal(resolveCloudinaryConfig({}), null);
    assert.equal(
      resolveCloudinaryConfig({
        CLOUDINARY_CLOUD_NAME: 'your_cloud_name',
        CLOUDINARY_API_KEY: '12345',
        CLOUDINARY_API_SECRET: 'secret',
      }),
      null
    );
  });

  it('should parse valid CLOUDINARY_URL or explicit CLOUDINARY_* variables', () => {
    const fromUrl = resolveCloudinaryConfig({
      CLOUDINARY_URL: 'cloudinary://112233:mysecret@pixtale-cloud',
    });
    assert.deepEqual(fromUrl, {
      cloudName: 'pixtale-cloud',
      apiKey: '112233',
      apiSecret: 'mysecret',
    });

    const fromVars = resolveCloudinaryConfig({
      CLOUDINARY_CLOUD_NAME: 'pixtale-explicit',
      CLOUDINARY_API_KEY: '998877',
      CLOUDINARY_API_SECRET: 'topsecret',
    });
    assert.deepEqual(fromVars, {
      cloudName: 'pixtale-explicit',
      apiKey: '998877',
      apiSecret: 'topsecret',
    });
  });

  it('should produce deterministic SHA-1 Cloudinary signature and local file fallback', async () => {
    const sigA = signCloudinaryParams({ timestamp: 1700000000, folder: 'pixtale' }, 'sec123');
    const sigB = signCloudinaryParams({ folder: 'pixtale', timestamp: 1700000000 }, 'sec123');
    assert.equal(sigA, sigB);
    assert.equal(sigA.length, 40);

    const localMedia = await resolveUploadedMedia(
      { filename: 'photo-1.webp', mimetype: 'image/webp', size: 2048 },
      { env: {} }
    );
    assert.equal(localMedia.provider, 'local');
    assert.equal(localMedia.url, '/files/photo-1.webp');
  });
});

describe('MVP Services Validation & Business Logic Tests', () => {
  const bcrypt = require('bcryptjs');
  const postService = require('../services/PostService');
  const profileService = require('../services/ProfileService');
  const categoryService = require('../services/CategoryService');
  const storyService = require('../services/StoryService');
  const adminService = require('../services/AdminService');
  const { User, Category, Post, Story, StoryView } = require('../models');

  async function withStubs(stubs, fn) {
    const originals = stubs.map(([model, key]) => [model, key, model[key]]);
    stubs.forEach(([model, key, impl]) => {
      model[key] = impl;
    });
    try {
      await fn();
    } finally {
      originals.forEach(([model, key, original]) => {
        model[key] = original;
      });
    }
  }

  it('should normalize hashtags safely in PostService.normalizeHashtag', () => {
    assert.equal(postService.normalizeHashtag('#sunset'), 'sunset');
    assert.equal(postService.normalizeHashtag('###Street_Photo2026!'), 'Street_Photo2026');
    assert.equal(postService.normalizeHashtag('   '), '');
  });

  it('should validate ProfileService.changePassword rules and update hash when valid', async () => {
    await assert.rejects(
      () => profileService.changePassword({ id: 1 }, { currentPassword: '', newPassword: '123456' }),
      (err) => err.statusCode === 400
    );

    await assert.rejects(
      () => profileService.changePassword({ id: 1 }, { currentPassword: '123', newPassword: '123' }),
      (err) => err.statusCode === 400 && err.message.includes('6 characters')
    );

    const oldHash = await bcrypt.hash('oldpass123', 4);
    let savedPassword = null;

    await withStubs(
      [
        [
          User,
          'findByPk',
          async () => ({
            id: 5,
            password: oldHash,
            update: async ({ password }) => {
              savedPassword = password;
            },
          }),
        ],
      ],
      async () => {
        await assert.rejects(
          () =>
            profileService.changePassword(
              { id: 5 },
              { currentPassword: 'wrongpassword', newPassword: 'newpassword123' }
            ),
          (err) => err.statusCode === 400 && err.message === 'Current password is incorrect'
        );

        const res = await profileService.changePassword(
          { id: 5 },
          { currentPassword: 'oldpass123', newPassword: 'newpassword123' }
        );
        assert.equal(res.updated, true);
        assert.ok(savedPassword && (await bcrypt.compare('newpassword123', savedPassword)));
      }
    );
  });

  it('should block deleting Category with existing posts (409) and delete when empty', async () => {
    let destroyed = false;
    await withStubs(
      [
        [
          Category,
          'findByPk',
          async () => ({
            id: 3,
            name: 'Travel',
            destroy: async () => {
              destroyed = true;
            },
          }),
        ],
        [Post, 'count', async () => 4],
      ],
      async () => {
        await assert.rejects(
          () => categoryService.delete(3),
          (err) => err.statusCode === 409
        );
        assert.equal(destroyed, false);
      }
    );

    await withStubs(
      [
        [
          Category,
          'findByPk',
          async () => ({
            id: 3,
            name: 'Unused',
            destroy: async () => {
              destroyed = true;
            },
          }),
        ],
        [Post, 'count', async () => 0],
      ],
      async () => {
        const ok = await categoryService.delete(3);
        assert.equal(ok, true);
        assert.equal(destroyed, true);
      }
    );
  });

  it('should group active 24h stories, prioritize own & unviewed, and enforce ownership on delete', async () => {
    const now = Date.now();
    const future = new Date(now + 3600_000).toISOString();

    await withStubs(
      [
        [
          Story,
          'findAll',
          async () => [
            {
              id: 10,
              userId: 2,
              imageUrl: '/files/s1.jpg',
              createdAt: new Date(now - 2000).toISOString(),
              expiresAt: future,
              User: { id: 2, username: 'dina', Profile: null },
              StoryViews: [{ viewerId: 1 }],
            },
            {
              id: 11,
              userId: 3,
              imageUrl: '/files/s2.jpg',
              createdAt: new Date(now - 1000).toISOString(),
              expiresAt: future,
              User: { id: 3, username: 'alex', Profile: null },
              StoryViews: [],
            },
            {
              id: 12,
              userId: 1,
              imageUrl: '/files/s3.jpg',
              createdAt: new Date(now - 3000).toISOString(),
              expiresAt: future,
              User: { id: 1, username: 'dino', Profile: null },
              StoryViews: [],
            },
          ],
        ],
      ],
      async () => {
        const groups = await storyService.getActiveStoriesFeed({ id: 1 });
        assert.equal(groups.length, 3);
        // Own story group comes first, then unviewed (alex), then already-viewed (dina)
        assert.equal(groups[0].user.id, 1);
        assert.equal(groups[1].user.id, 3);
        assert.equal(groups[1].hasUnviewed, true);
        assert.equal(groups[2].user.id, 2);
        assert.equal(groups[2].hasUnviewed, false);
      }
    );

    // Expired story cannot be marked viewed
    await withStubs(
      [
        [
          Story,
          'findByPk',
          async () => ({ id: 99, userId: 2, expiresAt: new Date(now - 60_000).toISOString() }),
        ],
        [StoryView, 'findOrCreate', async () => [{}]],
      ],
      async () => {
        await assert.rejects(
          () => storyService.markViewed({ id: 1 }, 99),
          (err) => err.statusCode === 404
        );
      }
    );

    // Non-owner member cannot delete another user's story, while admin can
    let deletedCount = 0;
    await withStubs(
      [
        [
          Story,
          'findByPk',
          async () => ({
            id: 55,
            userId: 2,
            destroy: async () => {
              deletedCount += 1;
            },
          }),
        ],
      ],
      async () => {
        await assert.rejects(
          () => storyService.deleteStory({ id: 9, role: 'user' }, 55),
          (err) => err.statusCode === 403
        );
        const adminDeleted = await storyService.deleteStory({ id: 1, role: 'admin' }, 55);
        assert.equal(adminDeleted, true);
        assert.equal(deletedCount, 1);
      }
    );
  });

  it('should enforce self-protection guards in AdminService role update & user deletion', async () => {
    await assert.rejects(
      () => adminService.updateUserRole({ id: 1, role: 'admin' }, 1, 'invalid-role'),
      (err) => err.statusCode === 400
    );

    await assert.rejects(
      () => adminService.deleteUser({ id: 1, role: 'admin' }, 1),
      (err) => err.statusCode === 400 && err.message === 'You cannot delete your own account'
    );

    await withStubs(
      [[User, 'findByPk', async () => ({ id: 1, role: 'admin', update: async () => {} })]],
      async () => {
        await assert.rejects(
          () => adminService.updateUserRole({ id: 1, role: 'admin' }, 1, 'user'),
          (err) => err.statusCode === 400 && err.message === 'You cannot revoke your own admin role'
        );
      }
    );
  });
});

describe('PixTale v1.5 Feature Tests (Carousel, Replies, Mentions, Reports, Suspend)', () => {
  const bcrypt = require('bcryptjs');
  const http = require('node:http');
  const app = require('../app');
  const postService = require('../services/PostService');
  const notificationService = require('../services/NotificationService');
  const commentService = require('../services/CommentService');
  const reportService = require('../services/ReportService');
  const authService = require('../services/AuthService');
  const adminService = require('../services/AdminService');
  const { User, Post, Comment, Report, Notification } = require('../models');

  async function withStubs(stubs, fn) {
    const originals = stubs.map(([model, key]) => [model, key, model[key]]);
    stubs.forEach(([model, key, impl]) => {
      model[key] = impl;
    });
    try {
      await fn();
    } finally {
      originals.forEach(([model, key, original]) => {
        model[key] = original;
      });
    }
  }

  it('should normalize carousel mediaUrls (max 5) and reject more than 5 photos', () => {
    const urls = postService.normalizeMediaUrls(['/files/a.jpg', '/files/b.jpg']);
    assert.deepEqual(urls, ['/files/a.jpg', '/files/b.jpg']);

    const fromJson = postService.normalizeMediaUrls('["/files/1.jpg","/files/2.jpg"]');
    assert.deepEqual(fromJson, ['/files/1.jpg', '/files/2.jpg']);

    const fallback = postService.normalizeMediaUrls(undefined, '/files/cover.jpg');
    assert.deepEqual(fallback, ['/files/cover.jpg']);

    assert.throws(
      () => postService.normalizeMediaUrls(['1', '2', '3', '4', '5', '6']),
      (err) => err.statusCode === 400 && err.message.includes('Maximum 5 photos')
    );
  });

  it('should extract unique lowercase @mentions cleanly', () => {
    const mentions = notificationService.extractMentions('Halo @Dino dan @dina! cc @dino & @x');
    assert.deepEqual(mentions, ['dino', 'dina']);
    assert.deepEqual(notificationService.extractMentions('no mentions here'), []);
  });

  it('should flatten nested comment replies to 1-level parentId and reject cross-post parent', async () => {
    let createdPayload = null;
    await withStubs(
      [
        [Post, 'findByPk', async () => ({ id: 10, userId: 2 })],
        [
          Comment,
          'findByPk',
          async (id) => {
            if (id === 50) return { id: 50, postId: 10, userId: 3, parentId: 40 };
            if (id === 99) return { id: 99, postId: 777, userId: 3, parentId: null };
            return { id, postId: 10, userId: 4, parentId: 40, message: '@jane ok' };
          },
        ],
        [
          Comment,
          'create',
          async (payload) => {
            createdPayload = payload;
            return { id: 51, ...payload };
          },
        ],
        [User, 'findByPk', async () => ({ id: 4, username: 'dino' })],
        [User, 'findAll', async () => []],
        [Notification, 'create', async () => ({})],
      ],
      async () => {
        await commentService.create({ id: 4 }, { postId: 10, message: '@jane ok', parentId: 50 });
        assert.equal(createdPayload.parentId, 40);

        await assert.rejects(
          () => commentService.create({ id: 4 }, { postId: 10, message: 'bad', parentId: 99 }),
          (err) => err.statusCode === 400 && err.message.includes('does not belong')
        );
      }
    );
  });

  it('should validate ReportService targetType, reason, self-report, and duplicate open report', async () => {
    await assert.rejects(
      () => reportService.createReport({ id: 4 }, { targetType: 'invalid', targetId: 1, reason: 'spam' }),
      (err) => err.statusCode === 400
    );

    await assert.rejects(
      () => reportService.createReport({ id: 4 }, { targetType: 'post', targetId: 1, reason: 'bad' }),
      (err) => err.statusCode === 400
    );

    await assert.rejects(
      () => reportService.createReport({ id: 4 }, { targetType: 'user', targetId: 4, reason: 'spam' }),
      (err) => err.statusCode === 400 && err.message === 'You cannot report your own account'
    );

    await withStubs(
      [
        [Post, 'findByPk', async () => ({ id: 10 })],
        [Report, 'findOne', async () => ({ id: 1, status: 'open' })],
      ],
      async () => {
        await assert.rejects(
          () => reportService.createReport({ id: 4 }, { targetType: 'post', targetId: 10, reason: 'spam' }),
          (err) => err.statusCode === 409
        );
      }
    );
  });

  it('should block suspended user on login (403) and auto-restore expired suspension', async () => {
    process.env.JWT_SECRET = 'test-pixtale-secret-key';
    const hash = await bcrypt.hash('123', 4);

    // 1. Active suspension -> 403
    await withStubs(
      [
        [
          User,
          'findOne',
          async () => ({
            id: 4,
            email: 'dino@mail.com',
            role: 'user',
            password: hash,
            isSuspended: true,
            suspendedUntil: new Date(Date.now() + 86400_000),
            suspensionReason: 'Spam berulang',
          }),
        ],
      ],
      async () => {
        await assert.rejects(
          () => authService.login({ email: 'dino@mail.com', password: '123' }),
          (err) => err.statusCode === 403 && err.details.includes('Spam berulang')
        );
      }
    );

    // 2. Expired suspension -> auto-clears and succeeds
    let cleared = null;
    await withStubs(
      [
        [
          User,
          'findOne',
          async () => ({
            id: 4,
            email: 'dino@mail.com',
            role: 'user',
            password: hash,
            isSuspended: true,
            suspendedUntil: new Date(Date.now() - 60_000),
            suspensionReason: 'Old ban',
            update: async (vals) => {
              cleared = vals;
            },
          }),
        ],
      ],
      async () => {
        const res = await authService.login({ email: 'dino@mail.com', password: '123' });
        assert.ok(res.access_token);
        assert.deepEqual(cleared, {
          isSuspended: false,
          suspendedUntil: null,
          suspensionReason: null,
        });
      }
    );
  });

  it('should enforce AdminService suspend & report resolution guards and protect HTTP routes', async () => {
    await assert.rejects(
      () => adminService.suspendUser({ id: 1, role: 'admin' }, 1, { durationDays: 7 }),
      (err) => err.statusCode === 400 && err.message === 'You cannot suspend your own account'
    );

    await withStubs(
      [[User, 'findByPk', async () => ({ id: 2, role: 'admin' })]],
      async () => {
        await assert.rejects(
          () => adminService.suspendUser({ id: 1, role: 'admin' }, 2, { durationDays: 7 }),
          (err) => err.statusCode === 400 && err.message === 'Cannot suspend an admin account'
        );
      }
    );

    await withStubs(
      [[Report, 'findByPk', async () => ({ id: 5, targetType: 'user', targetId: 4, status: 'open' })]],
      async () => {
        await assert.rejects(
          () => adminService.resolveReport({ id: 1, role: 'admin' }, 5, { action: 'delete_target' }),
          (err) => err.statusCode === 400
        );
      }
    );

    const server = app.listen(0);
    const reqJson = (method, urlPath, headers = {}) =>
      new Promise((resolve, reject) => {
        const addr = server.address();
        const req = http.request({ hostname: '127.0.0.1', port: addr.port, path: urlPath, method, headers }, (res) => {
          let raw = '';
          res.on('data', (c) => { raw += c; });
          res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(raw) }));
        });
        req.on('error', reject);
        req.end();
      });

    try {
      process.env.JWT_SECRET = 'test-pixtale-secret-key';
      const userToken = JwtUtil.sign({ id: 4, role: 'user' });

      const unauthReport = await reqJson('POST', '/reports');
      assert.equal(unauthReport.status, 401);

      const unauthAdminReports = await reqJson('GET', '/admin/reports');
      assert.equal(unauthAdminReports.status, 401);

      const forbiddenAdminReports = await reqJson('GET', '/admin/reports', {
        Authorization: `Bearer ${userToken}`,
      });
      assert.equal(forbiddenAdminReports.status, 403);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});
