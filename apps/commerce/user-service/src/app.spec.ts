import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it } from 'vitest';
import { createApp } from './app';

let server: Server | undefined;

async function start(): Promise<string> {
  server = createApp().listen(0);
  await new Promise((resolve) => server?.once('listening', resolve));
  const { port } = server.address() as AddressInfo;
  return `http://127.0.0.1:${port}`;
}

afterEach(() => {
  server?.close();
});

describe('GET /users/:id', () => {
  it('returns a known customer', async () => {
    const baseUrl = await start();

    const response = await fetch(`${baseUrl}/users/u_1`);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ id: 'u_1', name: 'Ada Lovelace' });
  });

  it('answers 404 with a JSON error for a customer that does not exist', async () => {
    const baseUrl = await start();

    const response = await fetch(`${baseUrl}/users/u_missing`);

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: 'user not found' });
  });
});

describe('GET /users', () => {
  it('lists every customer, so the storefront can offer them as accounts', async () => {
    const baseUrl = await start();

    const response = await fetch(`${baseUrl}/users`);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([
      { id: 'u_1', name: 'Ada Lovelace' },
      { id: 'u_2', name: 'Grace Hopper' },
    ]);
  });
});
