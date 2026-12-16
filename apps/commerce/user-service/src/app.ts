import express from 'express';

const users = [
  { id: 'u_1', name: 'Ada Lovelace' },
  { id: 'u_2', name: 'Grace Hopper' },
];

export function createApp() {
  const app = express();

  app.get('/health', (_req, res) => {
    res.json({ service: 'user-service', status: 'ok' });
  });

  app.get('/users', (_req, res) => {
    res.json(users);
  });

  app.get('/users/:id', (req, res) => {
    const user = users.find((candidate) => candidate.id === req.params.id);
    if (!user) {
      res.status(404).json({ error: 'user not found' });
      return;
    }
    res.json(user);
  });

  return app;
}
