import mongoose from 'mongoose';
import app from './app.js';
import connectDB from './config/db.js';

const PORT = process.env.PORT || 5000;

// Connect database then start server listener
const startServer = async () => {
  try {
    await connectDB();
    
    const server = app.listen(PORT, () => {
      console.log(`[Server] Running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });

    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`\n[Server Error] Port ${PORT} is already in use.`);
        process.exit(1);
      } else {
        console.error(`Server error: ${error.message}`);
        process.exit(1);
      }
    });

    // Graceful Shutdown
    const handleShutdown = async (signal) => {
      console.log(`\n[Server] Received ${signal}. Closing HTTP server and database connections...`);
      server.close(async () => {
        try {
          await mongoose.connection.close();
          console.log('[Server] Database connection closed cleanly.');
          process.exit(0);
        } catch (err) {
          console.error('[Server] Error during shutdown:', err);
          process.exit(1);
        }
      });
    };

    process.on('SIGTERM', () => handleShutdown('SIGTERM'));
    process.on('SIGINT', () => handleShutdown('SIGINT'));

  } catch (error) {
    console.error(`Server startup failure: ${error.message}`);
    process.exit(1);
  }
};

startServer();
