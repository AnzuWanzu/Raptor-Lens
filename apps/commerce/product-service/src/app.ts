import express from 'express';

export interface Product {
  id: string;
  name: string;
  description: string;
  category: 'input' | 'audio' | 'display' | 'desk';
  /** In whole pesos. */
  price: number;
}

const products: Product[] = [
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

export function createApp() {
  const app = express();

  app.get('/health', (_req, res) => {
    res.json({ service: 'product-service', status: 'ok' });
  });

  app.get('/products', (req, res) => {
    const { category } = req.query;
    res.json(
      typeof category === 'string' && category
        ? products.filter((product) => product.category === category)
        : products,
    );
  });

  app.get('/products/:id', (req, res) => {
    const product = products.find((candidate) => candidate.id === req.params.id);
    if (!product) {
      res.status(404).json({ error: 'product not found' });
      return;
    }
    res.json(product);
  });

  return app;
}
