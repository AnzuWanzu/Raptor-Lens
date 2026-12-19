import express, { type ErrorRequestHandler } from 'express';
import {
  InMemoryProductRepository,
  type ProductRepository,
} from './repositories/product.repository';
import { productsRouter } from './routes/products.routes';
import { ProductService } from './services/product.service';

export interface ProductAppDeps {
  products: ProductRepository;
}

/** Wires the layers together. Tests pass their own repository to control the data. */
export function createApp(deps: Partial<ProductAppDeps> = {}) {
  const products = deps.products ?? new InMemoryProductRepository();
  const app = express();

  app.get('/health', (_req, res) => {
    res.json({ service: 'product-service', status: 'ok' });
  });

  app.use('/products', productsRouter(new ProductService(products)));

  // Express knows an error handler by its four arguments, so _next has to stay.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const onError: ErrorRequestHandler = (error, _req, res, _next) => {
    console.error('[product-service]', error);
    res.status(500).json({ error: 'internal error' });
  };
  app.use(onError);

  return app;
}
