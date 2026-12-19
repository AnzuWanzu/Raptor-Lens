export type ProductCategory = 'input' | 'audio' | 'display' | 'desk';

/** A catalog entry, as product-service returns it. */
export interface Product {
  id: string;
  name: string;
  description: string;
  category: ProductCategory;
  /** Whole pesos. */
  price: number;
}
