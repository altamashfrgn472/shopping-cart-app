# 🛒 Shopping Cart Application

A fullstack shopping cart application with REST API backend and interactive frontend.

## Features

✅ User Authentication  
✅ Product Catalog  
✅ Shopping Cart Management  
✅ Order Checkout  
✅ Order History  
✅ Real-time Cart Updates  
✅ Toast Notifications  
✅ Responsive Design  

## Tech Stack

**Backend:**
- Node.js + Express
- TypeScript
- In-memory data storage
- JWT-style token authentication

**Frontend:**
- Vanilla JavaScript
- HTML5 + CSS3
- Responsive design
- No framework dependencies

**Testing:**
- Vitest for unit tests
- Fast-check for property-based testing
- Supertest for API integration tests
- 24 tests with 100% pass rate

## Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm

### Installation

```bash
# Install dependencies
npm install

# Build the project
npm run build

# Start the server
npm start
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **API**: http://localhost:3000/api

### Test Users

- **Username**: john | **Password**: secret123
- **Username**: jane | **Password**: password456

## Usage

1. **Login** with test credentials
2. **Browse items** in the product catalog
3. **Add items** to your cart
4. **View cart** to see all items and total
5. **Update quantities** or remove items
6. **Checkout** to place an order
7. **View order history** to see past orders

## API Endpoints

### Authentication

- `POST /users/login` - Login and get auth token
- `GET /users` - List all users

### Items
- `POST /items` - Create new item
- `GET /items` - List all items
- `GET /items/:id` - Get specific item
- `DELETE /items/:id` - Delete item

### Carts
- `POST /carts` - Create new cart
- `GET /carts` - List user's carts
- `GET /carts/:id` - View cart
- `DELETE /carts/:id` - Delete cart
- `POST /carts/:id/items` - Add item to cart
- `DELETE /carts/:id/items/:itemId` - Remove item from cart
- `PUT /carts/:id/items/:itemId` - Update item quantity

### Orders
- `POST /orders` - Checkout (create order from cart)
- `GET /orders` - List user's orders
- `GET /orders/:id` - Get specific order

## Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

### Test Coverage
- ✅ 11 Property-based tests (1,100+ iterations)
- ✅ 13 Integration tests
- ✅ All correctness properties validated

## Project Structure

```
├── src/
│   ├── models/          # Data models and types
│   ├── services/        # Business logic
│   ├── routes/          # API endpoints
│   ├── middleware/      # Authentication middleware
│   ├── app.ts          # Express app configuration
│   └── index.ts        # Server entry point
├── public/
│   ├── index.html      # Frontend UI
│   ├── styles.css      # Styling
│   └── app.js          # Frontend logic
├── .kiro/specs/        # Specification documents
│   └── shopping-cart/
│       ├── requirements.md
│       ├── design.md
│       └── tasks.md
└── dist/               # Compiled JavaScript

```

## Development

### Build
```bash
npm run build
```

### Start Development Server
```bash
npm run dev
```

## Assignment Requirements Met

✅ Checkout button at the top of the screen  
✅ Cart displays all added items  
✅ Order History button shows all placed orders  
✅ Toast notifications for user feedback  
✅ Successful checkout flow  
✅ Complete fullstack implementation  

## Screenshots

### Login Page
Clean and simple authentication interface

### Product Catalog
Grid layout with all available items

### Shopping Cart
Modal view with quantity controls and total

### Order History
List of all completed orders with details

## License

MIT

## Author

Created for fullstack developer assessment

---

**Note**: This application uses in-memory storage. All data will be lost when the server restarts.
