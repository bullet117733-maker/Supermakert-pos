// Customer Management JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize customer management
    loadCustomers();
    setupEventListeners();
});

function setupEventListeners() {
    // Search functionality
    document.getElementById('customer-search').addEventListener('input', filterCustomers);
    document.getElementById('search-btn').addEventListener('click', filterCustomers);

    // Status filter
    document.getElementById('status-filter').addEventListener('change', filterCustomers);

    // Add customer button
    document.getElementById('add-customer-btn').addEventListener('click', () => {
        showCustomerModal();
    });

    // Modal close buttons
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', closeModals);
    });

    // Customer form submission
    document.getElementById('save-customer-btn').addEventListener('click', saveCustomer);

    // Edit customer button
    document.getElementById('edit-customer-btn').addEventListener('click', editCustomer);
}

async function loadCustomers() {
    try {
        const response = await fetch('/api/customers');
        const customers = await response.json();

        displayCustomers(customers);
        updateCustomerStats(customers);
    } catch (error) {
        console.error('Error loading customers:', error);
        showError('Failed to load customers');
    }
}

function displayCustomers(customers) {
    const tbody = document.getElementById('customers-tbody');
    tbody.innerHTML = '';

    if (customers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="no-data">No customers found</td></tr>';
        return;
    }

    customers.forEach(customer => {
        const row = createCustomerRow(customer);
        tbody.appendChild(row);
    });
}

function createCustomerRow(customer) {
    const row = document.createElement('tr');

    const lastVisit = customer.last_visit ? formatDate(customer.last_visit) : 'Never';
    const loyaltyIcon = customer.loyalty_member ? '<i class="fas fa-star text-warning"></i>' : '';

    row.innerHTML = `
        <td>
            <div class="customer-info">
                <strong>${customer.name}</strong>
                ${loyaltyIcon}
            </div>
        </td>
        <td>${customer.email || 'N/A'}</td>
        <td>${customer.phone || 'N/A'}</td>
        <td>${customer.loyalty_points || 0}</td>
        <td>$${customer.total_spent ? customer.total_spent.toFixed(2) : '0.00'}</td>
        <td>${lastVisit}</td>
        <td>
            <div class="action-buttons">
                <button class="btn-small" onclick="viewCustomerDetails(${customer.id})">
                    <i class="fas fa-eye"></i> View
                </button>
                <button class="btn-small" onclick="editCustomerData(${customer.id})">
                    <i class="fas fa-edit"></i> Edit
                </button>
            </div>
        </td>
    `;

    return row;
}

function updateCustomerStats(customers) {
    const totalCustomers = customers.length;
    const loyaltyMembers = customers.filter(c => c.loyalty_member).length;
    const activeCustomers = customers.filter(c => {
        if (!c.last_visit) return false;
        const lastVisit = new Date(c.last_visit);
        const oneMonthAgo = new Date();
        oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
        return lastVisit >= oneMonthAgo;
    }).length;

    const totalSpent = customers.reduce((sum, c) => sum + (c.total_spent || 0), 0);
    const avgSpend = totalCustomers > 0 ? totalSpent / totalCustomers : 0;

    document.getElementById('total-customers').textContent = totalCustomers;
    document.getElementById('loyalty-members').textContent = loyaltyMembers;
    document.getElementById('active-customers').textContent = activeCustomers;
    document.getElementById('avg-spend').textContent = `$${avgSpend.toFixed(2)}`;
}

function filterCustomers() {
    const searchTerm = document.getElementById('customer-search').value.toLowerCase();
    const statusFilter = document.getElementById('status-filter').value;
    const rows = document.querySelectorAll('#customers-tbody tr');

    rows.forEach(row => {
        const customerName = row.querySelector('.customer-info strong').textContent.toLowerCase();
        const customerEmail = row.cells[1].textContent.toLowerCase();
        const hasLoyaltyStar = row.querySelector('.fa-star') !== null;

        const matchesSearch = customerName.includes(searchTerm) || customerEmail.includes(searchTerm);
        const matchesStatus = !statusFilter ||
            (statusFilter === 'loyalty' && hasLoyaltyStar) ||
            (statusFilter === 'active' && row.cells[5].textContent !== 'Never') ||
            (statusFilter === 'inactive' && row.cells[5].textContent === 'Never');

        row.style.display = matchesSearch && matchesStatus ? '' : 'none';
    });
}

function showCustomerModal(customerId = null) {
    const modal = document.getElementById('customer-modal');
    const form = document.getElementById('customer-form');
    const title = document.getElementById('modal-title');

    if (customerId) {
        title.textContent = 'Edit Customer';
        loadCustomerData(customerId);
    } else {
        title.textContent = 'Add Customer';
        form.reset();
        form.removeAttribute('data-customer-id');
    }

    modal.classList.remove('hidden');
}

