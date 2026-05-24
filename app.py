from flask import Flask, render_template, request, jsonify, session
from flask_cors import CORS
import sqlite3
import os
from datetime import datetime
import uuid

app = Flask(__name__, static_folder='static', template_folder='templates')
CORS(app)
app.secret_key = 'osalei_farm_secret_key_2026'

DATABASE = 'osalei_farm.db'

def get_db_connection():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    if not os.path.exists(DATABASE):
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute('''
            CREATE TABLE products (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                description TEXT,
                price REAL NOT NULL,
                quantity_available INTEGER NOT NULL,
                unit TEXT NOT NULL,
                category TEXT NOT NULL,
                image_url TEXT
            )
        ''')
        
        cursor.execute('''
            CREATE TABLE orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                order_id TEXT UNIQUE NOT NULL,
                customer_name TEXT NOT NULL,
                customer_email TEXT NOT NULL,
                customer_phone TEXT NOT NULL,
                total_amount REAL NOT NULL,
                status TEXT DEFAULT 'pending',
                payment_method TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        cursor.execute('''
            CREATE TABLE order_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                order_id TEXT NOT NULL,
                product_id INTEGER NOT NULL,
                product_name TEXT NOT NULL,
                quantity INTEGER NOT NULL,
                unit_price REAL NOT NULL,
                total_price REAL NOT NULL,
                FOREIGN KEY(order_id) REFERENCES orders(order_id)
            )
        ''')
        
        cursor.execute('''
            CREATE TABLE payments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                order_id TEXT UNIQUE NOT NULL,
                amount REAL NOT NULL,
                status TEXT DEFAULT 'pending',
                payment_method TEXT,
                transaction_id TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(order_id) REFERENCES orders(order_id)
            )
        ''')
        
        sample_products = [
            ('Tomatoes', 'Fresh red tomatoes from Osalei Farm', 45, 100, 'kg', 'vegetables', '/static/images/tomatoes.jpg'),
            ('Cabbage', 'Organic green cabbage', 30, 80, 'kg', 'vegetables', '/static/images/cabbage.jpg'),
            ('Carrots', 'Sweet orange carrots', 35, 120, 'kg', 'vegetables', '/static/images/carrots.jpg'),
            ('Onions', 'White and red onions', 28, 150, 'kg', 'vegetables', '/static/images/onions.jpg'),
            ('Bell Peppers', 'Assorted bell peppers', 60, 50, 'kg', 'vegetables', '/static/images/peppers.jpg'),
            ('Lettuce', 'Fresh crisp lettuce', 50, 40, 'bunch', 'vegetables', '/static/images/lettuce.jpg'),
            ('Bananas', 'Ripe yellow bananas', 40, 200, 'dozen', 'fruits', '/static/images/bananas.jpg'),
            ('Apples', 'Red and green apples', 80, 100, 'kg', 'fruits', '/static/images/apples.jpg'),
            ('Oranges', 'Juicy oranges', 50, 120, 'kg', 'fruits', '/static/images/oranges.jpg'),
            ('Corn', 'Fresh sweet corn', 35, 60, 'dozen', 'vegetables', '/static/images/corn.jpg'),
            ('Potatoes', 'Quality potatoes', 25, 200, 'kg', 'vegetables', '/static/images/potatoes.jpg'),
            ('Spinach', 'Fresh leafy spinach', 55, 35, 'bunch', 'vegetables', '/static/images/spinach.jpg'),
        ]
        
        cursor.executemany('''
            INSERT INTO products (name, description, price, quantity_available, unit, category, image_url)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', sample_products)
        
        conn.commit()
        conn.close()
        print('Database initialized successfully.')

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/products', methods=['GET'])
def get_products():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM products')
    products = cursor.fetchall()
    conn.close()
    
    return jsonify({
        'products': [dict(p) for p in products]
    }), 200

