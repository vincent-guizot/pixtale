require('dotenv').config();
const {
  DEFAULT_LOCAL_DB_HOST,
  DEFAULT_LOCAL_DB_PORT,
  DEFAULT_LOCAL_DB_USER,
  DEFAULT_LOCAL_DB_PASSWORD,
  DEFAULT_LOCAL_DB_NAME,
} = require('../constants');

function isPlaceholderUrl(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return true;
  const lower = trimmed.toLowerCase();
  if (['placeholder', 'your_', 'your-', 'changeme', '<user>', '<password>', '<endpoint>', 'example.com'].some((m) => lower.includes(m))) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol !== 'postgres:' && parsed.protocol !== 'postgresql:';
  } catch {
    return true;
  }
}

function isRemoteSslUrl(urlStr) {
  const lower = String(urlStr || '').toLowerCase();
  return lower.includes('sslmode=require') || lower.includes('.neon.tech');
}

function buildLocalUrl(env = process.env) {
  const host = String(env.DB_HOST || DEFAULT_LOCAL_DB_HOST).trim();
  const port = parseInt(env.DB_PORT, 10) || DEFAULT_LOCAL_DB_PORT;
  const user = encodeURIComponent(env.DB_USER || DEFAULT_LOCAL_DB_USER);
  const password = encodeURIComponent(env.DB_PASSWORD || DEFAULT_LOCAL_DB_PASSWORD);
  const dbName = String(env.DB_NAME || DEFAULT_LOCAL_DB_NAME).trim();
  return `postgresql://${user}:${password}@${host}:${port}/${dbName}`;
}

/**
 * Resolve PostgreSQL connection deterministically:
 * - NODE_ENV=test always ignores NEON_* to prevent touching cloud DB.
 * - Priority 1: NEON_DIRECT_URL / NEON_DATABASE_URL (when valid & non-placeholder)
 * - Priority 2: DIRECT_URL / DATABASE_URL (when valid & non-placeholder)
 * - Priority 3: Local PostgreSQL (default localhost:1000/pixtale)
 */
function resolveDatabaseConfig(env = process.env) {
  const nodeEnv = env.NODE_ENV || 'development';
  let url = '';
  let provider = 'local';

  if (nodeEnv !== 'test') {
    const neonCandidate = env.NEON_DIRECT_URL || env.NEON_DATABASE_URL;
    if (!isPlaceholderUrl(neonCandidate)) {
      url = String(neonCandidate).trim();
      provider = 'neon';
    }
  }

  if (!url) {
    const directCandidate = env.DIRECT_URL || env.DATABASE_URL;
    if (!isPlaceholderUrl(directCandidate)) {
      url = String(directCandidate).trim();
      provider = isRemoteSslUrl(url) ? 'neon' : 'url';
    }
  }

  if (!url) {
    url = buildLocalUrl(env);
    provider = 'local';
  }

  const sslRequired =
    env.DATABASE_SSL === 'true' || provider === 'neon' || isRemoteSslUrl(url);

  return {
    url,
    provider,
    sslRequired,
    sequelizeOptions: {
      dialect: 'postgres',
      dialectOptions: sslRequired
        ? {
            ssl: {
              require: true,
              rejectUnauthorized: false,
            },
          }
        : {},
      logging: false,
    },
  };
}

function buildCliConfig(nodeEnv) {
  const resolved = resolveDatabaseConfig({ ...process.env, NODE_ENV: nodeEnv });
  return {
    url: resolved.url,
    ...resolved.sequelizeOptions,
  };
}

module.exports = {
  development: buildCliConfig('development'),
  test: buildCliConfig('test'),
  production: buildCliConfig('production'),
  isPlaceholderUrl,
  isRemoteSslUrl,
  resolveDatabaseConfig,
};
