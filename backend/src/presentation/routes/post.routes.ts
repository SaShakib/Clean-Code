import { Router } from 'express';
import { PostController } from '../controllers/PostController';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware';
import { apiRateLimiter } from '../middleware/rateLimit.middleware';

export const createPostRoutes = (
  postController: PostController,
  authMiddlewareFn: ReturnType<typeof authMiddleware>
) => {
  const router = Router();

  router.use(authMiddlewareFn);
  router.use(apiRateLimiter);

  router.post('/', postController.create);
  router.get('/', postController.getAll);

  return router;
};

