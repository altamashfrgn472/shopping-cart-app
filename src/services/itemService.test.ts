import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import { itemService } from './itemService';
import { dataStore } from '../models/dataStore';

describe('ItemService', () => {
  beforeEach(() => {
    // Clear data store before each test
    dataStore.clearAll();
  });

  /**
   * Feature: shopping-cart, Property 5: Item creation stores all fields
   * Validates: Requirements 2.1
   */
  it('property: item creation stores all fields correctly', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }), // id
        fc.string({ minLength: 1 }), // name
        fc.float({ min: Math.fround(0.01), max: Math.fround(10000), noNaN: true }), // price
        fc.integer({ min: 0, max: 10000 }), // quantity
        (id: string, name: string, price: number, quantity: number) => {
          // Action: Create item
          const createdItem = itemService.createItem(id, name, price, quantity);

          // Assert: Created item should have all correct fields
          expect(createdItem.id).toBe(id);
          expect(createdItem.name).toBe(name);
          expect(createdItem.price).toBe(price);
          expect(createdItem.quantity).toBe(quantity);

          // Assert: Retrieving the item should return the same values
          const retrievedItem = itemService.getItem(id);
          expect(retrievedItem).toBeDefined();
          expect(retrievedItem!.id).toBe(id);
          expect(retrievedItem!.name).toBe(name);
          expect(retrievedItem!.price).toBe(price);
          expect(retrievedItem!.quantity).toBe(quantity);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: shopping-cart, Property 6: Item listing completeness
   * Validates: Requirements 2.2
   */
  it('property: listing items returns all created items', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            id: fc.string({ minLength: 1 }),
            name: fc.string({ minLength: 1 }),
            price: fc.float({ min: Math.fround(0.01), max: Math.fround(10000), noNaN: true }),
            quantity: fc.integer({ min: 0, max: 10000 }),
          }),
          { minLength: 1, maxLength: 20 }
        ),
        (itemsData: Array<{ id: string; name: string; price: number; quantity: number }>) => {
          // Clear store for this iteration
          dataStore.clearItems();
          
          // Ensure unique IDs
          const uniqueItems = Array.from(
            new Map(itemsData.map((item: { id: string; name: string; price: number; quantity: number }) => [item.id, item])).values()
          );

          // Action: Create multiple items
          uniqueItems.forEach((itemData) => {
            itemService.createItem(
              itemData.id,
              itemData.name,
              itemData.price,
              itemData.quantity
            );
          });

          // Action: List all items
          const listedItems = itemService.listItems();

          // Assert: All created items should be in the list
          expect(listedItems.length).toBe(uniqueItems.length);

          uniqueItems.forEach((itemData) => {
            const foundItem = listedItems.find((item) => item.id === itemData.id);
            expect(foundItem).toBeDefined();
            expect(foundItem!.name).toBe(itemData.name);
            expect(foundItem!.price).toBe(itemData.price);
            expect(foundItem!.quantity).toBe(itemData.quantity);
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: shopping-cart, Property 7: Item deletion removes from system
   * Validates: Requirements 2.3
   */
  it('property: deleted item does not appear in item list', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }), // id
        fc.string({ minLength: 1 }), // name
        fc.float({ min: Math.fround(0.01), max: Math.fround(10000), noNaN: true }), // price
        fc.integer({ min: 0, max: 10000 }), // quantity
        (id: string, name: string, price: number, quantity: number) => {
          // Setup: Create an item
          itemService.createItem(id, name, price, quantity);

          // Verify item exists
          const itemBeforeDelete = itemService.getItem(id);
          expect(itemBeforeDelete).toBeDefined();

          const listBeforeDelete = itemService.listItems();
          expect(listBeforeDelete.some((item) => item.id === id)).toBe(true);

          // Action: Delete the item
          const deleteResult = itemService.deleteItem(id);
          expect(deleteResult).toBe(true);

          // Assert: Item should not be retrievable
          const itemAfterDelete = itemService.getItem(id);
          expect(itemAfterDelete).toBeUndefined();

          // Assert: Item should not appear in list
          const listAfterDelete = itemService.listItems();
          expect(listAfterDelete.some((item) => item.id === id)).toBe(false);
        }
      ),
      { numRuns: 100 }
    );
  });
});
