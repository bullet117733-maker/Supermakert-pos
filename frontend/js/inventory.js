// Inventory Management JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize inventory management
    loadInventory();
    setupEventListeners();
});

function setupEventListeners() {
    // Search functionality
    document.getElementById('inventory-search').addEventListener('input', filterInventory);
    document.getElementById('search-btn').addEventListener('click', filterInventory);

    // Status filter
    document.getElementById('status-filter').addEventListener('change', filterInventory);

    // Add stock button
    document.getElementById('add-stock-btn').addEventListener('click', () => {
        showStockModal();
    });

    // Modal close buttons
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', closeModals);
    });

    // Stock form submission
    document.getElementById('save-stock-btn').addEventListener('click', saveStockAdjustment);

    // Adjustment type change
    document.getElementById('adjustment-type').addEventListener('change', updateQuantityHelp);
}

async function loadInventory() {
    try {
        const response = await fetch('/api/inventory');
        const data = await response.json();

        if (data.success) {
            displayInventory(data.inventory);
            updateStats(data.stats);
        } else {
            showError('Failed to load inventory data');
        }
    } catch (error) {
        console.error('Error loading inventory:', error);
        showError('Error loading inventory data');
    }
}

function displayInventory(inventory) {
    const tbody = document.getElementById('inventory-tbody');
    tbody.innerHTML = '';

    inventory.forEach(item => {
        const row = createInventoryRow(item);
        tbody.appendChild(row);
    });
}

function createInventoryRow(item) {
    const row = document.createElement('tr');

    const statusClass = getStatusClass(item.current_stock, item.min_stock_level);
    const statusText = getStatusText(item.current_stock, item.min_stock_level);

    row.innerHTML = `
        <td>
            <div class="product-info">
                <strong>${item.name}</strong>
                <small>${item.barcode || 'No barcode'}</small>
            </div>
        </td>
        <td class="stock-quantity">${item.current_stock}</td>
        <td>${item.min_stock_level}</td>
        <td><span class="status-badge ${statusClass}">${statusText}</span></td>
        <td>${formatDate(item.last_updated)}</td>
        <td>
            <div class="action-buttons">
                <button class="btn-small" onclick="adjustStock(${item.id}, '${item.name}', ${item.current_stock})">
                    <i class="fas fa-edit"></i> Adjust
                </button>
                <button class="btn-small secondary" onclick="viewHistory(${item.id}, '${item.name}')">
                    <i class="fas fa-history"></i> History
                </button>
            </div>
        </td>
    `;

    return row;
}

function getStatusClass(current, min) {
    if (current === 0) return 'danger';
    if (current <= min) return 'warning';
    return 'success';
}

function getStatusText(current, min) {
    if (current === 0) return 'Out of Stock';
    if (current <= min) return 'Low Stock';
    return 'In Stock';
}

function updateStats(stats) {
    document.getElementById('total-products').textContent = stats.total_products;
    document.getElementById('low-stock-count').textContent = stats.low_stock;
    document.getElementById('out-of-stock-count').textContent = stats.out_of_stock;
    document.getElementById('in-stock-count').textContent = stats.in_stock;
}

function filterInventory() {
    const searchTerm = document.getElementById('inventory-search').value.toLowerCase();
    const statusFilter = document.getElementById('status-filter').value;
    const rows = document.querySelectorAll('#inventory-tbody tr');

    rows.forEach(row => {
        const productName = row.querySelector('.product-info strong').textContent.toLowerCase();
        const statusBadge = row.querySelector('.status-badge').textContent.toLowerCase();

        const matchesSearch = productName.includes(searchTerm);
        const matchesStatus = !statusFilter ||
            (statusFilter === 'low-stock' && statusBadge === 'low stock') ||
            (statusFilter === 'out-of-stock' && statusBadge === 'out of stock') ||
            (statusFilter === 'in-stock' && statusBadge === 'in stock');

        row.style.display = matchesSearch && matchesStatus ? '' : 'none';
    });
}

function showStockModal(productId = null, productName = '', currentStock = 0) {
    const modal = document.getElementById('stock-modal');
    const productInfo = document.getElementById('stock-product-info');

    if (productId) {
        productInfo.innerHTML = `
            <h3>${productName}</h3>
            <p>Current Stock: ${currentStock}</p>
        `;
        document.getElementById('stock-form').dataset.productId = productId;
    } else {
        // Add stock mode - would need product selection
        productInfo.innerHTML = '<p>Select a product to add stock</p>';
    }

    modal.classList.remove('hidden');
    updateQuantityHelp();
}

function adjustStock(productId, productName, currentStock) {
    showStockModal(productId, productName, currentStock);
}

function updateQuantityHelp() {
    const type = document.getElementById('adjustment-type').value;
    const help = document.getElementById('quantity-help');

    switch(type) {
        case 'in':
            help.textContent = 'Enter the quantity to add to current stock';
            break;
        case 'out':
            help.textContent = 'Enter the quantity to remove from current stock';
            break;
        case 'adjustment':
            help.textContent = 'Enter the new total quantity';
            break;
    }
}

async function saveStockAdjustment() {
    const form = document.getElementById('stock-form');
    const productId = form.dataset.productId;

    if (!productId) {
        showError('No product selected');
        return;
    }

    const adjustmentType = document.getElementById('adjustment-type').value;
    const quantity = parseInt(document.getElementById('quantity').value);
    const reason = document.getElementById('reason').value;

    if (!quantity || quantity < 0) {
        showError('Please enter a valid quantity');
        return;
    }

    try {
        const response = await fetch('/api/inventory/adjust', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                product_id: productId,
                adjustment_type: adjustmentType,
                quantity: quantity,
                reason: reason
            })
        });

        const data = await response.json();

        if (data.success) {
            showSuccess('Stock adjusted successfully');
            closeModals();
            loadInventory();
        } else {
            showError(data.message || 'Failed to adjust stock');
        }
    } catch (error) {
        console.error('Error adjusting stock:', error);
        showError('Error adjusting stock');
    }
}

function viewHistory(productId, productName) {
    const modal = document.getElementById('history-modal');
    const productInfo = document.getElementById('history-product-info');

    productInfo.innerHTML = `<h3>Transaction History - ${productName}</h3>`;

    loadTransactionHistory(productId);
    modal.classList.remove('hidden');
}

async function loadTransactionHistory(productId) {
    try {
        const response = await fetch(`/api/inventory/history/${productId}`);
        const data = await response.json();

        if (data.success) {
            displayTransactionHistory(data.transactions);
        } else {
            showError('Failed to load transaction history');
        }
    } catch (error) {
        console.error('Error loading transaction history:', error);
        showError('Error loading transaction history');
    }
}

function displayTransactionHistory(transactions) {
    const tbody = document.getElementById('history-tbody');
    tbody.innerHTML = '';

    if (transactions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="no-data">No transactions found</td></tr>';
        return;
    }

    transactions.forEach(transaction => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${formatDate(transaction.created_at)}</td>
            <td><span class="transaction-type ${transaction.transaction_type}">${transaction.transaction_type}</span></td>
            <td>${transaction.quantity}</td>
            <td>${transaction.reason || 'No reason provided'}</td>
        `;
        tbody.appendChild(row);
    });
}

function closeModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.add('hidden');
    });

    // Reset forms
    document.getElementById('stock-form').reset();
    document.getElementById('stock-form').removeAttribute('data-product-id');
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
}

function showError(message) {
    // Simple error display - could be enhanced with a toast notification
    alert('Error: ' + message);
}

function showSuccess(message) {
    // Simple success display - could be enhanced with a toast notification
    alert('Success: ' + message);
}