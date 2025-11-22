import { Router, Request, Response } from 'express';
import { orderService } from '../services/orderService';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Apply authentication middleware to all order routes
router.use(authMiddleware);

/**
 * POST /orders
 * Create an order from a cart (checkout)
 */
router.post('/', (req: Request, res: Response): void => {
  const userId = (req as any).userId;
  const { orderId, cartId } = req.body;

  if (!orderId || !cartId) {
    res.status(400).json({ error: 'orderId and cartId required' });
    return;
  }

  const order = orderService.checkout(orderId, cartId);

  if (!order) {
    res.status(400).json({ error: 'Cart not found or empty' });
    return;
  }

  // Verify order belongs to user
  if (order.userId !== userId) {
    res.status(403).json({ error: 'Access denied' });
    return;
  }

  res.status(201).json(order);
});

/**
 * GET /orders
 * List all orders for the authenticated user
 */
router.get('/', (req: Request, res: Response): void => {
  const userId = (req as any).userId;
  const orders = orderService.listOrdersByUser(userId);
  res.status(200).json(orders);
});

/**
 * GET /orders/:id
 * Get a specific order
 */
router.get('/:id', (req: Request, res: Response): void => {
  const userId = (req as any).userId;
  const { id } = req.params;

  const order = orderService.getOrder(id);

  if (!order) {
    res.status(404).json({ error: 'Order not found' });
    return;
  }

  // Verify order belongs to user
  if (order.userId !== userId) {
    res.status(403).json({ error: 'Access denied' });
    return;
  }

  res.status(200).json(order);
});

export default router;
