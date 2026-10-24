require("dotenv").config();
const { Client } = require("pg");

async function createDatabaseIfNotExists() {
  const dbUrl = process.env.DATABASE_URL;
  let targetDb = process.env.DB_NAME || "pixtale";
  let maintenanceConfig = {};

  if (dbUrl) {
    try {
      const parsedUrl = new URL(dbUrl);
      const extractedDb = parsedUrl.pathname.replace(/^\//, "");
      if (extractedDb) {
        targetDb = extractedDb;
      }

      maintenanceConfig = {
        host: parsedUrl.hostname || "localhost",
        port: parseInt(parsedUrl.port, 10) || 5432,
        user: parsedUrl.username
          ? decodeURIComponent(parsedUrl.username)
          : "postgres",
        password: parsedUrl.password
          ? decodeURIComponent(parsedUrl.password)
          : "postgres",
        database: "postgres",
      };
    } catch {
      maintenanceConfig = {
        host: process.env.DB_HOST || "localhost",
        port: parseInt(process.env.DB_PORT, 10) || 5432,
        user: process.env.DB_USER || "postgres",
        password: process.env.DB_PASSWORD || "postgres",
        database: "postgres",
      };
    }
  } else {
    maintenanceConfig = {
      host: process.env.DB_HOST || "localhost",
      port: parseInt(process.env.DB_PORT, 10) || 1000,
      user: process.env.DB_USER || "postgres",
      password: process.env.DB_PASSWORD || "postgres",
      database: "postgres",
    };
  }

  // Aktifkan SSL hanya jika dikonfigurasi
  if (
    process.env.DATABASE_SSL === "true" ||
    (dbUrl && dbUrl.includes("sslmode=require"))
  ) {
    maintenanceConfig.ssl = { rejectUnauthorized: false };
  }

  const client = new Client(maintenanceConfig);

  try {
    await client.connect();

    // Periksa apakah database target sudah ada
    const checkRes = await client.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [targetDb],
    );

    if (checkRes.rowCount === 0) {
      // Buat database jika belum ada
      await client.query(`CREATE DATABASE "${targetDb}"`);
      console.log(`[db:create] Database "${targetDb}" berhasil dibuat.`);
    } else {
      console.log(
        `[db:create] Database "${targetDb}" sudah ada, siap digunakan.`,
      );
    }
  } catch (err) {
    console.warn(`[db:create] Catatan/Peringatan: ${err.message}`);
  } finally {
    await client.end().catch(() => {});
  }
}

createDatabaseIfNotExists();
