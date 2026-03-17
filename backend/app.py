from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
from database import db, Product, Customer, Sale, SaleItem, InventoryTransaction
import os
from datetime import datetime

app = Flask(__name__,
            template_folder='../frontend',
            static_folder='../frontend/static')
CORS(app)

# Database configuration
import os
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'instance', 'supermarket.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)

# Create database tables and add sample data
with app.app_context():
    db.create_all()

    # Add sample products if none exist
    if Product.query.count() == 0:
        sample_products = [
            Product(name="Milk 1L", barcode="123456789012", price=2.99, category="Dairy", stock_quantity=50, min_stock_level=10),
            Product(name="Bread Loaf", barcode="123456789013", price=3.49, category="Bakery", stock_quantity=30, min_stock_level=5),
            Product(name="Apple (kg)", barcode="123456789014", price=4.99, category="Fruits", stock_quantity=25, min_stock_level=8),
            Product(name="Chicken Breast 500g", barcode="123456789015", price=8.99, category="Meat", stock_quantity=20, min_stock_level=5),
            Product(name="Rice 2kg", barcode="123456789016", price=5.99, category="Grains", stock_quantity=40, min_stock_level=10),
            Product(name="Orange Juice 1L", barcode="123456789017", price=3.99, category="Beverages", stock_quantity=35, min_stock_level=7),
            Product(name="Cheese 200g", barcode="123456789018", price=6.49, category="Dairy", stock_quantity=15, min_stock_level=3),
            Product(name="Banana (kg)", barcode="123456789019", price=2.49, category="Fruits", stock_quantity=60, min_stock_level=15),
            Product(name="Pasta 500g", barcode="123456789020", price=2.29, category="Grains", stock_quantity=45, min_stock_level=8),
            Product(name="Eggs 12-pack", barcode="123456789021", price=4.99, category="Dairy", stock_quantity=28, min_stock_level=6),
        ]
        db.session.add_all(sample_products)
        db.session.commit()

# Routes for serving frontend
@app.route('/')
def index():
    return render_template('index.html')

@app.route('/products')
def products():
    return render_template('products.html')

@app.route('/inventory')
def inventory():
    return render_template('inventory.html')

@app.route('/reports')
def reports():
    return render_template('reports.html')

@app.route('/customers')
def customers():
    return render_template('customers.html')

# API Routes

# Products
@app.route('/api/products', methods=['GET'])
def get_products():
    products = Product.query.all()
    return jsonify([{
        'id': p.id,
        'name': p.name,
        'barcode': p.barcode,
        'price': p.price,
        'category': p.category,
        'stock_quantity': p.stock_quantity,
        'min_stock_level': p.min_stock_level
    } for p in products])

@app.route('/api/products', methods=['POST'])
def add_product():
    data = request.json
    product = Product(
        name=data['name'],
        barcode=data.get('barcode'),
        price=data['price'],
        category=data.get('category'),
        stock_quantity=data.get('stock_quantity', 0),
        min_stock_level=data.get('min_stock_level', 5)
    )
    db.session.add(product)
    db.session.commit()
    return jsonify({'message': 'Product added successfully', 'id': product.id})

@app.route('/api/products/<int:id>', methods=['PUT'])
def update_product(id):
    product = Product.query.get_or_404(id)
    data = request.json
    for key, value in data.items():
        setattr(product, key, value)
    db.session.commit()
    return jsonify({'message': 'Product updated successfully'})

@app.route('/api/products/<int:id>', methods=['DELETE'])
def delete_product(id):
    product = Product.query.get_or_404(id)
    db.session.delete(product)
    db.session.commit()
    return jsonify({'message': 'Product deleted successfully'})

# Sales
@app.route('/api/sales', methods=['POST'])
def create_sale():
    data = request.json
    sale = Sale(
        customer_id=data.get('customer_id'),
        total_amount=data['total_amount'],
        payment_method=data.get('payment_method', 'cash')
    )
    db.session.add(sale)
    db.session.flush()  # Get sale.id

    # Add sale items
    for item in data['items']:
        sale_item = SaleItem(
            sale_id=sale.id,
            product_id=item['product_id'],
            quantity=item['quantity'],
            unit_price=item['unit_price'],
            total_price=item['total_price']
        )
        db.session.add(sale_item)

        # Update product stock
        product = Product.query.get(item['product_id'])
        if product:
            product.stock_quantity -= item['quantity']

    db.session.commit()
    return jsonify({'message': 'Sale created successfully', 'sale_id': sale.id})

