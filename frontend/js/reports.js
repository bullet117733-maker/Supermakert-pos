// Reports JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize reports
    initializeDateFilters();
    setupEventListeners();
    loadReports();
});

function setupEventListeners() {
    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', switchTab);
    });

    // Filter buttons
    document.getElementById('apply-filters').addEventListener('click', applyFilters);
    document.getElementById('reset-filters').addEventListener('click', resetFilters);

    // Export button
    document.getElementById('export-btn').addEventListener('click', exportReports);
}

function initializeDateFilters() {
    const today = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(today.getDate() - 30);

    document.getElementById('start-date').value = thirtyDaysAgo.toISOString().split('T')[0];
    document.getElementById('end-date').value = today.toISOString().split('T')[0];
}

function switchTab(e) {
    const tabName = e.target.dataset.tab;

    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');

    // Update tab content
    document.querySelectorAll('.report-tab').forEach(tab => tab.classList.remove('active'));
    document.getElementById(tabName + '-tab').classList.add('active');

    // Load tab-specific data
    loadTabData(tabName);
}

async function loadReports() {
    await loadSalesReport();
    await loadInventoryReport();
    await loadProductPerformance();
}

async function applyFilters() {
    const startDate = document.getElementById('start-date').value;
    const endDate = document.getElementById('end-date').value;

    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
        showError('Start date cannot be after end date');
        return;
    }

    loadReports();
}

function resetFilters() {
    initializeDateFilters();
    loadReports();
}

async function loadSalesReport() {
    try {
        const startDate = document.getElementById('start-date').value;
        const endDate = document.getElementById('end-date').value;

        const params = new URLSearchParams();
        if (startDate) params.append('start_date', startDate);
        if (endDate) params.append('end_date', endDate);

        const response = await fetch(`/api/reports/sales?${params}`);
        const data = await response.json();

        updateSalesSummary(data);
        displaySalesTable(data.sales);
        createSalesChart(data.sales);
    } catch (error) {
        console.error('Error loading sales report:', error);
        showError('Failed to load sales report');
    }
}

function updateSalesSummary(data) {
    document.getElementById('total-sales').textContent = `$${data.total_sales.toFixed(2)}`;
    document.getElementById('total-transactions').textContent = data.total_transactions;
    document.getElementById('average-sale').textContent = `$${data.average_sale.toFixed(2)}`;
}

function displaySalesTable(sales) {
    const tbody = document.getElementById('sales-tbody');
    tbody.innerHTML = '';

    if (sales.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="no-data">No sales data found</td></tr>';
        return;
    }

    sales.forEach(sale => {
        const row = document.createElement('tr');
        const date = new Date(sale.date).toLocaleDateString();

        row.innerHTML = `
            <td>${date}</td>
            <td>${sale.items ? sale.items.length : 'N/A'}</td>
            <td>$${sale.amount.toFixed(2)}</td>
            <td>${sale.payment_method || 'N/A'}</td>
        `;
        tbody.appendChild(row);
    });
}

function createSalesChart(sales) {
    const ctx = document.getElementById('sales-chart').getContext('2d');

    // Group sales by date
    const salesByDate = {};
    sales.forEach(sale => {
        const date = sale.date;
        salesByDate[date] = (salesByDate[date] || 0) + sale.amount;
    });

    const labels = Object.keys(salesByDate).sort();
    const data = labels.map(date => salesByDate[date]);

    if (window.salesChart) {
        window.salesChart.destroy();
    }

    window.salesChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Daily Sales',
                data: data,
                borderColor: '#4CAF50',
                backgroundColor: 'rgba(76, 175, 80, 0.1)',
                tension: 0.1
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + value.toFixed(2);
                        }
                    }
                }
            }
        }
    });
}

async function loadInventoryReport() {
    try {
        const response = await fetch('/api/reports/inventory');
        const data = await response.json();

        updateInventorySummary(data);
        displayLowStockTable(data.low_stock_products);
    } catch (error) {
        console.error('Error loading inventory report:', error);
        showError('Failed to load inventory report');
    }
}

