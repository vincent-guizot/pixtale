require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const swaggerUi = require('swagger-ui-express');

const swaggerSpec = require('./docs/swagger');
const routes = require('./routes');
const requestId = require('./middlewares/requestId');
const authenticate = require('./middlewares/authenticate');
const authorizeAdmin = require('./middlewares/authorizeAdmin');
const errorHandler = require('./middlewares/errorHandler');
const ApiResponse = require('./utils/ApiResponse');
const { HEADER_REQUEST_ID, ERROR_CODES } = require('./constants');
const { trackingMiddleware, createObservabilityHandlers } = require('./observability');

const app = express();
const db = require('./models');
const obs = createObservabilityHandlers(db);

function resolveCorsOrigins() {
  const raw = String(process.env.CORS_ALLOW_ORIGINS || '').trim();
  if (!raw || raw === '*') return '*';
  const list = raw.split(',').map((s) => s.trim()).filter(Boolean);
  return list.length > 0 ? list : '*';
}

app.use(requestId);
app.use(trackingMiddleware);
app.use(
  cors({
    origin: resolveCorsOrigins(),
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', HEADER_REQUEST_ID],
    exposedHeaders: [HEADER_REQUEST_ID],
  })
);
app.use(express.json());

// Melayani file upload statis dari folder /files
app.use('/files', express.static(path.join(__dirname, 'files')));

// Home
app.get('/', (req, res) => {
  return ApiResponse.success(res, {
    message: 'Welcome to PixTale API 📸',
    data: {
      docs: '/api/docs',
      openapi: '/api/docs.json',
      health: '/health',
    },
  });
});

// Observability routes (publik & admin)
app.get('/health', obs.health);
app.get('/version', obs.version);
app.get('/public', obs.publicInfo);
app.get('/monitoring', authenticate, authorizeAdmin, obs.monitoring);
app.get('/activities', authenticate, authorizeAdmin, obs.activities);

// Swagger / OpenAPI docs
app.get('/api/docs.json', (req, res) => res.json(swaggerSpec));
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Semua route utama
app.use('/', routes);

// 404 handler
app.use((req, res) => {
  return ApiResponse.error(res, {
    message: 'Not found',
    details: `Route ${req.originalUrl} not found`,
    code: ERROR_CODES.NOT_FOUND,
    statusCode: 404,
  });
});

// Error handler terpusat, harus di paling akhir
app.use(errorHandler);

module.exports = app;
