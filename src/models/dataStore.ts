// In-memory data stores for the shopping cart system

import { User, Cart, Item, Order } from './types';

export class DataStore {
  private users: Map<string, User> = new Map();
  private carts: Map<string, Cart> = new Map();
  private items: Map<string, Item> = new Map();
  private orders: Map<string, Order> = new Map();

  // User operations
  addUser(user: User): void {
    this.users.set(user.id, user);
  }

  getUser(id: string): User | undefined {
    return this.users.get(id);
  }

  getUserByUsername(username: string): User | undefined {
    return Array.from(this.users.values()).find(u => u.username === username);
  }

  getAllUsers(): User[] {
    return Array.from(this.users.values());
  }

  // Cart operations
  addCart(cart: Cart): void {
    this.carts.set(cart.id, cart);
  }

  getCart(id: string): Cart | undefined {
    return this.carts.get(id);
  }

  getCartsByUserId(userId: string): Cart[] {
    return Array.from(this.carts.values()).filter(c => c.userId === userId);
  }

  deleteCart(id: string): boolean {
    return this.carts.delete(id);
  }

  getAllCarts(): Cart[] {
    return Array.from(this.carts.values());
  }

  // Item operations
  addItem(item: Item): void {
    this.items.set(item.id, item);
  }

  getItem(id: string): Item | undefined {
    return this.items.get(id);
  }

  getAllItems(): Item[] {
    return Array.from(this.items.values());
  }

  deleteItem(id: string): boolean {
    return this.items.delete(id);
  }

  // Order operations
  addOrder(order: Order): void {
    this.orders.set(order.id, order);
  }

  getOrder(id: string): Order | undefined {
    return this.orders.get(id);
  }

  getOrdersByUserId(userId: string): Order[] {
    return Array.from(this.orders.values()).filter(o => o.userId === userId);
  }

  getAllOrders(): Order[] {
    return Array.from(this.orders.values());
  }

  // Clear methods for testing
  clearUsers(): void {
    this.users.clear();
  }

  clearCarts(): void {
    this.carts.clear();
  }

  clearItems(): void {
    this.items.clear();
  }

  clearOrders(): void {
    this.orders.clear();
  }

  clearAll(): void {
    this.users.clear();
    this.carts.clear();
    this.items.clear();
    this.orders.clear();
  }
}

// Singleton instance
export const dataStore = new DataStore();
