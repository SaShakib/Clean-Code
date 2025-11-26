import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { authRateLimiter } from '../middleware/rateLimit.middleware';

export const createAuthRoutes = (authController: AuthController) => {
  const router = Router();

  router.post('/register', authRateLimiter, authController.register);
  router.post('/login', authRateLimiter, authController.login);
  router.post('/refresh', authController.refreshToken);

  return router;
};

