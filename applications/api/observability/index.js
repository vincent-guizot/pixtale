const ApiResponse = require('../utils/ApiResponse');
const { SERVICE_NAME, APP_VERSION } = require('../constants');
const { resolveDatabaseConfig } = require('../config/config');

const startedAt = Date.now();
const maxLogs = 100;
const activities = [];
let totalRequests = 0;
let errorRequests = 0;

function trackingMiddleware(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    totalRequests += 1;
    if (res.statusCode >= 400) errorRequests += 1;
    activities.unshift({
      requestId: req.requestId || res.locals?.requestId,
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      durationMs: Date.now() - start,
      timestamp: new Date().toISOString(),
    });
    if (activities.length > maxLogs) activities.length = maxLogs;
  });
  next();
}

function createObservabilityHandlers(db) {
  const getDbState = async () => {
    if (!db || !db.sequelize) return false;
    try {
      await db.sequelize.authenticate();
      return true;
    } catch {
      return false;
    }
  };

  return {
    health: async (req, res) => {
      const resolved = resolveDatabaseConfig(process.env);
      const databaseReady = await getDbState();
      return ApiResponse.success(res, {
        message: 'Service is healthy',
        data: {
          status: 'healthy',
          service: SERVICE_NAME,
          version: APP_VERSION,
          environment: process.env.NODE_ENV || 'development',
          databaseReady,
          dbProvider: resolved.provider,
          uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
          timestamp: new Date().toISOString(),
        },
      });
    },

    version: (req, res) => {
      return ApiResponse.success(res, {
        message: 'Version retrieved successfully',
        data: {
          service: SERVICE_NAME,
          version: APP_VERSION,
          nodeVersion: process.version,
        },
      });
    },

    publicInfo: (req, res) => {
      return ApiResponse.success(res, {
        message: 'Public service metadata retrieved successfully',
        data: {
          name: 'PixTale API',
          service: SERVICE_NAME,
          version: APP_VERSION,
          docsUrl: '/api/docs',
          openapiUrl: '/api/docs.json',
          healthUrl: '/health',
        },
      });
    },

    monitoring: async (req, res) => {
      const mem = process.memoryUsage();
      const resolved = resolveDatabaseConfig(process.env);
      const databaseReady = await getDbState();
      return ApiResponse.success(res, {
        message: 'Monitoring metrics retrieved successfully',
        data: {
          service: SERVICE_NAME,
          environment: process.env.NODE_ENV || 'development',
          databaseReady,
          dbProvider: resolved.provider,
          uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
          requests: {
            total: totalRequests,
            errors: errorRequests,
          },
          memory: {
            rssMB: Number((mem.rss / (1024 * 1024)).toFixed(2)),
            heapUsedMB: Number((mem.heapUsed / (1024 * 1024)).toFixed(2)),
          },
          timestamp: new Date().toISOString(),
        },
      });
    },

    activities: (req, res) => {
      return ApiResponse.success(res, {
        message: 'Recent activities retrieved successfully',
        data: activities,
        meta: {
          pagination: ApiResponse.buildPagination(1, maxLogs, activities.length),
        },
      });
    },
  };
}

module.exports = {
  trackingMiddleware,
  createObservabilityHandlers,
};