@app.route('/api/sales', methods=['GET'])
def get_sales():
    sales = Sale.query.order_by(Sale.created_at.desc()).limit(100).all()
    return jsonify([{
        'id': s.id,
        'customer_id': s.customer_id,
        'total_amount': s.total_amount,
        'payment_method': s.payment_method,
        'created_at': s.created_at.isoformat(),
        'items': [{
            'product_name': item.product.name,
            'quantity': item.quantity,
            'unit_price': item.unit_price,
            'total_price': item.total_price
        } for item in s.items]
    } for s in sales])

# Inventory
@app.route('/api/inventory/transactions', methods=['POST'])
def add_inventory_transaction():
    data = request.json
    transaction = InventoryTransaction(
        product_id=data['product_id'],
        transaction_type=data['transaction_type'],
        quantity=data['quantity'],
        reason=data.get('reason')
    )
    db.session.add(transaction)

    # Update product stock
    product = Product.query.get(data['product_id'])
    if data['transaction_type'] == 'in':
        product.stock_quantity += data['quantity']
    elif data['transaction_type'] == 'out':
        product.stock_quantity -= data['quantity']
    elif data['transaction_type'] == 'adjustment':
        product.stock_quantity = data['quantity']

    db.session.commit()
    return jsonify({'message': 'Inventory transaction recorded'})

# Get current inventory with stats
@app.route('/api/inventory', methods=['GET'])
def get_inventory():
    products = Product.query.all()

    inventory_data = []
    stats = {
        'total_products': len(products),
        'low_stock': 0,
        'out_of_stock': 0,
        'in_stock': 0
    }

    for product in products:
        # Determine status
        if product.stock_quantity == 0:
            status = 'out_of_stock'
            stats['out_of_stock'] += 1
        elif product.stock_quantity <= product.min_stock_level:
            status = 'low_stock'
            stats['low_stock'] += 1
        else:
            status = 'in_stock'
            stats['in_stock'] += 1

        inventory_data.append({
            'id': product.id,
            'name': product.name,
            'barcode': product.barcode,
            'current_stock': product.stock_quantity,
            'min_stock_level': product.min_stock_level,
            'status': status,
            'last_updated': product.updated_at.isoformat() if product.updated_at else None
        })

    return jsonify({
        'success': True,
        'inventory': inventory_data,
        'stats': stats
    })

# Adjust stock
@app.route('/api/inventory/adjust', methods=['POST'])
def adjust_stock():
    data = request.json

    if not all(k in data for k in ['product_id', 'adjustment_type', 'quantity']):
        return jsonify({'success': False, 'message': 'Missing required fields'}), 400

    product = Product.query.get_or_404(data['product_id'])

    # Create transaction record
    transaction = InventoryTransaction(
        product_id=data['product_id'],
        transaction_type=data['adjustment_type'],
        quantity=data['quantity'],
        reason=data.get('reason', '')
    )
    db.session.add(transaction)

    # Update product stock based on adjustment type
    if data['adjustment_type'] == 'in':
        product.stock_quantity += data['quantity']
    elif data['adjustment_type'] == 'out':
        if product.stock_quantity < data['quantity']:
            return jsonify({'success': False, 'message': 'Insufficient stock'}), 400
        product.stock_quantity -= data['quantity']
    elif data['adjustment_type'] == 'adjustment':
        product.stock_quantity = data['quantity']

    # Update product's last updated timestamp
    product.updated_at = datetime.utcnow()

    db.session.commit()

    return jsonify({
        'success': True,
        'message': 'Stock adjusted successfully',
        'new_stock': product.stock_quantity
    })

# Get transaction history for a product
@app.route('/api/inventory/history/<int:product_id>', methods=['GET'])
def get_inventory_history(product_id):
    transactions = InventoryTransaction.query.filter_by(product_id=product_id)\
        .order_by(InventoryTransaction.created_at.desc()).all()

    return jsonify({
        'success': True,
        'transactions': [{
            'id': t.id,
            'transaction_type': t.transaction_type,
            'quantity': t.quantity,
            'reason': t.reason,
            'created_at': t.created_at.isoformat()
        } for t in transactions]
    })

