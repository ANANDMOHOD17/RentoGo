import app from './app.js';
import { env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { seedDatabase } from './utils/seedData.js';

const startServer = async () => {
  try {
    console.log('🚀 Starting Rentogo Rental Discovery API Server...');
    const conn = await connectDB();

    if (conn) {
      await seedDatabase();
    } else {
      console.warn('⚠️ Warning: Database not connected immediately. Server will start in degraded mode and retry on incoming requests.');
    }

    const server = app.listen(env.PORT, () => {
      console.log(`🌐 Rentogo API Server is running on port ${env.PORT} [${env.NODE_ENV}]`);
      console.log(`📡 Health Check: http://localhost:${env.PORT}/api/health`);
    });

    server.on('error', async (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`\n⚠️ Port ${env.PORT} is currently in use.`);
        console.error(`💡 Tip: Run 'npm run clean:ports' from the project root to release port ${env.PORT}.\n`);
      } else {
        console.error('❌ Server listener error:', err);
      }
      await disconnectDB();
      process.exit(1);
    });

    // Graceful shutdown handlers
    const shutdown = async (signal) => {
      console.log(`\n🛑 Received ${signal}. Shutting down Rentogo API server gracefully...`);
      server.close(async () => {
        await disconnectDB();
        console.log('👋 Server shutdown completed.');
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));

    return server;
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
