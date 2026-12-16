import type { ApiError, Product } from '@deskworks/contracts';
import { Router, type Response } from 'express';
import type { ProductService } from '../services/product.service';

/** HTTP layer: turns requests into service calls and results into status codes. */
export function productsRouter(service: ProductService): Router {
  const router = Router();

  router.get('/', async (req, res: Response<Product[]>) => {
    const { category } = req.query;
    res.json(
      await service.listProducts({
        category: typeof category === 'string' ? category : undefined,
      }),
    );
  });

  router.get('/:id', async (req, res: Response<Product | ApiError>) => {
    const product = await service.getProduct(req.params.id);
    if (!product) {
      res.status(404).json({ error: 'product not found' });
      return;
    }
    res.json(product);
  });

  return router;
}
