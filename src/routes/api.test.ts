import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../app';
import { dataStore } from '../models/dataStore';
import { createUser } from '../models/types';

describe('API Integration Tests', () => {
  const app = createApp();
  let authToken: string;
  let userId: string;

  beforeEach(() => {
    // Clear data store before each test
    dataStore.clearAll();

    // Create a test user
    userId = 'user1';
    const user = createUser(userId, 'testuser', 'password123');
    dataStore.addUser(user);
  });

  describe('Authentication Flow', () => {
    it('should login with valid credentials and return token', async () => {
      const response = await request(app)
        .post('/users/login')
        .send({ username: 'testuser', password: 'password123' });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('token');
      expect(response.body.token).toBeTruthy();
      
      authToken = response.body.token;
    });

    it('should reject login with invalid credentials', async () => {
      const response = await request(app)
        .post('/users/login')
        .send({ username: 'testuser', password: 'wrongpassword' });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('error');
    });

    it('should reject requests without authentication token', async () => {
      const response = await request(app)
        .get('/carts');

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('error');
    });

    it('should reject requests with invalid token', async () => {
      const response = await request(app)
        .get('/carts')
        .set('Authorization', 'Bearer invalid_token');

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('Complete User Flow', () => {
    beforeEach(async () => {
      // Login to get auth token
      const loginResponse = await request(app)
        .post('/users/login')
        .send({ username: 'testuser', password: 'password123' });
      
      authToken = loginResponse.body.token;
    });

    it('should complete full shopping flow: create items, add to cart, checkout', async () => {
      // Step 1: Create items
      const item1Response = await request(app)
        .post('/items')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ id: 'item1', name: 'Laptop', price: 999.99, quantity: 10 });

      expect(item1Response.status).toBe(201);
      expect(item1Response.body).toMatchObject({
        id: 'item1',
        name: 'Laptop',
        price: 999.99,
        quantity: 10
      });

      const item2Response = await request(app)
        .post('/items')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ id: 'item2', name: 'Mouse', price: 29.99, quantity: 50 });

      expect(item2Response.status).toBe(201);

      // Step 2: List items
      const itemsResponse = await request(app)
        .get('/items')
        .set('Authorization', `Bearer ${authToken}`);

      expect(itemsResponse.status).toBe(200);
      expect(itemsResponse.body).toHaveLength(2);

      // Step 3: Create a cart
      const cartResponse = await request(app)
        .post('/carts')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ id: 'cart1' });

      expect(cartResponse.status).toBe(201);
      expect(cartResponse.body).toMatchObject({
        id: 'cart1',
        userId: userId,
        items: []
      });

      // Step 4: Add items to cart
      const addItem1Response = await request(app)
        .post('/carts/cart1/items')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ itemId: 'item1', name: 'Laptop', price: 999.99, quantity: 1 });

      expect(addItem1Response.status).toBe(200);
      expect(addItem1Response.body.items).toHaveLength(1);

      const addItem2Response = await request(app)
        .post('/carts/cart1/items')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ itemId: 'item2', name: 'Mouse', price: 29.99, quantity: 2 });

      expect(addItem2Response.status).toBe(200);
      expect(addItem2Response.body.items).toHaveLength(2);

      // Step 5: View cart
      const viewCartResponse = await request(app)
        .get('/carts/cart1')
        .set('Authorization', `Bearer ${authToken}`);

      expect(viewCartResponse.status).toBe(200);
      expect(viewCartResponse.body.items).toHaveLength(2);

      // Step 6: Update item quantity
      const updateResponse = await request(app)
        .put('/carts/cart1/items/item2')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ quantity: 3 });

      expect(updateResponse.status).toBe(200);
      const mouseItem = updateResponse.body.items.find((i: any) => i.itemId === 'item2');
      expect(mouseItem.quantity).toBe(3);

      // Step 7: Checkout
      const checkoutResponse = await request(app)
        .post('/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ orderId: 'order1', cartId: 'cart1' });

      expect(checkoutResponse.status).toBe(201);
      expect(checkoutResponse.body).toMatchObject({
        id: 'order1',
        userId: userId
      });
      expect(checkoutResponse.body.items).toHaveLength(2);
      expect(checkoutResponse.body.total).toBe(999.99 + 29.99 * 3);

      // Step 8: Verify cart is empty after checkout
      const emptyCartResponse = await request(app)
        .get('/carts/cart1')
        .set('Authorization', `Bearer ${authToken}`);

      expect(emptyCartResponse.status).toBe(200);
      expect(emptyCartResponse.body.items).toHaveLength(0);

      // Step 9: List orders
      const ordersResponse = await request(app)
        .get('/orders')
        .set('Authorization', `Bearer ${authToken}`);

      expect(ordersResponse.status).toBe(200);
      expect(ordersResponse.body).toHaveLength(1);
      expect(ordersResponse.body[0].id).toBe('order1');
    });

    it('should handle cart item removal', async () => {
      // Create cart and add items
      await request(app)
        .post('/carts')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ id: 'cart2' });

      await request(app)
        .post('/carts/cart2/items')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ itemId: 'item1', name: 'Product', price: 50, quantity: 1 });

      await request(app)
        .post('/carts/cart2/items')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ itemId: 'item2', name: 'Product2', price: 30, quantity: 1 });

      // Remove one item
      const removeResponse = await request(app)
        .delete('/carts/cart2/items/item1')
        .set('Authorization', `Bearer ${authToken}`);

      expect(removeResponse.status).toBe(200);
      expect(removeResponse.body.items).toHaveLength(1);
      expect(removeResponse.body.items[0].itemId).toBe('item2');
    });

    it('should handle item deletion', async () => {
      // Create item
      await request(app)
        .post('/items')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ id: 'item3', name: 'Keyboard', price: 79.99, quantity: 20 });

      // Delete item
      const deleteResponse = await request(app)
        .delete('/items/item3')
        .set('Authorization', `Bearer ${authToken}`);

      expect(deleteResponse.status).toBe(204);

      // Verify item is deleted
      const getResponse = await request(app)
        .get('/items/item3')
        .set('Authorization', `Bearer ${authToken}`);

      expect(getResponse.status).toBe(404);
    });

    it('should handle cart deletion', async () => {
      // Create cart
      await request(app)
        .post('/carts')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ id: 'cart3' });

      // Delete cart
      const deleteResponse = await request(app)
        .delete('/carts/cart3')
        .set('Authorization', `Bearer ${authToken}`);

      expect(deleteResponse.status).toBe(204);

      // Verify cart is deleted
      const getResponse = await request(app)
        .get('/carts/cart3')
        .set('Authorization', `Bearer ${authToken}`);

      expect(getResponse.status).toBe(404);
    });
  });

  describe('Error Handling', () => {
    beforeEach(async () => {
      const loginResponse = await request(app)
        .post('/users/login')
        .send({ username: 'testuser', password: 'password123' });
      
      authToken = loginResponse.body.token;
    });

    it('should return 400 for missing required fields', async () => {
      const response = await request(app)
        .post('/items')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Incomplete Item' });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    it('should return 404 for non-existent resources', async () => {
      const response = await request(app)
        .get('/carts/nonexistent')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error');
    });

    it('should return 400 when checking out empty cart', async () => {
      await request(app)
        .post('/carts')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ id: 'emptycart' });

      const response = await request(app)
        .post('/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ orderId: 'order1', cartId: 'emptycart' });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('Authorization', () => {
    let user2Token: string;

    beforeEach(async () => {
      // Create two users
      const user2 = createUser('user2', 'testuser2', 'password456');
      dataStore.addUser(user2);

      // Login both users
      const login1 = await request(app)
        .post('/users/login')
        .send({ username: 'testuser', password: 'password123' });
      authToken = login1.body.token;

      const login2 = await request(app)
        .post('/users/login')
        .send({ username: 'testuser2', password: 'password456' });
      user2Token = login2.body.token;
    });

    it('should prevent users from accessing other users carts', async () => {
      // User 1 creates a cart
      await request(app)
        .post('/carts')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ id: 'user1cart' });

      // User 2 tries to access user 1's cart
      const response = await request(app)
        .get('/carts/user1cart')
        .set('Authorization', `Bearer ${user2Token}`);

      expect(response.status).toBe(403);
      expect(response.body).toHaveProperty('error');
    });

    it('should prevent users from accessing other users orders', async () => {
      // User 1 creates cart and order
      await request(app)
        .post('/carts')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ id: 'cart1' });

      await request(app)
        .post('/carts/cart1/items')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ itemId: 'item1', name: 'Product', price: 50, quantity: 1 });

      await request(app)
        .post('/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ orderId: 'order1', cartId: 'cart1' });

      // User 2 tries to access user 1's order
      const response = await request(app)
        .get('/orders/order1')
        .set('Authorization', `Bearer ${user2Token}`);

      expect(response.status).toBe(403);
      expect(response.body).toHaveProperty('error');
    });
  });
});
