import type { ApiError, User } from '@deskworks/contracts';
import { Router, type Response } from 'express';
import type { UserService } from '../services/user.service';

/** HTTP layer: turns requests into service calls and results into status codes. */
export function usersRouter(service: UserService): Router {
  const router = Router();

  router.get('/', async (_req, res: Response<User[]>) => {
    res.json(await service.listUsers());
  });

  router.get('/:id', async (req, res: Response<User | ApiError>) => {
    const user = await service.getUser(req.params.id);
    if (!user) {
      res.status(404).json({ error: 'user not found' });
      return;
    }
    res.json(user);
  });

  return router;
}
