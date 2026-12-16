import type { Product } from '@deskworks/contracts';

/**
 * Where the catalog is kept. Routes and services only see this interface, so the
 * in-memory version below can be swapped for a database without touching them.
 */
export interface ProductRepository {
  findAll(): Promise<Product[]>;
  findById(id: string): Promise<Product | undefined>;
}

const seedProducts: Product[] = [
  { id: 'p_keyboard', name: 'Mechanical keyboard', description: 'Tactile switches, 75% layout, USB-C.', category: 'input', price: 4800 },
  { id: 'p_mouse', name: 'Wireless mouse', description: 'Quiet clicks and a battery that lasts months.', category: 'input', price: 1500 },
  { id: 'p_headphones', name: 'Wireless headphones', description: 'Noise cancelling, 30 hours of battery.', category: 'audio', price: 6200 },
  { id: 'p_speaker', name: 'Desk speaker', description: 'Small speaker with surprisingly warm sound.', category: 'audio', price: 2900 },
  { id: 'p_monitor', name: '27" 4K monitor', description: 'Sharp text, factory colour calibrated.', category: 'display', price: 12500 },
  { id: 'p_stand', name: 'Laptop stand', description: 'Aluminium, raises the screen to eye level.', category: 'display', price: 2300 },
  { id: 'p_lamp', name: 'Desk lamp', description: 'Warm-to-cool light with a dimmer.', category: 'desk', price: 1900 },
  { id: 'p_mug', name: 'Stoneware mug', description: 'Holds 350 ml of coffee, keeps it warm.', category: 'desk', price: 450 },
  { id: 'p_cable', name: 'USB-C cable', description: 'Braided, 2 m, 100 W charging.', category: 'desk', price: 350 },
];

export class InMemoryProductRepository implements ProductRepository {
  private readonly products: Product[];

  constructor(products: Product[] = seedProducts) {
    this.products = [...products];
  }

  async findAll(): Promise<Product[]> {
    return [...this.products];
  }

  async findById(id: string): Promise<Product | undefined> {
    return this.products.find((product) => product.id === id);
  }
}
