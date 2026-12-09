import { createApp } from './app';

const app = createApp({
  failureRate: Number(process.env.PAYMENT_FAILURE_RATE ?? 0),
  delayMs: Number(process.env.PAYMENT_DELAY_MS ?? 0),
  declineAbove: Number(process.env.PAYMENT_DECLINE_ABOVE ?? 10_000),
});

const port = process.env.PORT || 3103;
const server = app.listen(port, async (error?: Error) => {
  // A failed listen also reaches the 'error' listener below
  if (error) {
    return;
  }
  console.log(`Listening at http://localhost:${port}/health`);
  // Set when Nx waits for this server to be ready
  if (process.env.NX_READY_SIGNAL_SOCKET) {
    try {
      // Function keeps TypeScript and bundlers from rewriting or bundling the import
      const load = new Function('s', 'return import(s)') as (
        s: string,
      ) => Promise<{ emitReadySignal(server: unknown): boolean }>;
      (await load('@nx/js/ready-signal')).emitReadySignal(server);
    } catch {
      // @nx/js isn't installed
    }
  }
});
server.on('error', (error) => {
  console.error(error);
  // Errors after listen, such as a failed accept, leave the server running
  if (!server.listening) {
    process.exit(1);
  }
});
