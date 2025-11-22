const API_URL = 'http://localhost:3000';
let authToken = null;
let currentCart = null;
let currentUser = null;

// Login
async function login() {
    console.log('Login button clicked');
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    console.log('Attempting login with:', username);

    try {
        const response = await fetch(`${API_URL}/users/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        if (!response.ok) throw new Error('Invalid credentials');

        const data = await response.json();
        authToken = data.token;
        currentUser = username;

        document.getElementById('loginSection').classList.add('hidden');
        document.getElementById('mainSection').classList.remove('hidden');

        await initializeApp();
        showToast('Login successful!');
    } catch (error) {
        showToast('Login failed: ' + error.message, true);
    }
}

// Logout
function logout() {
    authToken = null;
    currentCart = null;
    currentUser = null;
    document.getElementById('mainSection').classList.add('hidden');
    document.getElementById('loginSection').classList.remove('hidden');
    showToast('Logged out successfully');
}

// Initialize App
async function initializeApp() {
    await loadItems();
    await createOrGetCart();
}

// Load Items
async function loadItems() {
    try {
        const response = await fetch(`${API_URL}/items`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        let items = await response.json();
        
        // If no items exist, create some sample items
        if (items.length === 0) {
            await createSampleItems();
            items = await (await fetch(`${API_URL}/items`, {
                headers: { 'Authorization': `Bearer ${authToken}` }
            })).json();
        }

        displayItems(items);
    } catch (error) {
        console.error('Error loading items:', error);
    }
}

// Create Sample Items
async function createSampleItems() {
    const sampleItems = [
        { id: 'item1', name: 'Laptop', price: 999.99, quantity: 10 },
        { id: 'item2', name: 'Mouse', price: 29.99, quantity: 50 },
        { id: 'item3', name: 'Keyboard', price: 79.99, quantity: 30 },
        { id: 'item4', name: 'Monitor', price: 299.99, quantity: 15 },
        { id: 'item5', name: 'Headphones', price: 149.99, quantity: 25 },
        { id: 'item6', name: 'Webcam', price: 89.99, quantity: 20 }
    ];

    for (const item of sampleItems) {
        await fetch(`${API_URL}/items`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(item)
        });
    }
}

// Display Items
function displayItems(items) {
    const itemsList = document.getElementById('itemsList');
    itemsList.innerHTML = items.map(item => `
        <div class="item-card">
            <h3>${item.name}</h3>
            <div class="item-price">$${item.price.toFixed(2)}</div>
            <div class="item-quantity">In stock: ${item.quantity}</div>
            <button onclick="addToCart('${item.id}', '${item.name}', ${item.price})">
                Add to Cart
            </button>
        </div>
    `).join('');
}

// Create or Get Cart
async function createOrGetCart() {
    try {
        const response = await fetch(`${API_URL}/carts`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        const carts = await response.json();

        if (carts.length > 0) {
            currentCart = carts[0];
        } else {
            const createResponse = await fetch(`${API_URL}/carts`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ id: `cart_${Date.now()}` })
            });
            currentCart = await createResponse.json();
        }

        updateCartCount();
    } catch (error) {
        console.error('Error with cart:', error);
    }
}

// Add to Cart
async function addToCart(itemId, name, price) {
    try {
        const response = await fetch(`${API_URL}/carts/${currentCart.id}/items`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ itemId, name, price, quantity: 1 })
        });

        currentCart = await response.json();
        updateCartCount();
        showToast(`${name} added to cart!`);
    } catch (error) {
        showToast('Error adding to cart', true);
    }
}

// Update Cart Count
function updateCartCount() {
    const count = currentCart?.items?.length || 0;
    document.getElementById('cartCount').textContent = count;
}

// Show Cart
async function showCart() {
    try {
        const response = await fetch(`${API_URL}/carts/${currentCart.id}`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        currentCart = await response.json();

        const cartItems = document.getElementById('cartItems');
        
        if (currentCart.items.length === 0) {
            cartItems.innerHTML = '<div class="empty-state">Your cart is empty</div>';
        } else {
            cartItems.innerHTML = currentCart.items.map(item => `
                <div class="cart-item">
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <div class="cart-item-price">$${item.price.toFixed(2)} x ${item.quantity}</div>
                    </div>
                    <div class="cart-item-actions">
                        <div class="quantity-controls">
                            <button onclick="updateQuantity('${item.itemId}', ${item.quantity - 1})">-</button>
                            <span>${item.quantity}</span>
                            <button onclick="updateQuantity('${item.itemId}', ${item.quantity + 1})">+</button>
                        </div>
                        <button class="remove-btn" onclick="removeFromCart('${item.itemId}')">Remove</button>
                    </div>
                </div>
            `).join('');
        }

        const total = currentCart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        document.getElementById('cartTotal').textContent = total.toFixed(2);

        document.getElementById('cartModal').classList.remove('hidden');
    } catch (error) {
        showToast('Error loading cart', true);
    }
}

// Close Cart
function closeCart() {
    document.getElementById('cartModal').classList.add('hidden');
}

// Update Quantity
async function updateQuantity(itemId, newQuantity) {
    if (newQuantity < 1) return;

    try {
        const response = await fetch(`${API_URL}/carts/${currentCart.id}/items/${itemId}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ quantity: newQuantity })
        });

        currentCart = await response.json();
        showCart(); // Refresh cart display
    } catch (error) {
        showToast('Error updating quantity', true);
    }
}

