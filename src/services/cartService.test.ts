import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import { cartService } from './cartService';
import { dataStore } from '../models/dataStore';

describe('CartService', () => {
  beforeEach(() => {
    // Clear data store before each test
    dataStore.clearAll();
  });

  /**
   * Feature: shopping-cart, Property 1: Adding items to cart preserves item details
   * Validates: Requirements 1.1
   */
  it('property: adding items to cart preserves item details', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }), // cartId
        fc.string({ minLength: 1 }), // userId
        fc.string({ minLength: 1 }), // itemId
        fc.string({ minLength: 1 }), // name
        fc.float({ min: Math.fround(0.01), max: Math.fround(10000), noNaN: true }), // price
        fc.integer({ min: 1, max: 100 }), // quantity
        (cartId: string, userId: string, itemId: string, name: string, price: number, quantity: number) => {
          // Setup: Create a cart
          cartService.createCart(cartId, userId);

          // Action: Add item to cart
          const updatedCart = cartService.addItemToCart(cartId, itemId, name, price, quantity);

          // Assert: Cart should exist
          expect(updatedCart).not.toBeNull();

          // Assert: Cart should contain the item with correct details
          const cartItem = updatedCart!.items.find(item => item.itemId === itemId);
          expect(cartItem).toBeDefined();
          expect(cartItem!.itemId).toBe(itemId);
          expect(cartItem!.name).toBe(name);
          expect(cartItem!.price).toBe(price);
          expect(cartItem!.quantity).toBe(quantity);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: shopping-cart, Property 2: Cart display includes all items
   * Validates: Requirements 1.2
   */
  it('property: cart display includes all items with complete details', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }), // cartId
        fc.string({ minLength: 1 }), // userId
        fc.array(
          fc.record({
            itemId: fc.string({ minLength: 1 }),
            name: fc.string({ minLength: 1 }),
            price: fc.float({ min: Math.fround(0.01), max: Math.fround(10000), noNaN: true }),
            quantity: fc.integer({ min: 1, max: 100 }),
          }),
          { minLength: 1, maxLength: 10 }
        ),
        (cartId: string, userId: string, items: Array<{ itemId: string; name: string; price: number; quantity: number }>) => {
          // Ensure unique item IDs
          const uniqueItems = Array.from(
            new Map(items.map(item => [item.itemId, item])).values()
          );

          // Setup: Create a cart
          cartService.createCart(cartId, userId);

          // Action: Add multiple items to cart
          uniqueItems.forEach(item => {
            cartService.addItemToCart(cartId, item.itemId, item.name, item.price, item.quantity);
          });

          // Action: View the cart
          const cart = cartService.viewCart(cartId);

          // Assert: Cart should exist
          expect(cart).not.toBeNull();

          // Assert: Cart should contain all items
          expect(cart!.items.length).toBe(uniqueItems.length);

          // Assert: Each item should have complete details
          uniqueItems.forEach(expectedItem => {
            const cartItem = cart!.items.find(item => item.itemId === expectedItem.itemId);
            expect(cartItem).toBeDefined();
            expect(cartItem!.name).toBe(expectedItem.name);
            expect(cartItem!.price).toBe(expectedItem.price);
            expect(cartItem!.quantity).toBe(expectedItem.quantity);
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: shopping-cart, Property 3: Removing items from cart
   * Validates: Requirements 1.3
   */
  it('property: removing items from cart removes the item completely', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }), // cartId
        fc.string({ minLength: 1 }), // userId
        fc.string({ minLength: 1 }), // itemId
        fc.string({ minLength: 1 }), // name
        fc.float({ min: Math.fround(0.01), max: Math.fround(10000), noNaN: true }), // price
        fc.integer({ min: 1, max: 100 }), // quantity
        (cartId: string, userId: string, itemId: string, name: string, price: number, quantity: number) => {
          // Setup: Create a cart and add an item
          cartService.createCart(cartId, userId);
          cartService.addItemToCart(cartId, itemId, name, price, quantity);

          // Verify item is in cart
          const cartBefore = cartService.viewCart(cartId);
          expect(cartBefore).not.toBeNull();
          expect(cartBefore!.items.some(item => item.itemId === itemId)).toBe(true);

          // Action: Remove the item
          const updatedCart = cartService.removeItemFromCart(cartId, itemId);

          // Assert: Cart should exist
          expect(updatedCart).not.toBeNull();

          // Assert: Item should no longer be in cart
          expect(updatedCart!.items.some(item => item.itemId === itemId)).toBe(false);

          // Verify by viewing cart again
          const cartAfter = cartService.viewCart(cartId);
          expect(cartAfter).not.toBeNull();
          expect(cartAfter!.items.some(item => item.itemId === itemId)).toBe(false);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: shopping-cart, Property 4: Quantity updates recalculate totals
   * Validates: Requirements 1.4
   */
  it('property: quantity updates recalculate totals correctly', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }), // cartId
        fc.string({ minLength: 1 }), // userId
        fc.array(
          fc.record({
            itemId: fc.string({ minLength: 1 }),
            name: fc.string({ minLength: 1 }),
            price: fc.float({ min: Math.fround(0.01), max: Math.fround(10000), noNaN: true }),
            initialQuantity: fc.integer({ min: 1, max: 100 }),
            newQuantity: fc.integer({ min: 1, max: 100 }),
          }),
          { minLength: 1, maxLength: 10 }
        ),
        (cartId: string, userId: string, items: Array<{ itemId: string; name: string; price: number; initialQuantity: number; newQuantity: number }>) => {
          // Ensure unique item IDs
          const uniqueItems = Array.from(
            new Map(items.map(item => [item.itemId, item])).values()
          );

          // Setup: Create a cart and add items
          cartService.createCart(cartId, userId);
          uniqueItems.forEach(item => {
            cartService.addItemToCart(cartId, item.itemId, item.name, item.price, item.initialQuantity);
          });

          // Pick a random item to update
          const itemToUpdate = uniqueItems[0];

          // Action: Update the quantity
          const updatedCart = cartService.updateItemQuantity(cartId, itemToUpdate.itemId, itemToUpdate.newQuantity);

          // Assert: Cart should exist
          expect(updatedCart).not.toBeNull();

          // Assert: Item quantity should be updated
          const updatedItem = updatedCart!.items.find(item => item.itemId === itemToUpdate.itemId);
          expect(updatedItem).toBeDefined();
          expect(updatedItem!.quantity).toBe(itemToUpdate.newQuantity);

          // Assert: Total should be correctly calculated
          const expectedTotal = updatedCart!.items.reduce((total, item) => {
            return total + (item.price * item.quantity);
          }, 0);
          const actualTotal = cartService.calculateTotal(updatedCart!);
          expect(actualTotal).toBeCloseTo(expectedTotal, 2);
        }
      ),
      { numRuns: 100 }
    );
  });
});
