import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { DIContainer } from './infrastructure/di/container';
import { createAuthRoutes } from './presentation/routes/auth.routes';
import { createPostRoutes } from './presentation/routes/post.routes';
import { authMiddleware } from './presentation/middleware/auth.middleware';
import { errorHandler } from './presentation/middleware/error.middleware';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

let container: DIContainer;

async function startServer() {
  try {
    // Initialize DI Container
    container = new DIContainer(
      (process.env.DB_STRATEGY as 'postgresql' | 'mongodb') || 'postgresql',
      process.env.MONGODB_URI,
      'production_db',
      process.env.REDIS_HOST || 'localhost',
      parseInt(process.env.REDIS_PORT || '6379'),
      process.env.REDIS_PASSWORD
    );

    await container.initialize();

    // Initialize controllers
    const authController = container.getAuthController(
      process.env.JWT_SECRET!,
      process.env.JWT_REFRESH_SECRET!,
      process.env.JWT_EXPIRES_IN || '15m',
      process.env.JWT_REFRESH_EXPIRES_IN || '7d'
    );

    const postController = container.getPostController();

    // Routes
    app.use('/api/auth', createAuthRoutes(authController));
    app.use(
      '/api/posts',
      createPostRoutes(postController, authMiddleware(process.env.JWT_SECRET!))
    );

    // Health check
    app.get('/health', (req, res) => {
      res.json({ status: 'ok', timestamp: new Date().toISOString() });
    });

    // Error handler (must be last)
    app.use(errorHandler);

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📊 Database strategy: ${process.env.DB_STRATEGY || 'postgresql'}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully...');
  if (container) {
    await container.shutdown();
  }
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully...');
  if (container) {
    await container.shutdown();
  }
  process.exit(0);
});

