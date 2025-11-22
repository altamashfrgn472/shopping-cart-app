# Design Document

## Overview

A REST API-based shopping cart system with user authentication, cart management, item catalog, and order processing. The system uses a simple architecture with clear separation between data models, business logic, and API endpoints.

## Architecture

The application follows a layered architecture:
- **API Layer**: REST endpoints for handling HTTP requests
- **Service Layer**: Business logic for cart, item, and order operations
- **Data Layer**: In-memory storage for users, carts, items, and orders
- **Authentication**: Token-based authentication middleware

## Components and Interfaces

### API Endpoints

**User Management**
- `POST /users/login` - Authenticate user and return token
- `GET /users` - List all users

**Cart Management**
- `POST /carts` - Create a new cart
- `GET /carts` - List all carts for authenticated user
- `DELETE /carts/:id` - Delete a cart

**Item Management**
- `POST /items` - Create a new item
- `GET /items` - List all items
- `DELETE /items/:id` - Delete an item

**Order Management**
- `POST /orders` - Create order from cart (checkout)
- `GET /orders` - List all orders for authenticated user

### Services

- **CartService**: Manages cart operations (add, remove, update items)
- **ItemService**: Manages item catalog
- **OrderService**: Handles order creation and retrieval
- **AuthService**: Validates tokens and manages authentication

## Data Models

### User
```typescript
{
  id: string
  username: string
  password: string
}
```

### Cart
```typescript
{
  id: string
  userId: string
  items: CartItem[]
  createdAt: timestamp
}
```

### CartItem
```typescript
{
  itemId: string
  name: string
  price: number
  quantity: number
}
```

### Item
```typescript
{
  id: string
  name: string
  price: number
  quantity: number
}
```

### Order
```typescript
{
  id: string
  userId: string
  items: CartItem[]
  total: number
  createdAt: timestamp
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Property 1: Adding items to cart preserves item details
*For any* cart and any item, when the item is added to the cart, the cart should contain an entry with the correct item ID, name, price, and quantity.
**Validates: Requirements 1.1**

Property 2: Cart display includes all items
*For any* cart with items, viewing the cart should return all items with their complete details (name, quantity, price).
**Validates: Requirements 1.2**

Property 3: Removing items from cart
*For any* cart containing an item, when that item is removed, the cart should no longer contain that item.
**Validates: Requirements 1.3**

Property 4: Quantity updates recalculate totals
*For any* cart item, when the quantity is updated, the cart should reflect the new quantity and the total should equal the sum of all item prices multiplied by their quantities.
**Validates: Requirements 1.4**

Property 5: Item creation stores all fields
*For any* item with name, price, and quantity, when created, retrieving that item should return the same name, price, and quantity.
**Validates: Requirements 2.1**

Property 6: Item listing completeness
*For any* set of created items, listing items should return all created items.
**Validates: Requirements 2.2**

Property 7: Item deletion removes from system
*For any* item, after deletion, the item should not appear in the item list.
**Validates: Requirements 2.3**

Property 8: Checkout creates order and clears cart
*For any* cart with items, when checked out, an order should be created with the same items and the cart should be empty.
**Validates: Requirements 3.1, 3.2**

Property 9: Order listing returns user orders
*For any* user with orders, listing orders should return all orders created by that user.
**Validates: Requirements 3.3**

Property 10: Valid login returns token
*For any* user with valid credentials, logging in should return a non-empty authentication token.
**Validates: Requirements 4.1**

Property 11: Token validation
*For any* protected endpoint, a valid token should grant access while an invalid token should be rejected with an error.
**Validates: Requirements 4.2, 4.3**

## Error Handling

- Invalid authentication tokens return 401 Unauthorized
- Missing required fields return 400 Bad Request
- Resource not found returns 404 Not Found
- Server errors return 500 Internal Server Error

## Testing Strategy

### Unit Testing
- Test individual service methods with specific examples
- Test edge cases like empty carts, zero quantities, missing items
- Test error conditions and validation logic

### Property-Based Testing
- Use a property-based testing library (fast-check for TypeScript/JavaScript)
- Configure each property test to run minimum 100 iterations
- Tag each test with the format: **Feature: shopping-cart, Property {number}: {property_text}**
- Each correctness property will be implemented as a single property-based test
- Property tests will verify universal behaviors across randomly generated inputs
