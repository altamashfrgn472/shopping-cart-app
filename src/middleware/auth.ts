import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/authService';

/**
 * Authentication middleware
 * Validates the Authorization header token and attaches userId to request
 */
export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  
  if (!authHeader) {
    res.status(401).json({ error: 'Authorization header required' });
    return;
  }

  // Extract token from "Bearer <token>" format
  const token = authHeader.startsWith('Bearer ') 
    ? authHeader.substring(7) 
    : authHeader;

  const userId = authService.validateToken(token);
  
  if (!userId) {
    res.status(401).json({ error: 'Invalid or expired token' });
    return;
  }

  // Attach userId to request for use in route handlers
  (req as any).userId = userId;
  next();
}
