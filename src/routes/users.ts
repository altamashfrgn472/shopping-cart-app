import { Router, Request, Response } from 'express';
import { authService } from '../services/authService';
import { dataStore } from '../models/dataStore';

const router = Router();

/**
 * POST /users/login
 * Authenticate user and return token
 */
router.post('/login', (req: Request, res: Response): void => {
  const { username, password } = req.body;

  if (!username || !password) {
    res.status(400).json({ error: 'Username and password required' });
    return;
  }

  const token = authService.login(username, password);

  if (!token) {
    res.status(401).json({ error: 'Invalid credentials' });
    return;
  }

  res.status(200).json({ token });
});

/**
 * GET /users
 * List all users (for testing purposes)
 */
router.get('/', (req: Request, res: Response): void => {
  const users = dataStore.getAllUsers();
  // Don't send passwords in response
  const sanitizedUsers = users.map(u => ({ id: u.id, username: u.username }));
  res.status(200).json(sanitizedUsers);
});

export default router;
