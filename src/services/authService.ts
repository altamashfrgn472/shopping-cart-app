import { dataStore } from '../models/dataStore';
import { User } from '../models/types';

export class AuthService {
  /**
   * Authenticates a user with username and password
   * Returns an authentication token if credentials are valid
   */
  login(username: string, password: string): string | null {
    const user = dataStore.getUserByUsername(username);
    
    if (!user || user.password !== password) {
      return null;
    }
    
    // Generate a simple token (in production, use JWT or similar)
    const token = this.generateToken(user);
    return token;
  }

  /**
   * Validates an authentication token
   * Returns the user ID if token is valid, null otherwise
   */
  validateToken(token: string): string | null {
    if (!token || token.length === 0) {
      return null;
    }

    // Token format: "token|<base64_userId>|<timestamp>"
    // Using base64 encoding to handle any characters in userId
    const parts = token.split('|');
    if (parts.length !== 3 || parts[0] !== 'token') {
      return null;
    }

    try {
      const userId = Buffer.from(parts[1], 'base64').toString('utf-8');
      const user = dataStore.getUser(userId);
      
      if (!user) {
        return null;
      }

      return userId;
    } catch {
      return null;
    }
  }

  /**
   * Generates a token for a user
   */
  private generateToken(user: User): string {
    const timestamp = Date.now();
    const encodedUserId = Buffer.from(user.id).toString('base64');
    return `token|${encodedUserId}|${timestamp}`;
  }
}

export const authService = new AuthService();
