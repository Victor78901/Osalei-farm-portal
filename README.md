# Osalei Farm Portal

A modern e-commerce web application for fresh farm produce delivery. Built with Flask backend and responsive HTML/CSS/JavaScript frontend.

## Features

### Frontend
- **Product Catalog**: Browse fresh vegetables and fruits with categories
- **Shopping Cart**: Add/remove items with quantity controls
- **Checkout System**: Customer information collection and order review
- **Payment Integration**: Support for credit cards, bank transfers, and mobile money
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Local Storage**: Cart persists across page refreshes

### Backend API
- **Product Management**: `/api/products` - List all available products
- **Order Management**: `/api/orders` - Create and retrieve orders
- **Payment Processing**: `/api/payments/process` - Process payments
- **Health Check**: `/api/health` - Service status

### Database
- SQLite database with tables for:
  - Products
  - Orders
  - Order Items
  - Payments

## Installation

### Prerequisites
- Python 3.7+
- pip

### Setup

1. Navigate to the project directory:
```bash
cd "Osalei Farm Portal"
```

2. Create a virtual environment (optional but recommended):
```bash
python -m venv venv
venv\Scripts\activate  # On Windows
# or
source venv/bin/activate  # On Mac/Linux
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

## Running the Application

1. Start the Flask backend:
```bash
python app.py
```

2. Open your browser and navigate to:
```
http://127.0.0.1:5001
```

The application will automatically:
- Initialize the database with sample products
- Create necessary tables
- Populate with 12 fresh produce items

## Project Structure

```
Osalei Farm Portal/
├── app.py                          # Flask application and API endpoints
├── requirements.txt                # Python dependencies
├── osalei_farm.db                 # SQLite database (auto-created)
├── static/
│   ├── css/
│   │   └── style.css              # Styling for the portal
│   └── js/
│       └── script.js              # Frontend logic and cart management
└── templates/
    └── index.html                 # Main HTML template
```

## Available Products

The portal comes pre-loaded with:

**Vegetables:**
- Tomatoes (₦45/kg)
- Cabbage (₦30/kg)
- Carrots (₦35/kg)
- Onions (₦28/kg)
- Bell Peppers (₦60/kg)
- Lettuce (₦50/bunch)
- Corn (₦35/dozen)
- Potatoes (₦25/kg)
- Spinach (₦55/bunch)

**Fruits:**
- Bananas (₦40/dozen)
- Apples (₦80/kg)
- Oranges (₦50/kg)

## Payment Methods

The system supports three payment methods:

1. **Credit/Debit Card**
   - Requires card details (16-digit number, expiry, CVV)
   - Validation for card format

2. **Bank Transfer**
   - Simulated payment method
   - Instant confirmation

3. **Mobile Money**
   - Simulated payment method
   - Instant confirmation

## API Endpoints

### Products
- `GET /api/products` - Get all products
- `GET /api/products/<product_id>` - Get specific product

### Orders
- `POST /api/orders` - Create new order
  ```json
  {
    "customer_name": "John Doe",
    "customer_email": "john@example.com",
    "customer_phone": "08012345678",
    "items": [
      {
        "product_id": 1,
        "product_name": "Tomatoes",
        "quantity": 2,
        "unit_price": 45,
        "total_price": 90
      }
    ]
  }
  ```
- `GET /api/orders/<order_id>` - Get order details

### Payments
- `POST /api/payments/process` - Process payment
  ```json
  {
    "order_id": "uuid",
    "amount": 94.50,
    "payment_method": "credit_card"
  }
  ```
- `GET /api/payments/<order_id>` - Get payment status

### Health
- `GET /api/health` - Service health check

## Features Highlights

### User Experience
- **Easy Navigation**: Intuitive product browsing with category filters
- **Cart Management**: Add, update, and remove items with one click
- **Persistent Cart**: Cart saved locally and persists between sessions
- **Order Confirmation**: Detailed order summary before payment
- **Success Feedback**: Clear confirmation with transaction details

### Security
- CORS enabled for cross-origin requests
- Input validation on both frontend and backend
- Secure secret key for session management
- Email format validation

### Performance
- Lazy loading of products
- Responsive grid layout
- Smooth animations and transitions
- Efficient database queries

## Future Enhancements

- Integration with real payment gateways (Stripe, Paystack)
- User authentication and account management
- Order history and tracking
- Admin dashboard for product management
- Email notifications for order confirmations
- Delivery scheduling
- Product reviews and ratings
- Wishlist feature
- Bulk ordering discounts

## Support

For issues or questions, please contact the development team.

## License

Osalei Farm Portal - 2026
