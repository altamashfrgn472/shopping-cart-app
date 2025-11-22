import { dataStore } from '../models/dataStore';
import { Item, createItem } from '../models/types';

export class ItemService {
  /**
   * Creates a new item in the system
   * @param id - Item ID
   * @param name - Item name
   * @param price - Item price
   * @param quantity - Item quantity
   * @returns The created item
   */
  createItem(id: string, name: string, price: number, quantity: number): Item {
    const item = createItem(id, name, price, quantity);
    dataStore.addItem(item);
    return item;
  }

  /**
   * Lists all items in the system
   * @returns Array of all items
   */
  listItems(): Item[] {
    return dataStore.getAllItems();
  }

  /**
   * Deletes an item from the system
   * @param id - Item ID to delete
   * @returns true if item was deleted, false if not found
   */
  deleteItem(id: string): boolean {
    return dataStore.deleteItem(id);
  }

  /**
   * Gets a specific item by ID
   * @param id - Item ID
   * @returns The item or undefined if not found
   */
  getItem(id: string): Item | undefined {
    return dataStore.getItem(id);
  }
}

export const itemService = new ItemService();
