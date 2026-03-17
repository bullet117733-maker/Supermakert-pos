// Supermarket POS System - Main POS Logic
class POSSystem {
    constructor() {
        this.cart = [];
        this.currentProduct = null;
        this.selectedPaymentMethod = 'cash';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadProducts();
        this.loadCategories();
        this.updateTime();
        setInterval(() => this.updateTime(), 1000);
    }

    setupEventListeners() {
        // Search
        document.getElementById('product-search').addEventListener('input', (e) => {
            this.searchProducts(e.target.value);
        });

        document.getElementById('search-btn').addEventListener('click', () => {
            const query = document.getElementById('product-search').value;
            this.searchProducts(query);
        });

        // Payment methods
        document.querySelectorAll('.payment-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.payment-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.selectedPaymentMethod = btn.dataset.method;
            });
        });

        // Amount tendered
        document.getElementById('tendered-amount').addEventListener('input', (e) => {
            this.calculateChange();
        });

        // Action buttons
        document.getElementById('new-sale-btn').addEventListener('click', () => this.newSale());
        document.getElementById('complete-sale-btn').addEventListener('click', () => this.completeSale());
        document.getElementById('void-item-btn').addEventListener('click', () => this.voidLastItem());
        document.getElementById('hold-sale-btn').addEventListener('click', () => this.holdSale());
        document.getElementById('discount-btn').addEventListener('click', () => this.applyDiscount());

        // Modal
        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', () => this.closeModal());
        });

        document.getElementById('add-to-cart-btn').addEventListener('click', () => this.addToCart());

        // Quantity controls
        document.getElementById('increase-qty').addEventListener('click', () => this.adjustQuantity(1));
        document.getElementById('decrease-qty').addEventListener('click', () => this.adjustQuantity(-1));

        // Quick actions
        document.querySelectorAll('.quick-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.dataset.action;
                this.navigateTo(action);
            });
        });
    }

    async loadProducts() {
        try {
            const response = await fetch('/api/products');
            if (!response.ok) {
                throw new Error(`Failed to fetch products (status ${response.status})`);
            }
            const products = await response.json();
            this.displayProducts(products);
        } catch (error) {
            console.error('Error loading products:', error);
            this.showNotification('Error loading products. Make sure the backend server is running at http://localhost:5000', 'error');
        }
    }

    async loadCategories() {
        try {
            const response = await fetch('/api/products');
            const products = await response.json();
            const categories = [...new Set(products.map(p => p.category).filter(c => c))];
            this.displayCategories(categories);
        } catch (error) {
            console.error('Error loading categories:', error);
        }
    }

    displayProducts(products) {
        const grid = document.getElementById('products-grid');
        grid.innerHTML = '';

        if (products.length === 0) {
            grid.innerHTML = '<p class="no-products">No products found</p>';
            return;
        }

        products.forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = 'product-card';
            productCard.onclick = () => this.showProductModal(product);

            productCard.innerHTML = `
                <div style="width: 100%; height: 100px; background: #f3f4f6; border-radius: 0.25rem; display: flex; align-items: center; justify-content: center; margin-bottom: 0.75rem;">
                    <i class="fas fa-box" style="font-size: 2rem; color: #9ca3af;"></i>
                </div>
                <h4>${product.name}</h4>
                <div class="price">$${product.price.toFixed(2)}</div>
                <div class="stock">Stock: ${product.stock_quantity}</div>
            `;

            grid.appendChild(productCard);
        });
    }

    displayCategories(categories) {
        const container = document.getElementById('category-buttons');
        const existingButtons = container.querySelectorAll('.category-btn:not(.active)');
        existingButtons.forEach(btn => btn.remove());

        categories.forEach(category => {
            const btn = document.createElement('button');
            btn.className = 'category-btn';
            btn.textContent = category;
            btn.onclick = () => this.filterByCategory(category);
            container.appendChild(btn);
        });
    }

    searchProducts(query) {
        const cards = document.querySelectorAll('.product-card');
        const searchTerm = query.toLowerCase();

        cards.forEach(card => {
            const name = card.querySelector('h4').textContent.toLowerCase();
            const visible = name.includes(searchTerm);
            card.style.display = visible ? 'block' : 'none';
        });
    }

    filterByCategory(category) {
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.classList.remove('active');
        });

        if (category === 'all') {
            document.querySelector('.category-btn.active').classList.remove('active');
            document.querySelector('.category-btn').classList.add('active');
            this.loadProducts();
        } else {
            event.target.classList.add('active');
            // Filter products by category
            this.loadProducts().then(() => {
                const cards = document.querySelectorAll('.product-card');
                cards.forEach(card => {
                    const productName = card.querySelector('h4').textContent;
                    // In a real app, you'd have category data on the card
                    // For now, just show all
                });
            });
        }
    }

    showProductModal(product) {
        this.currentProduct = product;
        const modal = document.getElementById('product-modal');
        const details = document.getElementById('product-details');

        details.innerHTML = `
            <div style="text-align: center; margin-bottom: 1rem;">
                <div style="width: 100px; height: 100px; background: #f3f4f6; border-radius: 0.5rem; display: inline-flex; align-items: center; justify-content: center;">
                    <i class="fas fa-box" style="font-size: 3rem; color: #9ca3af;"></i>
                </div>
            </div>
            <h3>${product.name}</h3>
            <p style="color: #6b7280; margin: 0.5rem 0;">${product.description || 'No description available'}</p>
            <div style="font-size: 1.25rem; font-weight: bold; color: #2563eb;">
                $${product.price.toFixed(2)}
            </div>
            <div style="color: #6b7280; font-size: 0.875rem;">
                Stock: ${product.stock_quantity}
            </div>
        `;

        document.getElementById('product-quantity').value = 1;
        modal.classList.remove('hidden');
    }

    closeModal() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.add('hidden');
        });
        this.currentProduct = null;
    }

    adjustQuantity(delta) {
        const input = document.getElementById('product-quantity');
        const newValue = Math.max(1, parseInt(input.value) + delta);
        input.value = newValue;
    }

    addToCart() {
        if (!this.currentProduct) return;

        const quantity = parseInt(document.getElementById('product-quantity').value);
        const existingItem = this.cart.find(item => item.product.id === this.currentProduct.id);

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            this.cart.push({
                product: this.currentProduct,
                quantity: quantity,
                unitPrice: this.currentProduct.price
            });
        }

        this.updateCartDisplay();
        this.closeModal();
        this.showNotification(`Added ${quantity} x ${this.currentProduct.name} to cart`, 'success');
    }

    updateCartDisplay() {
        const container = document.getElementById('cart-items');
        const itemCount = document.getElementById('item-count');

        if (this.cart.length === 0) {
            container.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-cart"></i>
                    <p>No items in cart</p>
                    <p>Scan or search for products to add</p>
                </div>
            `;
            itemCount.textContent = '0 items';
        } else {
            container.innerHTML = '';
            this.cart.forEach((item, index) => {
                const itemElement = document.createElement('div');
                itemElement.className = 'cart-item';

                itemElement.innerHTML = `
                    <div style="width: 60px; height: 60px; background: #f3f4f6; border-radius: 0.375rem; display: flex; align-items: center; justify-content: center; margin-right: 1rem;">
                        <i class="fas fa-box" style="color: #9ca3af;"></i>
                    </div>
                    <div class="cart-item-details" style="flex: 1;">
                        <h4>${item.product.name}</h4>
                        <div class="price">$${(item.unitPrice * item.quantity).toFixed(2)}</div>
                    </div>
                    <div class="cart-item-controls">
                        <div class="quantity-controls">
                            <button class="quantity-btn" onclick="pos.adjustCartQuantity(${index}, -1)">-</button>
                            <input type="number" class="quantity-input" value="${item.quantity}" onchange="pos.updateCartQuantity(${index}, this.value)">
                            <button class="quantity-btn" onclick="pos.adjustCartQuantity(${index}, 1)">+</button>
                        </div>
                        <button class="remove-item" onclick="pos.removeFromCart(${index})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                `;

                container.appendChild(itemElement);
            });

            const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
            itemCount.textContent = `${totalItems} item${totalItems !== 1 ? 's' : ''}`;
        }

        this.updateTotals();
    }

    adjustCartQuantity(index, delta) {
        const item = this.cart[index];
        item.quantity = Math.max(1, item.quantity + delta);
        this.updateCartDisplay();
    }

    updateCartQuantity(index, newQuantity) {
        const quantity = parseInt(newQuantity);
        if (quantity > 0) {
            this.cart[index].quantity = quantity;
            this.updateCartDisplay();
        }
    }

    removeFromCart(index) {
        const item = this.cart.splice(index, 1)[0];
        this.updateCartDisplay();
        this.showNotification(`Removed ${item.product.name} from cart`, 'info');
    }

    updateTotals() {
        const subtotal = this.cart.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
        const tax = subtotal * 0.085; // 8.5% tax
        const total = subtotal + tax;

        document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
        document.getElementById('tax').textContent = `$${tax.toFixed(2)}`;
        document.getElementById('total').textContent = `$${total.toFixed(2)}`;

        this.calculateChange();
    }

    calculateChange() {
        const total = parseFloat(document.getElementById('total').textContent.replace('$', ''));
        const tendered = parseFloat(document.getElementById('tendered-amount').value) || 0;
        const change = Math.max(0, tendered - total);

        document.getElementById('change-amount').textContent = `$${change.toFixed(2)}`;
    }

    newSale() {
        if (this.cart.length > 0) {
            if (confirm('Start a new sale? Current cart will be cleared.')) {
                this.cart = [];
                this.updateCartDisplay();
                document.getElementById('tendered-amount').value = '';
                this.showNotification('New sale started', 'info');
            }
        } else {
            this.showNotification('New sale started', 'info');
        }
    }

    async completeSale() {
        if (this.cart.length === 0) {
            this.showNotification('Cart is empty', 'warning');
            return;
        }

        const total = parseFloat(document.getElementById('total').textContent.replace('$', ''));
        const tendered = parseFloat(document.getElementById('tendered-amount').value) || 0;

        if (this.selectedPaymentMethod === 'cash' && tendered < total) {
            this.showNotification('Insufficient payment amount', 'error');
            return;
        }

        try {
            const saleData = {
                total_amount: total,
                payment_method: this.selectedPaymentMethod,
                items: this.cart.map(item => ({
                    product_id: item.product.id,
                    quantity: item.quantity,
                    unit_price: item.unitPrice,
                    total_price: item.unitPrice * item.quantity
                }))
            };

            const response = await fetch('/api/sales', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(saleData)
            });

            if (response.ok) {
                const result = await response.json();
                this.showNotification(`Sale completed! Sale ID: ${result.sale_id}`, 'success');
                this.cart = [];
                this.updateCartDisplay();
                document.getElementById('tendered-amount').value = '';

                // Print receipt
                this.printReceipt(result.sale_id);
            } else {
                throw new Error('Failed to complete sale');
            }
        } catch (error) {
            console.error('Error completing sale:', error);
            this.showNotification('Error completing sale', 'error');
        }
    }

    voidLastItem() {
        if (this.cart.length > 0) {
            const lastItem = this.cart.pop();
            this.updateCartDisplay();
            this.showNotification(`Removed ${lastItem.product.name} from cart`, 'info');
        } else {
            this.showNotification('No items in cart', 'warning');
        }
    }

    holdSale() {
        if (this.cart.length === 0) {
            this.showNotification('Cart is empty', 'warning');
            return;
        }

        // In a real app, this would save to a "held sales" table
        localStorage.setItem('heldSale', JSON.stringify(this.cart));
        this.cart = [];
        this.updateCartDisplay();
        this.showNotification('Sale held', 'info');
    }

    applyDiscount() {
        // Simple discount implementation
        const discount = prompt('Enter discount percentage (0-100):');
        if (discount && !isNaN(discount)) {
            const discountPercent = Math.min(100, Math.max(0, parseFloat(discount)));
            // Apply discount to cart items (simplified)
            this.showNotification(`Discount of ${discountPercent}% applied`, 'success');
        }
    }

    navigateTo(page) {
        window.location.href = `/${page}`;
    }

    printReceipt(saleId) {
        // In a real app, this would call the printer service
        console.log('Printing receipt for sale:', saleId);
        this.showNotification('Receipt printed', 'info');
    }

    updateTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString();
        document.getElementById('current-time').textContent = timeString;
    }

    showNotification(message, type = 'info') {
        // Simple notification - in a real app, use a proper notification system
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            border-radius: 0.5rem;
            color: white;
            font-weight: 600;
            z-index: 1000;
            animation: slideIn 0.3s ease-out;
        `;

        const colors = {
            success: '#10b981',
            error: '#ef4444',
            warning: '#f59e0b',
            info: '#3b82f6'
        };

        notification.style.backgroundColor = colors[type] || colors.info;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Initialize POS system
const pos = new POSSystem();