# Reports
@app.route('/api/reports/sales', methods=['GET'])
def sales_report():
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')

    query = Sale.query
    if start_date:
        query = query.filter(Sale.created_at >= start_date)
    if end_date:
        query = query.filter(Sale.created_at <= end_date)

    sales = query.all()
    total_sales = sum(s.total_amount for s in sales)
    total_transactions = len(sales)

    return jsonify({
        'total_sales': total_sales,
        'total_transactions': total_transactions,
        'average_sale': total_sales / total_transactions if total_transactions > 0 else 0,
        'sales': [{
            'date': s.created_at.strftime('%Y-%m-%d'),
            'amount': s.total_amount
        } for s in sales]
    })

@app.route('/api/reports/inventory', methods=['GET'])
def inventory_report():
    products = Product.query.all()
    low_stock = [p for p in products if p.stock_quantity <= p.min_stock_level]
    out_of_stock = [p for p in products if p.stock_quantity == 0]

    return jsonify({
        'total_products': len(products),
        'low_stock_count': len(low_stock),
        'out_of_stock_count': len(out_of_stock),
        'low_stock_products': [{
            'id': p.id,
            'name': p.name,
            'stock_quantity': p.stock_quantity,
            'min_stock_level': p.min_stock_level
        } for p in low_stock]
    })

# Customers
@app.route('/api/customers', methods=['GET'])
def get_customers():
    customers = Customer.query.all()

    # Calculate total spent and last visit for each customer
    customer_data = []
    for customer in customers:
        total_spent = sum(sale.total_amount for sale in customer.sales) if customer.sales else 0
        last_visit = max((sale.created_at for sale in customer.sales), default=None) if customer.sales else None

        customer_data.append({
            'id': customer.id,
            'name': customer.name,
            'email': customer.email,
            'phone': customer.phone,
            'address': customer.address,
            'loyalty_member': customer.loyalty_member,
            'loyalty_points': customer.loyalty_points,
            'total_spent': total_spent,
            'last_visit': last_visit.isoformat() if last_visit else None,
            'created_at': customer.created_at.isoformat()
        })

    return jsonify(customer_data)

@app.route('/api/customers', methods=['POST'])
def add_customer():
    data = request.json

    # Check if email already exists
    if data.get('email') and Customer.query.filter_by(email=data['email']).first():
        return jsonify({'message': 'Email already exists'}), 400

    customer = Customer(
        name=data['name'],
        email=data.get('email'),
        phone=data.get('phone'),
        address=data.get('address'),
        loyalty_member=data.get('loyalty_member', False)
    )
    db.session.add(customer)
    db.session.commit()
    return jsonify({'message': 'Customer added successfully', 'id': customer.id})

@app.route('/api/customers/<int:id>', methods=['GET'])
def get_customer(id):
    customer = Customer.query.get_or_404(id)

    # Calculate additional stats
    total_spent = sum(sale.total_amount for sale in customer.sales) if customer.sales else 0
    last_visit = max((sale.created_at for sale in customer.sales), default=None) if customer.sales else None

    return jsonify({
        'id': customer.id,
        'name': customer.name,
        'email': customer.email,
        'phone': customer.phone,
        'address': customer.address,
        'loyalty_member': customer.loyalty_member,
        'loyalty_points': customer.loyalty_points,
        'total_spent': total_spent,
        'last_visit': last_visit.isoformat() if last_visit else None,
        'created_at': customer.created_at.isoformat()
    })

@app.route('/api/customers/<int:id>', methods=['PUT'])
def update_customer(id):
    customer = Customer.query.get_or_404(id)
    data = request.json

    # Check if email is being changed and if it already exists
    if data.get('email') and data['email'] != customer.email:
        if Customer.query.filter_by(email=data['email']).first():
            return jsonify({'message': 'Email already exists'}), 400

    for key, value in data.items():
        if hasattr(customer, key):
            setattr(customer, key, value)

    db.session.commit()
    return jsonify({'message': 'Customer updated successfully'})

@app.route('/api/customers/<int:id>', methods=['DELETE'])
def delete_customer(id):
    customer = Customer.query.get_or_404(id)
    db.session.delete(customer)
    db.session.commit()
    return jsonify({'message': 'Customer deleted successfully'})

@app.route('/api/customers/<int:id>/purchases', methods=['GET'])
def get_customer_purchases(id):
    customer = Customer.query.get_or_404(id)
    purchases = customer.sales

    return jsonify([{
        'id': sale.id,
        'created_at': sale.created_at.isoformat(),
        'total_amount': sale.total_amount,
        'payment_method': sale.payment_method,
        'items_count': len(sale.items),
        'points_earned': 0  # Could implement loyalty points system
    } for sale in purchases])

if __name__ == '__main__':
    app.run(debug=True)