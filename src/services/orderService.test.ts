import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import { orderService } from './orderService';
import { cartService } from './cartService';
import { dataStore } from '../models/dataStore';

describe('OrderService', () => {
  beforeEach(() => {
    // Clear data store before each test
    dataStore.clearAll();
  });

  /**
   * Feature: shopping-cart, Property 8: Checkout creates order and clears cart
   * Validates: Requirements 3.1, 3.2
   */
  it('property: checkout creates order and clears cart', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }), // orderId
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
        (orderId: string, cartId: string, userId: string, items: Array<{ itemId: string; name: string; price: number; quantity: number }>) => {
          // Ensure unique item IDs
          const uniqueItems = Array.from(
            new Map(items.map(item => [item.itemId, item])).values()
          );

          // Setup: Create a cart and add items
          cartService.createCart(cartId, userId);
          uniqueItems.forEach(item => {
            cartService.addItemToCart(cartId, item.itemId, item.name, item.price, item.quantity);
          });

          // Get cart state before checkout
          const cartBefore = cartService.viewCart(cartId);
          expect(cartBefore).not.toBeNull();
          const itemsBeforeCheckout = [...cartBefore!.items];
          const expectedTotal = cartService.calculateTotal(cartBefore!);

          // Action: Checkout the cart
          const order = orderService.checkout(orderId, cartId);

          // Assert: Order should be created
          expect(order).not.toBeNull();
          expect(order!.id).toBe(orderId);
          expect(order!.userId).toBe(userId);

          // Assert: Order should contain the same items as the cart
          expect(order!.items.length).toBe(itemsBeforeCheckout.length);
          itemsBeforeCheckout.forEach(expectedItem => {
            const orderItem = order!.items.find(item => item.itemId === expectedItem.itemId);
            expect(orderItem).toBeDefined();
            expect(orderItem!.name).toBe(expectedItem.name);
            expect(orderItem!.price).toBe(expectedItem.price);
            expect(orderItem!.quantity).toBe(expectedItem.quantity);
          });

          // Assert: Order total should be correct
          expect(order!.total).toBeCloseTo(expectedTotal, 2);

          // Assert: Cart should be cleared
          const cartAfter = cartService.viewCart(cartId);
          expect(cartAfter).not.toBeNull();
          expect(cartAfter!.items.length).toBe(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: shopping-cart, Property 9: Order listing returns user orders
   * Validates: Requirements 3.3
   */
  it('property: order listing returns user orders', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }), // userId
        fc.array(
          fc.record({
            orderId: fc.string({ minLength: 1 }),
            cartId: fc.string({ minLength: 1 }),
            items: fc.array(
              fc.record({
                itemId: fc.string({ minLength: 1 }),
                name: fc.string({ minLength: 1 }),
                price: fc.float({ min: Math.fround(0.01), max: Math.fround(10000), noNaN: true }),
                quantity: fc.integer({ min: 1, max: 100 }),
              }),
              { minLength: 1, maxLength: 5 }
            ),
          }),
          { minLength: 1, maxLength: 5 }
        ),
        (userId: string, orderData: Array<{ orderId: string; cartId: string; items: Array<{ itemId: string; name: string; price: number; quantity: number }> }>) => {
          // Clear store for this iteration
          dataStore.clearCarts();
          dataStore.clearOrders();
          
          // Ensure unique order IDs and cart IDs
          const uniqueOrderData = Array.from(
            new Map(orderData.map(data => [data.orderId, data])).values()
          );

          // Setup: Create multiple orders for the user
          const createdOrders = uniqueOrderData.map(data => {
            // Create cart with items
            cartService.createCart(data.cartId, userId);
            const uniqueItems = Array.from(
              new Map(data.items.map(item => [item.itemId, item])).values()
            );
            uniqueItems.forEach(item => {
              cartService.addItemToCart(data.cartId, item.itemId, item.name, item.price, item.quantity);
            });

            // Checkout to create order
            return orderService.checkout(data.orderId, data.cartId);
          });

          // Action: List orders for the user
          const userOrders = orderService.listOrdersByUser(userId);

          // Assert: All created orders should be returned
          expect(userOrders.length).toBe(createdOrders.length);

          // Assert: Each created order should be in the list
          createdOrders.forEach(createdOrder => {
            const foundOrder = userOrders.find(order => order.id === createdOrder!.id);
            expect(foundOrder).toBeDefined();
            expect(foundOrder!.userId).toBe(userId);
            expect(foundOrder!.items.length).toBe(createdOrder!.items.length);
          });
        }
      ),
      { numRuns: 100 }
    );
  });
});
