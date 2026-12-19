import type { Product } from '@deskworks/contracts';
import type { ProductRepository } from '../repositories/product.repository';

/** Business rules for the catalog: what a shopper can see and how it's filtered. */
export class ProductService {
  constructor(private readonly products: ProductRepository) {}

  async listProducts(filter: { category?: string } = {}): Promise<Product[]> {
    const all = await this.products.findAll();
    return filter.category
      ? all.filter((product) => product.category === filter.category)
      : all;
  }

  getProduct(id: string): Promise<Product | undefined> {
    return this.products.findById(id);
  }
}
