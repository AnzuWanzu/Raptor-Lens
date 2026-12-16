import type { Order } from '@deskworks/contracts';

/**
 * Where orders are kept. Routes and services only see this interface, so the
 * in-memory version below can be swapped for a database without touching them.
 */
export interface OrderRepository {
  save(order: Order): Promise<void>;
  /** Newest first. */
  findByUserId(userId: string): Promise<Order[]>;
  findById(orderId: string): Promise<Order | undefined>;
}

/** Lost on restart. A database is a later step. */
export class InMemoryOrderRepository implements OrderRepository {
  private readonly orders: Order[] = [];

  async save(order: Order): Promise<void> {
    this.orders.push(order);
  }

  async findByUserId(userId: string): Promise<Order[]> {
    return this.orders.filter((order) => order.userId === userId).reverse();
  }

  async findById(orderId: string): Promise<Order | undefined> {
    return this.orders.find((order) => order.orderId === orderId);
  }
}
