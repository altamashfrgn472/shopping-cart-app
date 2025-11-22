import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import { authService } from './authService';
import { dataStore } from '../models/dataStore';
import { createUser } from '../models/types';

describe('AuthService', () => {
  beforeEach(() => {
    // Clear data store before each test
    dataStore.clearAll();
  });

  /**
   * Feature: shopping-cart, Property 10: Valid login returns token
   * Validates: Requirements 4.1
   */
  it('property: valid login returns non-empty token', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }).filter(s => s.trim().length > 0), // userId
        fc.string({ minLength: 1 }).filter(s => s.trim().length > 0), // username
        fc.string({ minLength: 1 }).filter(s => s.trim().length > 0), // password
        (userId: string, username: string, password: string) => {
          // Clear store for this iteration
          dataStore.clearUsers();
          
          // Setup: Create and add user to data store
          const user = createUser(userId, username, password);
          dataStore.addUser(user);

          // Action: Login with valid credentials
          const token = authService.login(username, password);

          // Assert: Token should be non-empty string
          expect(token).not.toBeNull();
          expect(typeof token).toBe('string');
          expect(token!.length).toBeGreaterThan(0);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: shopping-cart, Property 11: Token validation
   * Validates: Requirements 4.2, 4.3
   */
  it('property: valid token grants access, invalid token is rejected', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }).filter(s => s.trim().length > 0), // userId
        fc.string({ minLength: 1 }).filter(s => s.trim().length > 0), // username
        fc.string({ minLength: 1 }).filter(s => s.trim().length > 0), // password
        (userId: string, username: string, password: string) => {
          // Clear store for this iteration
          dataStore.clearUsers();
          
          // Setup: Create and add user to data store
          const user = createUser(userId, username, password);
          dataStore.addUser(user);

          // Action: Login to get valid token
          const validToken = authService.login(username, password);
          expect(validToken).not.toBeNull();

          // Assert: Valid token should grant access (return userId)
          const validatedUserId = authService.validateToken(validToken!);
          expect(validatedUserId).toBe(userId);

          // Assert: Invalid tokens should be rejected (return null)
          const invalidToken1 = 'invalid_token';
          const invalidToken2 = '';
          const invalidToken3 = 'token_nonexistent_123';
          
          expect(authService.validateToken(invalidToken1)).toBeNull();
          expect(authService.validateToken(invalidToken2)).toBeNull();
          expect(authService.validateToken(invalidToken3)).toBeNull();
        }
      ),
      { numRuns: 100 }
    );
  });
});
