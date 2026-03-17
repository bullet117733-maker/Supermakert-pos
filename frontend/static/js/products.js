// Product Management JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize product management
    loadProducts();
    setupEventListeners();
});

function setupEventListeners() {
    // Search functionality
    document.getElementById('product-search').addEventListener('input', filterProducts);
    document.getElementById('search-btn').addEventListener('click', filterProducts);

    // Category filter
    document.getElementById('category-filter').addEventListener('change', filterProducts);

    // Add product button
    document.getElementById('add-product-btn').addEventListener('click', () => {
        showProductModal();
    });

    // Modal close buttons
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', closeModals);
    });

    // Product form submission
    document.getElementById('save-product-btn').addEventListener('click', saveProduct);

    // Edit product button
    document.getElementById('edit-product-btn').addEventListener('click', editProduct);
}

async function loadProducts() {
    try {
        const response = await fetch('/api/products');
        const products = await response.json();

        displayProducts(products);
        updateProductStats(products);
    } catch (error) {
        console.error('Error loading products:', error);
        showError('Failed to load products');
    }
}

function displayProducts(products) {
    const tbody = document.getElementById('products-tbody');
    tbody.innerHTML = '';

    if (products.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="no-data">No products found</td></tr>';
        return;
    }

    products.forEach(product => {
        const row = createProductRow(product);
        tbody.appendChild(row);
    });
}

function createProductRow(product) {
    const row = document.createElement('tr');

    const stockStatus = getStockStatus(product.stock_quantity, product.min_stock_level);
    const stockClass = stockStatus === 'Low Stock' ? 'warning' : stockStatus === 'Out of Stock' ? 'danger' : 'success';

    row.innerHTML = `
        <td>${product.name}</td>
        <td>${product.barcode || 'N/A'}</td>
        <td>${product.category || 'N/A'}</td>
        <td>$${product.price.toFixed(2)}</td>
        <td>${product.stock_quantity}</td>
        <td><span class="status-badge ${stockClass}">${stockStatus}</span></td>
        <td>
            <div class="action-buttons">
                <button class="btn-small" onclick="viewProduct(${product.id})">
                    <i class="fas fa-eye"></i> View
                </button>
                <button class="btn-small" onclick="editProductData(${product.id})">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn-small danger" onclick="deleteProduct(${product.id}, '${product.name}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </td>
    `;

    return row;
}

function getStockStatus(stock, minLevel) {
    if (stock === 0) return 'Out of Stock';
    if (stock <= minLevel) return 'Low Stock';
    return 'In Stock';
}

function updateProductStats(products) {
    const totalProducts = products.length;
    const lowStock = products.filter(p => p.stock_quantity <= p.min_stock_level && p.stock_quantity > 0).length;
    const outOfStock = products.filter(p => p.stock_quantity === 0).length;
    const totalValue = products.reduce((sum, p) => sum + (p.price * p.stock_quantity), 0);

    document.getElementById('total-products').textContent = totalProducts;
    document.getElementById('low-stock-count').textContent = lowStock;
    document.getElementById('out-of-stock-count').textContent = outOfStock;
    document.getElementById('total-value').textContent = `$${totalValue.toFixed(2)}`;
}

function filterProducts() {
    const searchTerm = document.getElementById('product-search').value.toLowerCase();
    const categoryFilter = document.getElementById('category-filter').value;
    const rows = document.querySelectorAll('#products-tbody tr');

    rows.forEach(row => {
        const cells = row.querySelectorAll('td');
        if (cells.length < 7) return; // Skip if not a data row

        const name = cells[0].textContent.toLowerCase();
        const barcode = cells[1].textContent.toLowerCase();
        const category = cells[2].textContent.toLowerCase();

        const matchesSearch = name.includes(searchTerm) || barcode.includes(searchTerm);
        const matchesCategory = !categoryFilter || category === categoryFilter.toLowerCase();

        row.style.display = matchesSearch && matchesCategory ? '' : 'none';
    });
}

function showProductModal(productId = null) {
    const modal = document.getElementById('product-modal');
    const form = document.getElementById('product-form');
    const title = document.getElementById('modal-title');

    if (productId) {
        title.textContent = 'Edit Product';
        loadProductData(productId);
    } else {
        title.textContent = 'Add Product';
        form.reset();
        form.removeAttribute('data-product-id');
    }

    modal.classList.remove('hidden');
}

async function loadProductData(productId) {
    try {
        const response = await fetch(`/api/products/${productId}`);
        if (!response.ok) {
            throw new Error('Product not found');
        }
        const product = await response.json();

        document.getElementById('product-name').value = product.name;
        document.getElementById('product-barcode').value = product.barcode || '';
        document.getElementById('product-price').value = product.price;
        document.getElementById('product-category').value = product.category || '';
        document.getElementById('product-stock').value = product.stock_quantity;
        document.getElementById('product-min-stock').value = product.min_stock_level;

        document.getElementById('product-form').setAttribute('data-product-id', productId);
    } catch (error) {
        console.error('Error loading product data:', error);
        showError('Failed to load product data');
    }
}

async function saveProduct() {
    const form = document.getElementById('product-form');
    const productId = form.getAttribute('data-product-id');

    const productData = {
        name: document.getElementById('product-name').value,
        barcode: document.getElementById('product-barcode').value,
        price: parseFloat(document.getElementById('product-price').value),
        category: document.getElementById('product-category').value,
        stock_quantity: parseInt(document.getElementById('product-stock').value),
        min_stock_level: parseInt(document.getElementById('product-min-stock').value)
    };

    if (!productData.name.trim()) {
        showError('Product name is required');
        return;
    }

    if (isNaN(productData.price) || productData.price <= 0) {
        showError('Please enter a valid price');
        return;
    }

    try {
        const url = productId ? `/api/products/${productId}` : '/api/products';
        const method = productId ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(productData)
        });

        const result = await response.json();

        if (response.ok) {
            showSuccess(productId ? 'Product updated successfully' : 'Product added successfully');
            closeModals();
            loadProducts();
        } else {
            showError(result.message || 'Failed to save product');
        }
    } catch (error) {
        console.error('Error saving product:', error);
        showError('Error saving product');
    }
}

function editProductData(productId) {
    closeModals();
    showProductModal(productId);
}

async function deleteProduct(productId, productName) {
    if (!confirm(`Are you sure you want to delete "${productName}"?`)) {
        return;
    }

    try {
        const response = await fetch(`/api/products/${productId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            showSuccess('Product deleted successfully');
            loadProducts();
        } else {
            const result = await response.json();
            showError(result.message || 'Failed to delete product');
        }
    } catch (error) {
        console.error('Error deleting product:', error);
        showError('Error deleting product');
    }
}

function viewProduct(productId) {
    // For now, just edit the product. Could be enhanced to show read-only view
    editProductData(productId);
}

function editProduct() {
    // This function is called from the modal, but we handle it differently
    // The edit button in the modal should close the view modal and open edit modal
    const productId = document.getElementById('product-form').getAttribute('data-product-id');
    if (productId) {
        closeModals();
        showProductModal(productId);
    }
}

function closeModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.add('hidden');
    });

    // Reset forms
    document.getElementById('product-form').reset();
    document.getElementById('product-form').removeAttribute('data-product-id');
}

function showError(message) {
    alert('Error: ' + message);
}

function showSuccess(message) {
    alert('Success: ' + message);
}