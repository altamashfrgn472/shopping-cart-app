import { dataStore } from '../models/dataStore';
import { Order, Cart, createOrder } from '../models/types';
import { cartService } from './cartService';

export class OrderService {
  /**
   * Checks out a cart and creates an order
   * @param orderId - Order ID
   * @param cartId - Cart ID to checkout
   * @returns The created order or null if cart not found or empty
   */
  checkout(orderId: string, cartId: string): Order | null {
    const cart = dataStore.getCart(cartId);
    if (!cart || cart.items.length === 0) {
      return null;
    }

    // Calculate total
    const total = cartService.calculateTotal(cart);

    // Create order with cart items
    const order = createOrder(orderId, cart.userId, [...cart.items], total);
    dataStore.addOrder(order);

    // Clear the cart
    cart.items = [];
    dataStore.addCart(cart);

    return order;
  }

  /**
   * Lists all orders for a specific user
   * @param userId - User ID
   * @returns Array of orders for the user
   */
  listOrdersByUser(userId: string): Order[] {
    return dataStore.getOrdersByUserId(userId);
  }

  /**
   * Gets a specific order by ID
   * @param orderId - Order ID
   * @returns The order or undefined if not found
   */
  getOrder(orderId: string): Order | undefined {
    return dataStore.getOrder(orderId);
  }
}

export const orderService = new OrderService();
