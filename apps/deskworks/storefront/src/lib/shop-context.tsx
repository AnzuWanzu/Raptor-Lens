import { createContext, useContext, useEffect, useReducer, useState, type ReactNode } from 'react';
import { shopApi, type Customer, type Product } from './api';
import { cartReducer, type CartAction, type CartLine } from './cart';
import { retryWhileStarting } from './retry';

/** A test account the user-service doesn't know, to try the "user not found" path. */
export const UNKNOWN_CUSTOMER: Customer = { id: 'u_unknown', name: 'Unknown customer (test)' };

interface ShopState {
  products: Product[];
  productsError: string | undefined;
  customers: Customer[];
  customerId: string;
  customer: Customer | undefined;
  setCustomerId: (id: string) => void;
  cart: CartLine[];
  dispatch: (action: CartAction) => void;
}

const ShopContext = createContext<ShopState | null>(null);
const CART_KEY = 'deskworks.cart';
const CUSTOMER_KEY = 'deskworks.customer';

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [productsError, setProductsError] = useState<string>();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customerId, setCustomerId] = useState<string>(() => load(CUSTOMER_KEY, 'u_1'));
  const [cart, dispatch] = useReducer(cartReducer, undefined, () => load<CartLine[]>(CART_KEY, []));

  useEffect(() => {
    let cancelled = false;
    // Right after `pnpm start:shop` the services may still be starting, so keep asking for a few seconds.
    retryWhileStarting(shopApi.products)
      .then((list) => !cancelled && setProducts(list))
      .catch((e: Error) => !cancelled && setProductsError(e.message));
    retryWhileStarting(shopApi.customers)
      .then((list) => !cancelled && setCustomers(list))
      .catch(() => !cancelled && setCustomers([]));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => localStorage.setItem(CART_KEY, JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem(CUSTOMER_KEY, JSON.stringify(customerId)), [customerId]);

  const allCustomers = [...customers, UNKNOWN_CUSTOMER];
  return (
    <ShopContext.Provider
      value={{
        products,
        productsError,
        customers: allCustomers,
        customerId,
        customer: allCustomers.find((c) => c.id === customerId),
        setCustomerId,
        cart,
        dispatch,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}

export function useShop(): ShopState {
  const value = useContext(ShopContext);
  if (!value) throw new Error('useShop needs a ShopProvider');
  return value;
}
