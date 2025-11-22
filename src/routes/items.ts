import { Router, Request, Response } from 'express';
import { itemService } from '../services/itemService';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// Apply authentication middleware to all item routes
router.use(authMiddleware);

/**
 * POST /items
 * Create a new item
 */
router.post('/', (req: Request, res: Response): void => {
  const { id, name, price, quantity } = req.body;

  if (!id || !name || price === undefined || quantity === undefined) {
    res.status(400).json({ error: 'id, name, price, and quantity required' });
    return;
  }

  const item = itemService.createItem(id, name, price, quantity);
  res.status(201).json(item);
});

/**
 * GET /items
 * List all items
 */
router.get('/', (req: Request, res: Response): void => {
  const items = itemService.listItems();
  res.status(200).json(items);
});

/**
 * GET /items/:id
 * Get a specific item
 */
router.get('/:id', (req: Request, res: Response): void => {
  const { id } = req.params;
  const item = itemService.getItem(id);

  if (!item) {
    res.status(404).json({ error: 'Item not found' });
    return;
  }

  res.status(200).json(item);
});

/**
 * DELETE /items/:id
 * Delete an item
 */
router.delete('/:id', (req: Request, res: Response): void => {
  const { id } = req.params;
  const deleted = itemService.deleteItem(id);

  if (!deleted) {
    res.status(404).json({ error: 'Item not found' });
    return;
  }

  res.status(204).send();
});

export default router;