// Remove from Cart
async function removeFromCart(itemId) {
    try {
        const response = await fetch(`${API_URL}/carts/${currentCart.id}/items/${itemId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        currentCart = await response.json();
        updateCartCount();
        showCart(); // Refresh cart display
        showToast('Item removed from cart');
    } catch (error) {
        showToast('Error removing item', true);
    }
}

// Checkout
async function checkout() {
    if (!currentCart || currentCart.items.length === 0) {
        showToast('Cart is empty!', true);
        return;
    }

    try {
        const orderId = `order_${Date.now()}`;
        const response = await fetch(`${API_URL}/orders`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ orderId, cartId: currentCart.id })
        });

        if (!response.ok) throw new Error('Checkout failed');

        const order = await response.json();
        closeCart();
        showToast(`Order successful! Total: $${order.total.toFixed(2)}`);
        
        // Refresh cart
        await createOrGetCart();
        updateCartCount();
    } catch (error) {
        showToast('Checkout failed: ' + error.message, true);
    }
}

// Show Order History
async function showOrderHistory() {
    try {
        const response = await fetch(`${API_URL}/orders`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        const orders = await response.json();

        const ordersList = document.getElementById('ordersList');
        
        if (orders.length === 0) {
            ordersList.innerHTML = '<div class="empty-state">No orders yet</div>';
        } else {
            ordersList.innerHTML = orders.map(order => `
                <div class="order-card">
                    <div class="order-header">
                        <div class="order-id">Order #${order.id}</div>
                        <div class="order-total">$${order.total.toFixed(2)}</div>
                    </div>
                    <div class="order-items">
                        ${order.items.map(item => `
                            <div class="order-item">
                                ${item.name} x${item.quantity} - $${(item.price * item.quantity).toFixed(2)}
                            </div>
                        `).join('')}
                    </div>
                    <div style="margin-top: 10px; color: #999; font-size: 12px;">
                        ${new Date(order.createdAt).toLocaleString()}
                    </div>
                </div>
            `).join('');
        }

        document.getElementById('orderModal').classList.remove('hidden');
    } catch (error) {
        showToast('Error loading orders', true);
    }
}

// Close Order History
function closeOrderHistory() {
    document.getElementById('orderModal').classList.add('hidden');
}

// Show Toast
function showToast(message, isError = false) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = 'toast' + (isError ? ' error' : '');
    toast.classList.remove('hidden');

    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}
