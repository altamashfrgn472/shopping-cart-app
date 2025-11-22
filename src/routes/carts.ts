import { Router, Request, Response } from 'express';
import { cartService } from '../services/cartService';
import { dataStore } from '../models/dataStore';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Apply authentication middleware to all cart routes
router.use(authMiddleware);

/**
 * POST /carts
 * Create a new cart for the authenticated user
 */
router.post('/', (req: Request, res: Response): void => {
  const userId = (req as any).userId;
  const { id } = req.body;

  if (!id) {
    res.status(400).json({ error: 'Cart ID required' });
    return;
  }

  const cart = cartService.createCart(id, userId);
  res.status(201).json(cart);
});

/**
 * GET /carts
 * List all carts for the authenticated user
 */
router.get('/', (req: Request, res: Response): void => {
  const userId = (req as any).userId;
  const carts = dataStore.getCartsByUserId(userId);
  res.status(200).json(carts);
});

/**
 * GET /carts/:id
 * Get a specific cart
 */
router.get('/:id', (req: Request, res: Response): void => {
  const userId = (req as any).userId;
  const { id } = req.params;

  const cart = cartService.viewCart(id);

  if (!cart) {
    res.status(404).json({ error: 'Cart not found' });
    return;
  }

  // Verify cart belongs to user
  if (cart.userId !== userId) {
    res.status(403).json({ error: 'Access denied' });
    return;
  }

  res.status(200).json(cart);
});

/**
 * POST /carts/:id/items
 * Add an item to a cart
 */
router.post('/:id/items', (req: Request, res: Response): void => {
  const userId = (req as any).userId;
  const { id } = req.params;
  const { itemId, name, price, quantity } = req.body;

  if (!itemId || !name || price === undefined || !quantity) {
    res.status(400).json({ error: 'itemId, name, price, and quantity required' });
    return;
  }

  const cart = cartService.viewCart(id);
  if (!cart) {
    res.status(404).json({ error: 'Cart not found' });
    return;
  }

  // Verify cart belongs to user
  if (cart.userId !== userId) {
    res.status(403).json({ error: 'Access denied' });
    return;
  }

  const updatedCart = cartService.addItemToCart(id, itemId, name, price, quantity);
  res.status(200).json(updatedCart);
});

/**
 * DELETE /carts/:id/items/:itemId
 * Remove an item from a cart
 */
router.delete('/:id/items/:itemId', (req: Request, res: Response): void => {
  const userId = (req as any).userId;
  const { id, itemId } = req.params;

  const cart = cartService.viewCart(id);
  if (!cart) {
    res.status(404).json({ error: 'Cart not found' });
    return;
  }

  // Verify cart belongs to user
  if (cart.userId !== userId) {
    res.status(403).json({ error: 'Access denied' });
    return;
  }

  const updatedCart = cartService.removeItemFromCart(id, itemId);
  res.status(200).json(updatedCart);
});

/**
 * PUT /carts/:id/items/:itemId
 * Update item quantity in a cart
 */
router.put('/:id/items/:itemId', (req: Request, res: Response): void => {
  const userId = (req as any).userId;
  const { id, itemId } = req.params;
  const { quantity } = req.body;

  if (quantity === undefined) {
    res.status(400).json({ error: 'Quantity required' });
    return;
  }

  const cart = cartService.viewCart(id);
  if (!cart) {
    res.status(404).json({ error: 'Cart not found' });
    return;
  }

  // Verify cart belongs to user
  if (cart.userId !== userId) {
    res.status(403).json({ error: 'Access denied' });
    return;
  }

  const updatedCart = cartService.updateItemQuantity(id, itemId, quantity);
  
  if (!updatedCart) {
    res.status(404).json({ error: 'Item not found in cart' });
    return;
  }

  res.status(200).json(updatedCart);
});

/**
 * DELETE /carts/:id
 * Delete a cart
 */
router.delete('/:id', (req: Request, res: Response): void => {
  const userId = (req as any).userId;
  const { id } = req.params;

  const cart = cartService.viewCart(id);
  if (!cart) {
    res.status(404).json({ error: 'Cart not found' });
    return;
  }

  // Verify cart belongs to user
  if (cart.userId !== userId) {
    res.status(403).json({ error: 'Access denied' });
    return;
  }

  dataStore.deleteCart(id);
  res.status(204).send();
});

export default router;