async function loadCustomerData(customerId) {
    try {
        const response = await fetch(`/api/customers/${customerId}`);
        const customer = await response.json();

        document.getElementById('customer-name').value = customer.name;
        document.getElementById('customer-email').value = customer.email || '';
        document.getElementById('customer-phone').value = customer.phone || '';
        document.getElementById('customer-address').value = customer.address || '';
        document.getElementById('loyalty-member').checked = customer.loyalty_member || false;

        document.getElementById('customer-form').setAttribute('data-customer-id', customerId);
    } catch (error) {
        console.error('Error loading customer data:', error);
        showError('Failed to load customer data');
    }
}

async function saveCustomer() {
    const form = document.getElementById('customer-form');
    const customerId = form.getAttribute('data-customer-id');

    const customerData = {
        name: document.getElementById('customer-name').value,
        email: document.getElementById('customer-email').value,
        phone: document.getElementById('customer-phone').value,
        address: document.getElementById('customer-address').value,
        loyalty_member: document.getElementById('loyalty-member').checked
    };

    if (!customerData.name.trim()) {
        showError('Customer name is required');
        return;
    }

    try {
        const url = customerId ? `/api/customers/${customerId}` : '/api/customers';
        const method = customerId ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(customerData)
        });

        const result = await response.json();

        if (response.ok) {
            showSuccess(customerId ? 'Customer updated successfully' : 'Customer added successfully');
            closeModals();
            loadCustomers();
        } else {
            showError(result.message || 'Failed to save customer');
        }
    } catch (error) {
        console.error('Error saving customer:', error);
        showError('Error saving customer');
    }
}

function editCustomerData(customerId) {
    closeModals();
    showCustomerModal(customerId);
}

function viewCustomerDetails(customerId) {
    loadCustomerDetails(customerId);
    document.getElementById('details-modal').classList.remove('hidden');
}

async function loadCustomerDetails(customerId) {
    try {
        // Load customer info
        const customerResponse = await fetch(`/api/customers/${customerId}`);
        const customer = await customerResponse.json();

        // Load purchase history
        const historyResponse = await fetch(`/api/customers/${customerId}/purchases`);
        const purchases = await historyResponse.json();

        displayCustomerDetails(customer, purchases);
    } catch (error) {
        console.error('Error loading customer details:', error);
        showError('Failed to load customer details');
    }
}

function displayCustomerDetails(customer, purchases) {
    const detailsDiv = document.getElementById('customer-details');
    const loyaltyIcon = customer.loyalty_member ? '<i class="fas fa-star text-warning"></i>' : '';

    detailsDiv.innerHTML = `
        <div class="customer-profile">
            <h3>${customer.name} ${loyaltyIcon}</h3>
            <div class="profile-info">
                <p><strong>Email:</strong> ${customer.email || 'N/A'}</p>
                <p><strong>Phone:</strong> ${customer.phone || 'N/A'}</p>
                <p><strong>Address:</strong> ${customer.address || 'N/A'}</p>
                <p><strong>Loyalty Points:</strong> ${customer.loyalty_points || 0}</p>
                <p><strong>Total Spent:</strong> $${customer.total_spent ? customer.total_spent.toFixed(2) : '0.00'}</p>
                <p><strong>Last Visit:</strong> ${customer.last_visit ? formatDate(customer.last_visit) : 'Never'}</p>
                <p><strong>Member Since:</strong> ${formatDate(customer.created_at)}</p>
            </div>
        </div>
    `;

    // Display purchase history
    const tbody = document.getElementById('purchase-tbody');
    tbody.innerHTML = '';

    if (purchases.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="no-data">No purchase history</td></tr>';
        return;
    }

    purchases.forEach(purchase => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${formatDate(purchase.created_at)}</td>
            <td>${purchase.items_count}</td>
            <td>$${purchase.total_amount.toFixed(2)}</td>
            <td>${purchase.points_earned || 0}</td>
        `;
        tbody.appendChild(row);
    });
}

function editCustomer() {
    const customerDetails = document.getElementById('customer-details');
    const customerName = customerDetails.querySelector('h3').textContent.split(' ')[0]; // Get name before loyalty icon

    // Find customer ID from the details (this is a bit hacky, but works)
    const rows = document.querySelectorAll('#customers-tbody tr');
    let customerId = null;

    rows.forEach(row => {
        if (row.querySelector('.customer-info strong').textContent === customerName) {
            const viewBtn = row.querySelector('button[onclick*="viewCustomerDetails"]');
            if (viewBtn) {
                const onclickAttr = viewBtn.getAttribute('onclick');
                customerId = onclickAttr.match(/\d+/)[0];
            }
        }
    });

    if (customerId) {
        closeModals();
        showCustomerModal(customerId);
    }
}

function closeModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.add('hidden');
    });

    // Reset forms
    document.getElementById('customer-form').reset();
    document.getElementById('customer-form').removeAttribute('data-customer-id');
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
}

function showError(message) {
    alert('Error: ' + message);
}

function showSuccess(message) {
    alert('Success: ' + message);
}