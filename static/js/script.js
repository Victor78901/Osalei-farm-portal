// Cart management
let cart = JSON.parse(localStorage.getItem('osalei_cart')) || [];
let allProducts = [];
let filteredProducts = [];
let currentFilter = 'all';

// DOM Elements
const cartBtn = document.getElementById('cartBtn');
const cartModal = document.getElementById('cartModal');
const checkoutModal = document.getElementById('checkoutModal');
const successModal = document.getElementById('successModal');
const closeCartBtn = document.getElementById('closeCartBtn');
const closeCheckoutBtn = document.getElementById('closeCheckoutBtn');
const cartCount = document.getElementById('cartCount');
const productsGrid = document.getElementById('productsGrid');
const cartItems = document.getElementById('cartItems');
const checkoutBtn = document.getElementById('checkoutBtn');
const payNowBtn = document.getElementById('payNowBtn');
const newOrderBtn = document.getElementById('newOrderBtn');
const continueShopping = document.getElementById('continueShopping');
const backToCart = document.getElementById('backToCart');
const checkoutForm = document.getElementById('checkoutForm');
const paymentMethodInputs = document.querySelectorAll('input[name="paymentMethod"]');
const cardPaymentSection = document.getElementById('cardPaymentSection');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
    updateCartUI();
    setupEventListeners();
});

function setupEventListeners() {
    // Cart modal
    cartBtn.addEventListener('click', openCartModal);
    closeCartBtn.addEventListener('click', closeCartModal);
    continueShopping.addEventListener('click', closeCartModal);
    backToCart.addEventListener('click', () => {
        checkoutModal.classList.remove('active');
        cartModal.classList.add('active');
    });

    // Checkout modal
    closeCheckoutBtn.addEventListener('click', closeCheckoutModal);
    checkoutBtn.addEventListener('click', openCheckoutModal);

    // Payment method toggle
    paymentMethodInputs.forEach(input => {
        input.addEventListener('change', (e) => {
            if (e.target.value === 'credit_card') {
                cardPaymentSection.style.display = 'block';
            } else {
                cardPaymentSection.style.display = 'none';
            }
        });
    });

    // Payment processing
    payNowBtn.addEventListener('click', processPayment);

    // Category filter
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.dataset.category;
            filterProducts();
        });
    });

    // Success modal
    newOrderBtn.addEventListener('click', () => {
        successModal.classList.remove('active');
        cart = [];
        localStorage.removeItem('osalei_cart');
        updateCartUI();
        displayProducts();
    });

    // Close modals when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === cartModal) closeCartModal();
        if (e.target === checkoutModal) closeCheckoutModal();
        if (e.target === successModal) {
            successModal.classList.remove('active');
        }
    });
}

async function loadProducts() {
    try {
        const response = await fetch('/api/products');
        const data = await response.json();
        allProducts = data.products || [];
        filteredProducts = allProducts;
        displayProducts();
    } catch (error) {
        console.error('Error loading products:', error);
        productsGrid.innerHTML = '<p>Error loading products. Please try again.</p>';
    }
}

function filterProducts() {
    if (currentFilter === 'all') {
        filteredProducts = allProducts;
    } else {
        filteredProducts = allProducts.filter(p => p.category === currentFilter);
    }
    displayProducts();
}

