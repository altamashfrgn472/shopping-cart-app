# Requirements Document

## Introduction

A fullstack shopping cart application that allows users to browse items, add them to their cart, and complete orders. The system provides a REST API for managing users, shopping carts, items, and orders with basic authentication.

## Glossary

- **System**: The shopping cart application
- **User**: A registered customer who can create and manage shopping carts
- **Cart**: A collection of items that a user intends to purchase
- **Item**: A product available for purchase with name, price, and quantity
- **Order**: A finalized cart that has been checked out

## Requirements

### Requirement 1

**User Story:** As a user, I want to create and manage my shopping cart, so that I can collect items before purchasing.

#### Acceptance Criteria

1. WHEN a user adds an item to the cart THEN the System SHALL create a new cart entry with the item details
2. WHEN a user views the cart THEN the System SHALL display all items with their quantities and prices
3. WHEN a user removes an item from the cart THEN the System SHALL delete that item from the cart
4. WHEN a user updates item quantity THEN the System SHALL modify the quantity and recalculate the total

### Requirement 2

**User Story:** As a user, I want to manage items in the system, so that products are available for purchase.

#### Acceptance Criteria

1. WHEN an item is created THEN the System SHALL store the item with name, price, and initial quantity
2. WHEN listing items THEN the System SHALL return all available items
3. WHEN an item is deleted THEN the System SHALL remove it from the system

### Requirement 3

**User Story:** As a user, I want to checkout my cart, so that I can complete my purchase.

#### Acceptance Criteria

1. WHEN a user checks out THEN the System SHALL convert the cart into an order
2. WHEN an order is created THEN the System SHALL clear the user cart
3. WHEN listing orders THEN the System SHALL return all orders for the user

### Requirement 4

**User Story:** As a user, I want to authenticate with the system, so that my cart and orders are secure.

#### Acceptance Criteria

1. WHEN a user logs in with valid credentials THEN the System SHALL return an authentication token
2. WHEN a user accesses protected endpoints THEN the System SHALL validate the authentication token
3. WHEN a token is invalid THEN the System SHALL reject the request with an error
