import { dataStore } from '../models/dataStore';
import { Cart, CartItem, createCart, createCartItem } from '../models/types';

export class CartService {
  /**
   * Adds an item to a cart
   * @param cartId - Cart ID
   * @param itemId - Item ID to add
   * @param name - Item name
   * @param price - Item price
   * @param quantity - Quantity to add
   * @returns The updated cart
   */
  addItemToCart(cartId: string, itemId: string, name: string, price: number, quantity: number): Cart | null {
    const cart = dataStore.getCart(cartId);
    if (!cart) {
      return null;
    }

    // Check if item already exists in cart
    const existingItemIndex = cart.items.findIndex(item => item.itemId === itemId);
    
    if (existingItemIndex >= 0) {
      // Update quantity if item exists
      cart.items[existingItemIndex].quantity += quantity;
    } else {
      // Add new item to cart
      const cartItem = createCartItem(itemId, name, price, quantity);
      cart.items.push(cartItem);
    }

    dataStore.addCart(cart);
    return cart;
  }

  /**
   * Removes an item from a cart
   * @param cartId - Cart ID
   * @param itemId - Item ID to remove
   * @returns The updated cart or null if cart not found
   */
  removeItemFromCart(cartId: string, itemId: string): Cart | null {
    const cart = dataStore.getCart(cartId);
    if (!cart) {
      return null;
    }

    cart.items = cart.items.filter(item => item.itemId !== itemId);
    dataStore.addCart(cart);
    return cart;
  }

  /**
   * Updates the quantity of an item in a cart
   * @param cartId - Cart ID
   * @param itemId - Item ID to update
   * @param newQuantity - New quantity
   * @returns The updated cart or null if cart or item not found
   */
  updateItemQuantity(cartId: string, itemId: string, newQuantity: number): Cart | null {
    const cart = dataStore.getCart(cartId);
    if (!cart) {
      return null;
    }

    const item = cart.items.find(item => item.itemId === itemId);
    if (!item) {
      return null;
    }

    item.quantity = newQuantity;
    dataStore.addCart(cart);
    return cart;
  }

  /**
   * Views a cart with all its items
   * @param cartId - Cart ID
   * @returns The cart or null if not found
   */
  viewCart(cartId: string): Cart | null {
    return dataStore.getCart(cartId) || null;
  }

  /**
   * Calculates the total price of all items in a cart
   * @param cart - Cart object
   * @returns Total price
   */
  calculateTotal(cart: Cart): number {
    return cart.items.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  /**
   * Creates a new cart for a user
   * @param cartId - Cart ID
   * @param userId - User ID
   * @returns The created cart
   */
  createCart(cartId: string, userId: string): Cart {
    const cart = createCart(cartId, userId);
    dataStore.addCart(cart);
    return cart;
  }
}

export const cartService = new CartService();