function displayProducts() {
    productsGrid.innerHTML = '';
    filteredProducts.forEach(product => {
        const cartItem = cart.find(item => item.product_id === product.id);
        const quantity = cartItem ? cartItem.quantity : 0;

        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
            <div class="product-image">
                ${getProductEmoji(product.name)}
            </div>
            <div class="product-info">
                <div class="product-name">${product.name}</div>
                <div class="product-description">${product.description}</div>
                <div class="product-price">KES ${product.price.toFixed(2)}</div>
                <div class="product-unit">per ${product.unit}</div>
                <div class="quantity-selector">
                    <button onclick="decreaseQuantity(${product.id})">−</button>
                    <input type="number" value="${quantity}" readonly min="0" />
                    <button onclick="increaseQuantity(${product.id})">+</button>
                </div>
                <button class="add-to-cart-btn" onclick="addToCart(${product.id})">
                    ${quantity > 0 ? 'Update Cart' : 'Add to Cart'}
                </button>
            </div>
        `;
        productsGrid.appendChild(productCard);
    });
}

function getProductEmoji(productName) {
    const emojiMap = {
        'Tomatoes': '🍅',
        'Cabbage': '🥬',
        'Carrots': '🥕',
        'Onions': '🧅',
        'Bell Peppers': '🫑',
        'Lettuce': '🥬',
        'Bananas': '🍌',
        'Apples': '🍎',
        'Oranges': '🍊',
        'Corn': '🌽',
        'Potatoes': '🥔',
        'Spinach': '🥬'
    };
    return emojiMap[productName] || '🌾';
}

function addToCart(productId) {
    const product = allProducts.find(p => p.id === productId);
    if (!product) return;

    const cartItem = cart.find(item => item.product_id === productId);
    if (cartItem) {
        if (cartItem.quantity > 0) {
            // Update existing item
            updateCartItemPrice(cartItem);
        }
    } else {
        cart.push({
            product_id: productId,
            product_name: product.name,
            unit_price: product.price,
            unit: product.unit,
            quantity: 1,
            total_price: product.price
        });
    }
    saveCart();
    updateCartUI();
    displayProducts();
}

function increaseQuantity(productId) {
    const cartItem = cart.find(item => item.product_id === productId);
    if (cartItem) {
        cartItem.quantity++;
        updateCartItemPrice(cartItem);
        saveCart();
        updateCartUI();
        displayProducts();
    }
}

function decreaseQuantity(productId) {
    const cartItem = cart.find(item => item.product_id === productId);
    if (cartItem && cartItem.quantity > 0) {
        cartItem.quantity--;
        updateCartItemPrice(cartItem);
        if (cartItem.quantity === 0) {
            cart = cart.filter(item => item.product_id !== productId);
        }
        saveCart();
        updateCartUI();
        displayProducts();
    }
}

function updateCartItemPrice(cartItem) {
    cartItem.total_price = cartItem.unit_price * cartItem.quantity;
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.product_id !== productId);
    saveCart();
    updateCartUI();
    displayProducts();
}

function saveCart() {
    localStorage.setItem('osalei_cart', JSON.stringify(cart));
}

function updateCartUI() {
    cartCount.textContent = cart.length;
    
    const cartItemsContainer = document.getElementById('cartItems');
    const cartSummary = document.getElementById('cartSummary');
    const checkoutSection = document.getElementById('checkoutBtn');

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<div class="empty-cart">Your cart is empty</div>';
        cartSummary.style.display = 'none';
        checkoutBtn.style.display = 'none';
    } else {
        cartItemsContainer.innerHTML = '';
        cart.forEach(item => {
            const cartItemDiv = document.createElement('div');
            cartItemDiv.className = 'cart-item';
            cartItemDiv.innerHTML = `
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.product_name}</div>
                    <div class="cart-item-price">KES ${item.unit_price.toFixed(2)} x ${item.quantity} ${item.unit}s</div>
                </div>
                <div class="cart-item-controls">
                    <span style="font-weight: bold; min-width: 80px; text-align: right;">
                        KES ${item.total_price.toFixed(2)}
                    </span>
                    <button class="cart-item-remove" onclick="removeFromCart(${item.product_id})">Remove</button>
                </div>
            `;
            cartItemsContainer.appendChild(cartItemDiv);
        });

        // Calculate totals (no tax)
        const subtotal = cart.reduce((sum, item) => sum + item.total_price, 0);
        const total = subtotal;

    document.getElementById('subtotal').textContent = `KES ${subtotal.toFixed(2)}`;
    document.getElementById('total').textContent = `KES ${total.toFixed(2)}`;

        cartSummary.style.display = 'block';
        checkoutBtn.style.display = 'block';
    }
}

function openCartModal() {
    cartModal.classList.add('active');
}

function closeCartModal() {
    cartModal.classList.remove('active');
}

function openCheckoutModal() {
    if (cart.length === 0) {
        alert('Please add items to your cart first');
        return;
    }

    // Display order summary
    const orderSummary = document.getElementById('orderSummary');
    orderSummary.innerHTML = '';
    
    const subtotal = cart.reduce((sum, item) => sum + item.total_price, 0);
    const total = subtotal;

    cart.forEach(item => {
        const summaryItem = document.createElement('div');
        summaryItem.className = 'summary-item';
        summaryItem.innerHTML = `
            <span>${item.product_name} (${item.quantity} ${item.unit})</span>
            <span>KES ${item.total_price.toFixed(2)}</span>
        `;
        orderSummary.appendChild(summaryItem);
    });

    const summaryTotal = document.createElement('div');
    summaryTotal.className = 'summary-item';
    summaryTotal.style.fontWeight = 'bold';
    summaryTotal.style.borderTop = '1px solid #bdc3c7';
    summaryTotal.style.paddingTop = '10px';
    summaryTotal.style.marginTop = '10px';
    summaryTotal.innerHTML = `
        <span>Total</span>
        <span>KES ${total.toFixed(2)}</span>
    `;
    orderSummary.appendChild(summaryTotal);

    cartModal.classList.remove('active');
    checkoutModal.classList.add('active');
}

function closeCheckoutModal() {
    checkoutModal.classList.remove('active');
}

async function processPayment() {
    // Validate form
    const customerName = document.getElementById('customerName').value.trim();
    const customerPhone = document.getElementById('customerPhone').value.trim();
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
    if (!customerName || !customerPhone) {
        alert('Please fill in all customer information');
        return;
    }

    if (paymentMethod === 'credit_card') {
        const cardName = document.getElementById('cardName').value.trim();
        const cardNumber = document.getElementById('cardNumber').value.trim();
        const expiryDate = document.getElementById('expiryDate').value.trim();
        const cvv = document.getElementById('cvv').value.trim();

        if (!cardName || !cardNumber || !expiryDate || !cvv) {
            alert('Please fill in all card details');
            return;
        }

        // Basic card validation
        const cardNumbers = cardNumber.replace(/\s/g, '');
        if (cardNumbers.length !== 16) {
            alert('Card number must be 16 digits');
            return;
        }

        if (cvv.length !== 3) {
            alert('CVV must be 3 digits');
            return;
        }
    }

    try {
        payNowBtn.disabled = true;
        payNowBtn.textContent = 'Processing...';

        // Create order
        const subtotal = cart.reduce((sum, item) => sum + item.total_price, 0);
        const total = subtotal;

        const orderResponse = await fetch('/api/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                customer_name: customerName,
                customer_email: '',
                customer_phone: customerPhone,
                items: cart
            })
        });

        if (!orderResponse.ok) {
            throw new Error('Failed to create order');
        }

        const orderData = await orderResponse.json();
        const orderId = orderData.order_id;

        // Process payment
        const paymentResponse = await fetch('/api/payments/process', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
                body: JSON.stringify({
                    order_id: orderId,
                    amount: total,
                    payment_method: paymentMethod
                })
        });

        if (!paymentResponse.ok) {
            throw new Error('Payment processing failed');
        }

        const paymentData = await paymentResponse.json();

        // If payment is pending (MPesa) show instructions and confirmation modal
        if (paymentData.status === 'pending' && paymentMethod === 'mpesa') {
            checkoutModal.classList.remove('active');
            const mpesaModal = document.getElementById('mpesaModal');
            const mpesaInstructions = document.getElementById('mpesaInstructions');
            const mpesaTransaction = document.getElementById('mpesaTransaction');
            mpesaInstructions.textContent = paymentData.instructions || '';
            mpesaTransaction.value = '';
            mpesaModal.classList.add('active');

            // store current order id and amount for confirmation
            window.__currentOrderId = orderId;
            window.__currentAmount = total;
        } else {
            // Show success modal
            checkoutModal.classList.remove('active');
            successModal.classList.add('active');

            const successMessage = document.getElementById('successMessage');
            successMessage.textContent = `Order ID: ${orderId}`;

            const orderDetails = document.getElementById('orderDetails');
            orderDetails.innerHTML = `
                <div class="detail-row">
                    <span>Order ID:</span>
                    <span>${orderId}</span>
                </div>
                <div class="detail-row">
                    <span>Amount Paid:</span>
                    <span>KES ${total.toFixed(2)}</span>
                </div>
                <div class="detail-row">
                    <span>Transaction ID:</span>
                    <span>${paymentData.transaction_id || ''}</span>
                </div>
                <div class="detail-row">
                    <span>Payment Method:</span>
                    <span>${paymentMethod.replace('_', ' ').toUpperCase()}</span>
                </div>
            `;

            // Reset form
            checkoutForm.reset();
        }

    } catch (error) {
        console.error('Payment error:', error);
        alert('Payment processing failed: ' + error.message);
    } finally {
        payNowBtn.disabled = false;
        payNowBtn.textContent = 'Pay Now';
    }
}

// Card number formatting
// MPesa modal event handlers
const mpesaModal = document.getElementById('mpesaModal');
const mpesaConfirmBtn = document.getElementById('mpesaConfirmBtn');
const mpesaCancelBtn = document.getElementById('mpesaCancelBtn');
const closeMpesaBtn = document.getElementById('closeMpesaBtn');

if (mpesaConfirmBtn) {
    mpesaConfirmBtn.addEventListener('click', async () => {
        const transactionInput = document.getElementById('mpesaTransaction');
        const transactionId = transactionInput ? transactionInput.value.trim() : '';
        const orderId = window.__currentOrderId;

        if (!transactionId) {
            alert('Please enter the M-Pesa transaction ID');
            return;
        }

        try {
            mpesaConfirmBtn.disabled = true;
            mpesaConfirmBtn.textContent = 'Confirming...';

            const resp = await fetch('/api/payments/confirm', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ order_id: orderId, transaction_id: transactionId })
            });

            if (!resp.ok) {
                const err = await resp.json();
                throw new Error(err.message || 'Confirmation failed');
            }

            const data = await resp.json();

            // Close mpesa modal and show success
            mpesaModal.classList.remove('active');
            successModal.classList.add('active');

            const successMessage = document.getElementById('successMessage');
            successMessage.textContent = `Order ID: ${data.order_id}`;

            const orderDetails = document.getElementById('orderDetails');
            orderDetails.innerHTML = `
                <div class="detail-row">
                    <span>Order ID:</span>
                    <span>${data.order_id}</span>
                </div>
                <div class="detail-row">
                    <span>Amount Paid:</span>
                    <span>KES ${window.__currentAmount ? window.__currentAmount.toFixed(2) : ''}</span>
                </div>
                <div class="detail-row">
                    <span>Transaction ID:</span>
                    <span>${data.transaction_id}</span>
                </div>
                <div class="detail-row">
                    <span>Payment Method:</span>
                    <span>M-PESA</span>
                </div>
            `;

            // Clear cart and form
            cart = [];
            localStorage.removeItem('osalei_cart');
            updateCartUI();
            checkoutForm.reset();

        } catch (err) {
            console.error(err);
            alert('Confirmation failed: ' + err.message);
        } finally {
            mpesaConfirmBtn.disabled = false;
            mpesaConfirmBtn.textContent = 'I Have Paid';
        }
    });
}

if (mpesaCancelBtn) mpesaCancelBtn.addEventListener('click', () => mpesaModal.classList.remove('active'));
if (closeMpesaBtn) closeMpesaBtn.addEventListener('click', () => mpesaModal.classList.remove('active'));

// Card input guards (card fields removed for MPesa-only flow)
const cardNumberEl = document.getElementById('cardNumber');
if (cardNumberEl) {
    cardNumberEl.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\s/g, '');
        let formattedValue = value.replace(/(\d{4})/g, '$1 ').trim();
        e.target.value = formattedValue;
    });
}

const expiryEl = document.getElementById('expiryDate');
if (expiryEl) {
    expiryEl.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length >= 2) {
            value = value.substring(0, 2) + '/' + value.substring(2, 4);
        }
        e.target.value = value;
    });
}

const cvvEl = document.getElementById('cvv');
if (cvvEl) {
    cvvEl.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/\D/g, '');
    });
}