function updateInventorySummary(data) {
    document.getElementById('total-products').textContent = data.total_products;
    document.getElementById('low-stock-items').textContent = data.low_stock_count;
    document.getElementById('out-of-stock-items').textContent = data.out_of_stock_count;
}

function displayLowStockTable(products) {
    const tbody = document.getElementById('low-stock-tbody');
    tbody.innerHTML = '';

    if (products.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="no-data">No low stock items</td></tr>';
        return;
    }

    products.forEach(product => {
        const row = document.createElement('tr');
        const status = product.stock_quantity === 0 ? 'Out of Stock' : 'Low Stock';
        const statusClass = product.stock_quantity === 0 ? 'danger' : 'warning';

        row.innerHTML = `
            <td>${product.name}</td>
            <td>${product.stock_quantity}</td>
            <td>${product.min_stock_level}</td>
            <td><span class="status-badge ${statusClass}">${status}</span></td>
        `;
        tbody.appendChild(row);
    });
}

async function loadProductPerformance() {
    try {
        // This would need a new API endpoint for product performance
        // For now, we'll show a placeholder
        const response = await fetch('/api/products');
        const products = await response.json();

        // Mock product performance data
        const performanceData = products.slice(0, 5).map(product => ({
            name: product.name,
            units_sold: Math.floor(Math.random() * 100) + 10,
            revenue: (Math.floor(Math.random() * 100) + 10) * product.price
        }));

        displayProductPerformance(performanceData);
        createProductsChart(performanceData);
    } catch (error) {
        console.error('Error loading product performance:', error);
        showError('Failed to load product performance');
    }
}

function displayProductPerformance(products) {
    const tbody = document.getElementById('products-tbody');
    tbody.innerHTML = '';

    if (products.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="no-data">No product data found</td></tr>';
        return;
    }

    const totalRevenue = products.reduce((sum, p) => sum + p.revenue, 0);

    products.forEach(product => {
        const row = document.createElement('tr');
        const percentage = totalRevenue > 0 ? ((product.revenue / totalRevenue) * 100).toFixed(1) : 0;

        row.innerHTML = `
            <td>${product.name}</td>
            <td>${product.units_sold}</td>
            <td>$${product.revenue.toFixed(2)}</td>
            <td>${percentage}%</td>
        `;
        tbody.appendChild(row);
    });
}

function createProductsChart(products) {
    const ctx = document.getElementById('products-chart').getContext('2d');

    const labels = products.map(p => p.name);
    const data = products.map(p => p.revenue);

    if (window.productsChart) {
        window.productsChart.destroy();
    }

    window.productsChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Revenue',
                data: data,
                backgroundColor: 'rgba(54, 162, 235, 0.5)',
                borderColor: 'rgba(54, 162, 235, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + value.toFixed(2);
                        }
                    }
                }
            }
        }
    });
}

function loadTabData(tabName) {
    switch(tabName) {
        case 'sales':
            loadSalesReport();
            break;
        case 'inventory':
            loadInventoryReport();
            break;
        case 'products':
            loadProductPerformance();
            break;
    }
}

function exportReports() {
    // Simple CSV export - could be enhanced
    const data = {
        sales: [],
        inventory: [],
        products: []
    };

    // Collect data from current tables
    const salesRows = document.querySelectorAll('#sales-tbody tr');
    salesRows.forEach(row => {
        const cells = row.querySelectorAll('td');
        if (cells.length >= 4) {
            data.sales.push({
                date: cells[0].textContent,
                items: cells[1].textContent,
                total: cells[2].textContent,
                payment: cells[3].textContent
            });
        }
    });

    // Create and download CSV
    let csv = 'Report Type,Data\n';

    data.sales.forEach(sale => {
        csv += `Sales,${sale.date},${sale.items},${sale.total},${sale.payment}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'supermarket_reports.csv';
    a.click();
    window.URL.revokeObjectURL(url);
}

function showError(message) {
    alert('Error: ' + message);
}