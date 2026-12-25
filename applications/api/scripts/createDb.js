require('dotenv').config();
const { Client } = require('pg');
const { resolveDatabaseConfig } = require('../config/config');
const { DEFAULT_LOCAL_DB_PORT, DEFAULT_LOCAL_DB_NAME } = require('../constants');

async function createDatabaseIfNotExists() {
  const resolved = resolveDatabaseConfig(process.env);

  if (resolved.provider === 'neon') {
    console.log('[db:create] Cloud/Neon database detected; skipping CREATE DATABASE.');
    return;
  }

  let targetDb = process.env.DB_NAME || DEFAULT_LOCAL_DB_NAME;
  let maintenanceConfig;

  try {
    const parsedUrl = new URL(resolved.url);
    const extractedDb = parsedUrl.pathname.replace(/^\//, '');
    if (extractedDb) {
      targetDb = extractedDb;
    }

    maintenanceConfig = {
      host: parsedUrl.hostname || 'localhost',
      port: parseInt(parsedUrl.port, 10) || DEFAULT_LOCAL_DB_PORT,
      user: parsedUrl.username ? decodeURIComponent(parsedUrl.username) : 'postgres',
      password: parsedUrl.password ? decodeURIComponent(parsedUrl.password) : 'admin',
      database: 'postgres',
    };
  } catch {
    maintenanceConfig = {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT, 10) || DEFAULT_LOCAL_DB_PORT,
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'admin',
      database: 'postgres',
    };
  }

  if (resolved.sslRequired) {
    maintenanceConfig.ssl = { rejectUnauthorized: false };
  }

  const client = new Client(maintenanceConfig);

  try {
    await client.connect();

    const checkRes = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [targetDb]);

    if (checkRes.rowCount === 0) {
      await client.query(`CREATE DATABASE "${targetDb}"`);
      console.log(`[db:create] Database "${targetDb}" berhasil dibuat.`);
    } else {
      console.log(`[db:create] Database "${targetDb}" sudah ada, siap digunakan.`);
    }
  } catch (err) {
    console.warn(`[db:create] Catatan/Peringatan: ${err.message}`);
  } finally {
    await client.end().catch(() => {});
  }
}

createDatabaseIfNotExists();
