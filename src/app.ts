import express, { Express, Request, Response } from 'express';
import usersRouter from './routes/users';
import cartsRouter from './routes/carts';
import itemsRouter from './routes/items';
import ordersRouter from './routes/orders';
import { dataStore } from './models/dataStore';
import { createUser } from './models/types';
import path from 'path';

/**
 * Creates and configures the Express application
 */
export function createApp(): Express {
  const app = express();

  // Seed some test users
  dataStore.addUser(createUser('user1', 'john', 'secret123'));
  dataStore.addUser(createUser('user2', 'jane', 'password456'));

  // Middleware
  app.use(express.json());
  
  // CORS middleware for frontend
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    if (req.method === 'OPTIONS') {
      res.sendStatus(200);
    } else {
      next();
    }
  });

  // Serve static files from public directory
  app.use(express.static(path.join(__dirname, '../public')));

  // Routes
  app.use('/users', usersRouter);
  app.use('/carts', cartsRouter);
  app.use('/items', itemsRouter);
  app.use('/orders', ordersRouter);

  // Health check endpoint
  app.get('/health', (req: Request, res: Response) => {
    res.status(200).json({ status: 'ok' });
  });

  // 404 handler
  app.use((req: Request, res: Response) => {
    res.status(404).json({ error: 'Not found' });
  });

  return app;
}
