// Data model types and factory functions for the shopping cart system

export interface User {
  id: string;
  username: string;
  password: string;
}

export interface CartItem {
  itemId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Cart {
  id: string;
  userId: string;
  items: CartItem[];
  createdAt: Date;
}

export interface Item {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
  createdAt: Date;
}

/**
 * Creates a User object
 * @param {string} id - User ID
 * @param {string} username - Username
 * @param {string} password - Password
 * @returns {User} User object
 */
export function createUser(id: string, username: string, password: string): User {
  return { id, username, password };
}

/**
 * Creates a CartItem object
 * @param {string} itemId - Item ID
 * @param {string} name - Item name
 * @param {number} price - Item price
 * @param {number} quantity - Item quantity
 * @returns {CartItem} CartItem object
 */
export function createCartItem(itemId: string, name: string, price: number, quantity: number): CartItem {
  return { itemId, name, price, quantity };
}

/**
 * Creates a Cart object
 * @param {string} id - Cart ID
 * @param {string} userId - User ID
 * @param {CartItem[]} items - Array of CartItem objects
 * @param {Date} createdAt - Creation timestamp
 * @returns {Cart} Cart object
 */
export function createCart(id: string, userId: string, items: CartItem[] = [], createdAt: Date = new Date()): Cart {
  return { id, userId, items, createdAt };
}

/**
 * Creates an Item object
 * @param {string} id - Item ID
 * @param {string} name - Item name
 * @param {number} price - Item price
 * @param {number} quantity - Item quantity
 * @returns {Item} Item object
 */
export function createItem(id: string, name: string, price: number, quantity: number): Item {
  return { id, name, price, quantity };
}

/**
 * Creates an Order object
 * @param {string} id - Order ID
 * @param {string} userId - User ID
 * @param {CartItem[]} items - Array of CartItem objects
 * @param {number} total - Order total
 * @param {Date} createdAt - Creation timestamp
 * @returns {Order} Order object
 */
export function createOrder(id: string, userId: string, items: CartItem[], total: number, createdAt: Date = new Date()): Order {
  return { id, userId, items, total, createdAt };
}
