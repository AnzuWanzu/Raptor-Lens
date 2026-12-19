import express, { type ErrorRequestHandler } from 'express';
import {
  InMemoryUserRepository,
  type UserRepository,
} from './repositories/user.repository';
import { usersRouter } from './routes/users.routes';
import { UserService } from './services/user.service';

export interface UserAppDeps {
  users: UserRepository;
}

/** Wires the layers together. Tests pass their own repository to control the data. */
export function createApp(deps: Partial<UserAppDeps> = {}) {
  const users = deps.users ?? new InMemoryUserRepository();
  const app = express();

  app.get('/health', (_req, res) => {
    res.json({ service: 'user-service', status: 'ok' });
  });

  app.use('/users', usersRouter(new UserService(users)));

  // Express knows an error handler by its four arguments, so _next has to stay.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const onError: ErrorRequestHandler = (error, _req, res, _next) => {
    console.error('[user-service]', error);
    res.status(500).json({ error: 'internal error' });
  };
  app.use(onError);

  return app;
}
