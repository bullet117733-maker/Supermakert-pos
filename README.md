# Supermarket POS System

A comprehensive, production-ready Point of Sale (POS) system for supermarkets built with Flask, SQLAlchemy, and modern web technologies. Includes inventory management, customer tracking, sales analytics, and thermal receipt printing.

## Repository

[GitHub Repository](https://github.com/bullet117733-maker/Supermakert-pos)

## ✨ Features

### 🛒 POS Operations
- **Product Search & Selection** - Quick product lookup with barcode support
- **Shopping Cart Management** - Add/remove items, adjust quantities
- **Multiple Payment Methods** - Cash, card, check support
- **Change Calculation** - Automatic change computation
- **Receipt Generation** - Print thermal receipts with transaction details

### 📦 Inventory Management
- **Real-time Stock Tracking** - Live inventory levels
- **Low Stock Alerts** - Automatic notifications for low inventory
- **Stock Adjustments** - Manual inventory corrections
- **Transaction History** - Complete audit trail of all inventory changes
- **Multi-location Support** - Track inventory across locations

### 👥 Customer Management
- **Customer Database** - Store and manage customer information
- **Loyalty Program** - Points-based rewards system
- **Purchase History** - Track customer transaction history
- **Customer Analytics** - Spending patterns and insights

### 📊 Reports & Analytics
- **Sales Reports** - Daily, weekly, monthly sales summaries
- **Product Analytics** - Best sellers and performance metrics
- **Inventory Status** - Stock level reports and alerts
- **Charts & Visualizations** - Interactive charts with Chart.js
- **Date Range Filtering** - Custom report date ranges

### 🎨 User Interface
- **Modern, Responsive Design** - Works on desktop and tablet
- **Professional Styling** - Clean, intuitive interface
- **Three-Panel POS Layout** - Optimized for quick transactions
- **Real-time Updates** - Immediate feedback on all actions

## 🛠️ Technology Stack

### Backend
- **Framework**: Flask 2.3.3
- **Database ORM**: SQLAlchemy 2.0
- **Database**: SQLite
- **API**: RESTful JSON API
- **Security**: Flask-CORS for cross-origin requests
- **Python**: 3.11+

### Frontend
- **HTML5**: Semantic markup
- **CSS3**: Modern responsive styling
- **JavaScript**: Vanilla JavaScript (no dependencies)
- **Charts**: Chart.js for data visualization
- **Icons**: Font Awesome 6.0

### Additional Tools
- **Thermal Printing**: Python-based receipt printer integration
- **Environment Management**: Python virtual environment with uv
- **Version Control**: Git

## 📋 Project Structure

```
supermarket/
├── backend/
│   ├── app.py                 # Flask application & API routes
│   ├── database.py            # SQLAlchemy models
│   ├── requirements.txt       # Python dependencies
│   └── instance/              # Database storage
├── frontend/
│   ├── index.html            # Main POS interface
│   ├── products.html         # Product management
│   ├── inventory.html        # Inventory management
│   ├── reports.html          # Reports & analytics
│   ├── customers.html        # Customer management
│   ├── static/
│   │   ├── css/
│   │   │   └── style.css    # Main stylesheet
│   │   └── js/
│   │       ├── pos.js       # POS system logic
│   │       ├── products.js  # Product management logic
│   │       ├── inventory.js # Inventory logic
│   │       ├── reports.js   # Reports logic
│   │       └── customers.js # Customer logic
├── printer/
│   ├── receipt_printer.py    # Thermal printer integration
│   └── receipt_template.html # Receipt HTML template
├── .gitignore               # Git ignore rules
├── README.md                # This file
└── run.bat                  # Easy startup script
```

## 🚀 Quick Start

### Prerequisites
- Windows 10 or later
- Python 3.11+
- Git (optional, for cloning)

### Installation

#### Step 1: Clone or Download
```bash
git clone https://github.com/yourusername/supermarket-pos.git
cd supermarket-pos
```

Or download as ZIP and extract.

#### Step 2: Install Python
**Option A: Using uv (Recommended)**
```bash
uv python install 3.11
uv venv
.venv\Scripts\activate
uv pip install -r backend/requirements.txt
```

**Option B: Using pip**
```bash
python -m venv venv
venv\Scripts\activate
pip install -r backend/requirements.txt
```

#### Step 3: Run the Application
```bash
uv run python backend/app.py
```

Or double-click `run.bat`

#### Step 4: Open in Browser
Navigate to `http://localhost:5000/`

## 📱 Default Page Routes

| URL | Purpose |
|-----|---------|
| `/` | Main POS interface |
| `/products` | Product management |
| `/inventory` | Inventory management |
| `/reports` | Sales reports & analytics |
| `/customers` | Customer management |

## 🔌 API Endpoints

### Products
- `GET /api/products` - Get all products
- `POST /api/products` - Add new product
- `PUT /api/products/<id>` - Update product
- `DELETE /api/products/<id>` - Delete product

### Sales
- `POST /api/sales` - Create new sale
- `GET /api/sales` - Get recent sales

### Inventory
- `GET /api/inventory` - Get inventory status
- `POST /api/inventory/adjust` - Adjust stock levels
- `GET /api/inventory/history/<product_id>` - Get transaction history

### Customers
- `GET /api/customers` - Get all customers
- `POST /api/customers` - Add new customer
- `GET /api/customers/<id>` - Get customer details
- `PUT /api/customers/<id>` - Update customer
- `DELETE /api/customers/<id>` - Delete customer
- `GET /api/customers/<id>/purchases` - Get purchase history

### Reports
- `GET /api/reports/sales` - Sales report
- `GET /api/reports/inventory` - Inventory report

## 🎯 Sample Data

The system comes with 10 pre-loaded products:
- Milk 1L (Dairy)
- Bread Loaf (Bakery)
- Apple (Fruits)
- Chicken Breast (Meat)
- Rice 2kg (Grains)
- Orange Juice (Beverages)
- Cheese 200g (Dairy)
- Banana (Fruits)
- Pasta 500g (Grains)
- Eggs 12-pack (Dairy)

## 💾 Database Schema

### Product Table
- `id`: Primary key
- `name`: Product name
- `barcode`: Product barcode
- `price`: Selling price
- `cost_price`: Cost price
- `category`: Product category
- `stock_quantity`: Current stock level
- `min_stock_level`: Reorder point
- `description`: Product description
- `created_at`: Timestamp
- `updated_at`: Timestamp

### Customer Table
- `id`: Primary key
- `name`: Customer name
- `email`: Email address
- `phone`: Phone number
- `address`: Customer address
- `loyalty_member`: Loyalty program status
- `loyalty_points`: Points balance
- `created_at`: Registration date

### Sale Table
- `id`: Primary key
- `customer_id`: Foreign key to Customer
- `total_amount`: Sale total
- `payment_method`: Payment type
- `created_at`: Sale timestamp

### SaleItem Table
- `id`: Primary key
- `sale_id`: Foreign key to Sale
- `product_id`: Foreign key to Product
- `quantity`: Items sold
- `unit_price`: Price per unit
- `total_price`: Item total

### InventoryTransaction Table
- `id`: Primary key
- `product_id`: Foreign key to Product
- `transaction_type`: in/out/adjustment
- `quantity`: Transaction amount
- `reason`: Transaction reason
- `created_at`: Transaction timestamp

## 🔧 Configuration

### Database
Database file is stored in `backend/instance/supermarket.db`

To reset database:
1. Stop the Flask server
2. Delete `backend/instance/supermarket.db`
3. Restart Flask (new database will be created)

### Flask Settings
Modify in `backend/app.py`:
```python
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///...'
app.config['DEBUG'] = True  # Change to False for production
```

## 🎨 Customization

### Colors & Branding
Edit CSS variables in `frontend/static/css/style.css`:
```css
:root {
    --primary-color: #2563eb;  /* Blue */
    --secondary-color: #64748b; /* Gray */
    --success-color: #10b981;   /* Green */
    ...
}
```

### Receipt Template
Customize receipt format in `printer/receipt_template.html`

## 📝 Usage Examples

### Adding a Product
1. Go to Products page (`/products`)
2. Click "Add Product"
3. Fill in product details
4. Click "Save Product"

### Processing a Sale
1. Go to main POS (`/`)
2. Search for products or select from categories
3. Click product cards to add to cart
4. Adjust quantities as needed
5. Select payment method
6. Enter amount tendered (or leave for exact change)
7. Click "Complete Sale"
8. Print receipt

### Adjusting Inventory
1. Go to Inventory page
2. Find product or search
3. Click "Adjust" button
4. Select adjustment type (In/Out/Adjustment)
5. Enter quantity
6. Add reason (optional)
7. Click "Save Changes"

### Viewing Reports
1. Go to Reports page
2. Select report type (Sales/Inventory/Products)
3. Choose date range
4. View charts and summaries
5. Export data if needed

## 🐛 Troubleshooting

### "Error loading products"
- Ensure Flask server is running: `uv run python backend/app.py`
- Check that you're accessing via `http://localhost:5000/` not file://
- Verify database file exists in `backend/instance/`

### Port Already in Use
- Change Flask port in `backend/app.py`
- Or find and kill process using port 5000

### JavaScript Not Loading
- Clear browser cache (Ctrl+Shift+Delete)
- Ensure all static files are in `frontend/static/`
- Check browser console for errors (F12)

### Database Issues
- Delete `backend/instance/supermarket.db` and restart
- Database will be recreated automatically
- Sample data will reload

## 📦 Dependencies

See `backend/requirements.txt`:
```
Flask==2.3.3
Flask-SQLAlchemy==3.0.5
Flask-CORS==4.0.0
SQLAlchemy==2.0.48
Werkzeug==2.3.7
python-dotenv==1.0.0
```

## 🚢 Deployment

### For Production Use

1. **Install Production Server**
   ```bash
   pip install gunicorn
   gunicorn -w 4 -b 0.0.0.0:5000 backend.app:app
   ```

2. **Use Environment Variables**
   ```bash
   FLASK_ENV=production
   DEBUG=False
   ```

3. **Set up Database Backup**
   - Regular backups of `supermarket.db`
   - Consider migrating to PostgreSQL for multi-user

4. **Enable HTTPS**
   - Use reverse proxy (nginx)
   - Install SSL certificate

5. **Setup Monitoring**
   - Log application errors
   - Monitor system performance
   - Track transaction logs

## 📄 License

This project is open source and available under the MIT License.

## 💡 Contributing

Contributions are welcome! Please feel free to:
- Submit bugs and feature requests
- Fork and submit pull requests
- Improve documentation

## 📞 Support

For issues, questions, or suggestions:
- Open an Issue on GitHub
- Check documentation
- Review API endpoints

## 🎓 Learning Resources

- [Flask Documentation](https://flask.palletsprojects.com/)
- [SQLAlchemy ORM](https://docs.sqlalchemy.org/)
- [JavaScript Guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/)
- [Chart.js Documentation](https://www.chartjs.org/)

## 📈 Future Enhancements

- [ ] Multi-location support
- [ ] Advanced analytics
- [ ] Mobile app
- [ ] Email receipts
- [ ] SMS notifications
- [ ] User authentication & roles
- [ ] Advanced reporting with exports
- [ ] Barcode scanning integration
- [ ] Weight scale integration
- [ ] Multi-language support

---

**Made with ❤️ for supermarket operations**

Last Updated: March 17, 2026
Version: 1.0.0
│   ├── app.py        # Main Flask application
│   ├── database.py   # SQLAlchemy models
│   └── requirements.txt
├── frontend/         # HTML/CSS/JS frontend
│   ├── index.html    # Main POS interface
│   ├── products.html # Product management
│   ├── inventory.html# Inventory management
│   ├── reports.html  # Reports & analytics
│   ├── customers.html# Customer management
│   ├── css/style.css # Styling
│   └── js/           # JavaScript files
├── printer/          # Thermal printer integration
└── run.bat          # Easy startup script
```

## API Endpoints

- `GET /api/products` - Get all products
- `POST /api/products` - Add new product
- `PUT /api/products/<id>` - Update product
- `DELETE /api/products/<id>` - Delete product
- `POST /api/sales` - Create new sale
- `GET /api/inventory` - Get inventory status
- `POST /api/inventory/adjust` - Adjust stock levels
- `GET /api/customers` - Get all customers
- `GET /api/reports/sales` - Sales reports

## Troubleshooting

**"Error loading products"**
- Make sure the backend server is running
- Open the app via `http://localhost:5000/`, not by opening HTML files directly
- Check that Python and dependencies are installed

**"Python not found"**
- Install Python from Microsoft Store or python.org
- Make sure Python is added to PATH

**Database issues**
- The database is created automatically in `backend/instance/supermarket.db`
- Sample products are added automatically on first run</content>
<parameter name="filePath">c:\Users\Bullet\OneDrive\supermakert\README.md