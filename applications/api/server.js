require('dotenv').config();
const app = require('./app');
const db = require('./models');

let PORT = parseInt(process.env.PORT, 10) || 5000;

async function start() {
  try {
    await db.sequelize.authenticate();
    const isNeon = (process.env.DATABASE_URL || '').includes('neon.tech');
    console.log(`✅ Database connected (${isNeon ? 'Neon PostgreSQL' : 'Local PostgreSQL'})`);
    console.log('ℹ️  Schema dikelola lewat migration (npm run migrate), bukan sync().');

    function listen(port) {
      const server = app.listen(port, () => {
        console.log(`🚀 Server running at http://localhost:${port}`);
        console.log(`📚 Swagger docs at http://localhost:${port}/api-docs`);
      });

      server.on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
          console.warn(`⚠️  Port ${port} sedang dipakai. Mencoba port alternatif ${port + 1}...`);
          listen(port + 1);
        } else {
          console.error('❌ Server listen error:', err);
          process.exit(1);
        }
      });
    }

    listen(PORT);
  } catch (err) {
    console.error('❌ Unable to start server:', err);
    process.exit(1);
  }
}

start();