@app.route('/api/products/<int:product_id>', methods=['GET'])
def get_product(product_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM products WHERE id = ?', (product_id,))
    product = cursor.fetchone()
    conn.close()
    
    if not product:
        return jsonify({'message': 'Product not found'}), 404
    
    return jsonify({'product': dict(product)}), 200

@app.route('/api/orders', methods=['POST'])
def create_order():
    data = request.json
    
    customer_name = data.get('customer_name')
    customer_email = data.get('customer_email', '')
    customer_phone = data.get('customer_phone')
    items = data.get('items', [])
    
    # Email is optional; require name, phone and items
    if not all([customer_name, customer_phone, items]):
        return jsonify({'message': 'Missing required fields'}), 400
    
    total_amount = sum(item['total_price'] for item in items)
    order_id = str(uuid.uuid4())
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        cursor.execute('''
            INSERT INTO orders (order_id, customer_name, customer_email, customer_phone, total_amount, status)
            VALUES (?, ?, ?, ?, ?, 'pending')
        ''', (order_id, customer_name, customer_email, customer_phone, total_amount))
        
        for item in items:
            cursor.execute('''
                INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price, total_price)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', (order_id, item['product_id'], item['product_name'], item['quantity'], 
                  item['unit_price'], item['total_price']))
        
        cursor.execute('''
            INSERT INTO payments (order_id, amount, status, payment_method)
            VALUES (?, ?, 'pending', 'mpesa')
        ''', (order_id, total_amount))
        
        conn.commit()
        conn.close()
        
        return jsonify({
            'order_id': order_id,
            'total_amount': total_amount,
            'status': 'pending',
            'message': 'Order created successfully'
        }), 201
        
    except Exception as e:
        conn.close()
        return jsonify({'message': f'Error creating order: {str(e)}'}), 500

@app.route('/api/orders/<order_id>', methods=['GET'])
def get_order(order_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('SELECT * FROM orders WHERE order_id = ?', (order_id,))
    order = cursor.fetchone()
    
    if not order:
        conn.close()
        return jsonify({'message': 'Order not found'}), 404
    
    cursor.execute('SELECT * FROM order_items WHERE order_id = ?', (order_id,))
    items = cursor.fetchall()
    
    conn.close()
    
    return jsonify({
        'order': dict(order),
        'items': [dict(item) for item in items]
    }), 200

@app.route('/api/payments/process', methods=['POST'])
def process_payment():
    data = request.json
    
    order_id = data.get('order_id')
    amount = data.get('amount')
    payment_method = data.get('payment_method', 'credit_card')
    card_token = data.get('card_token')
    
    if not all([order_id, amount]):
        return jsonify({'message': 'Missing required fields'}), 400
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('SELECT * FROM orders WHERE order_id = ?', (order_id,))
    order = cursor.fetchone()
    
    if not order:
        conn.close()
        return jsonify({'message': 'Order not found'}), 404
    
    try:
        # Only MPESA supported in this deployment
        if payment_method != 'mpesa':
            conn.close()
            return jsonify({'message': 'Only mpesa payment method is supported'}), 400

        # Mark payment as pending and provide instructions for the customer to pay
        mpesa_phone = '+254114768900'

        cursor.execute('''
            UPDATE payments SET status = ?, payment_method = ?, transaction_id = NULL
            WHERE order_id = ?
        ''', ('pending', 'mpesa', order_id))

        conn.commit()
        conn.close()

        return jsonify({
            'status': 'pending',
            'order_id': order_id,
            'amount': amount,
            'mpesa_phone': mpesa_phone,
            'instructions': f"Please send KES {amount} via M-Pesa to {mpesa_phone} and then confirm payment using the app."
        }), 200

    except Exception as e:
        conn.close()
        return jsonify({'message': f'Error processing payment: {str(e)}'}), 500


@app.route('/api/payments/confirm', methods=['POST'])
def confirm_payment():
    data = request.json
    order_id = data.get('order_id')
    transaction_id = data.get('transaction_id')

    if not all([order_id, transaction_id]):
        return jsonify({'message': 'Missing required fields'}), 400

    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute('SELECT * FROM payments WHERE order_id = ?', (order_id,))
    payment = cursor.fetchone()

    if not payment:
        conn.close()
        return jsonify({'message': 'Payment not found'}), 404

    try:
        cursor.execute('''
            UPDATE payments SET status = ?, transaction_id = ? WHERE order_id = ?
        ''', ('success', transaction_id, order_id))

        cursor.execute('''
            UPDATE orders SET status = ? WHERE order_id = ?
        ''', ('completed', order_id))

        conn.commit()
        conn.close()

        return jsonify({'status': 'success', 'order_id': order_id, 'transaction_id': transaction_id}), 200
    except Exception as e:
        conn.close()
        return jsonify({'message': f'Error confirming payment: {str(e)}'}), 500

@app.route('/api/payments/<order_id>', methods=['GET'])
def get_payment_status(order_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('SELECT * FROM payments WHERE order_id = ?', (order_id,))
    payment = cursor.fetchone()
    
    conn.close()
    
    if not payment:
        return jsonify({'message': 'Payment not found'}), 404
    
    return jsonify({'payment': dict(payment)}), 200

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'ok', 'service': 'Osalei Farm Portal'}), 200

if __name__ == '__main__':
    init_db()
    print('Starting Osalei Farm Portal on http://127.0.0.1:5001')
    app.run(debug=True, host='0.0.0.0', port=5001)
