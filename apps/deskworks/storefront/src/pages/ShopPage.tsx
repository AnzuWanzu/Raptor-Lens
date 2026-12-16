import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ProductArt } from '../components/ProductArt';
import type { Category } from '../lib/api';
import { peso } from '../lib/cart';
import { useShop } from '../lib/shop-context';

const CATEGORIES: { id: Category | 'all'; label: string }[] = [
  { id: 'all', label: 'Everything' },
  { id: 'input', label: 'Keyboards & mice' },
  { id: 'audio', label: 'Audio' },
  { id: 'display', label: 'Screens' },
  { id: 'desk', label: 'Desk' },
];

export function ShopPage() {
  const { products, productsError, cart, dispatch } = useShop();
  const [category, setCategory] = useState<Category | 'all'>('all');
  const [justAdded, setJustAdded] = useState<string>();
  const shown = category === 'all' ? products : products.filter((p) => p.category === category);

  const add = (productId: string, name: string) => {
    dispatch({ type: 'add', productId });
    setJustAdded(name);
  };

  return (
    <main className="page">
      <section className="hero">
        <h1>Gear for a desk you like sitting at</h1>
        <p>Keyboards, lamps, mugs and the cables in between. Free delivery in Metro Manila.</p>
      </section>

      <div className="tabs" role="group" aria-label="Category">
        {CATEGORIES.map((c) => (
          <button key={c.id} type="button" className={`tab ${category === c.id ? 'active' : ''}`} aria-pressed={category === c.id} onClick={() => setCategory(c.id)}>
            {c.label}
          </button>
        ))}
      </div>

      {justAdded && (
        <p className="toast" role="status">
          Added {justAdded} to your cart. <Link to="/cart">View cart</Link>
        </p>
      )}

      {productsError ? (
        <div className="notice error">
          <b>The catalog isn't loading.</b> product-service said: {productsError}. Is it running on port 3104?
        </div>
      ) : products.length === 0 ? (
        <p className="muted">Loading the catalog…</p>
      ) : (
        <ul className="grid">
          {shown.map((product) => {
            const inCart = cart.find((line) => line.productId === product.id)?.quantity ?? 0;
            return (
              <li key={product.id} className="card">
                <ProductArt productId={product.id} category={product.category} label={product.name} />
                <div className="card-body">
                  <h2>{product.name}</h2>
                  <p>{product.description}</p>
                  <div className="card-foot">
                    <span className="price">{peso(product.price)}</span>
                    <button type="button" className="btn primary" onClick={() => add(product.id, product.name)}>
                      {inCart ? `Add another (${inCart})` : 'Add to cart'}
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
