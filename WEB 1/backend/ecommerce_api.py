"""
E-Commerce API Endpoints
API routes for all e-commerce operations integrated with Flask backend
"""

from flask import jsonify, request
import sqlite3
from datetime import datetime, timedelta
import json
from functools import wraps

DB_NAME = "ecommerce.db"


def get_db_connection():
    """Create and return a database connection"""
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    return conn


def execute_query(query, params=(), fetch_one=False):
    """Execute a query and return results"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(query, params)
        
        if fetch_one:
            result = cursor.fetchone()
        else:
            result = cursor.fetchall()
        
        conn.commit()
        conn.close()
        return result
    except Exception as e:
        return None


def log_activity(user_id, action, entity_type=None, entity_id=None, details=None, ip_address=None):
    """Log user activity for audit trail"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("""
            INSERT INTO activity_log (user_id, action, entity_type, entity_id, details, ip_address)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (user_id, action, entity_type, entity_id, json.dumps(details) if details else None, ip_address))
        conn.commit()
        conn.close()
    except Exception as e:
        pass  # Silently fail for logging


# ==================== PRODUCT ENDPOINTS ====================

def get_all_products():
    """Get all active products with categories"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("""
            SELECT p.*, c.name as category_name
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.category_id
            WHERE p.is_active = 1
            ORDER BY p.product_id DESC
        """)
        products = cursor.fetchall()
        conn.close()
        
        return jsonify({
            "success": True,
            "count": len(products),
            "products": [dict(p) for p in products]
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


def get_product_by_id(product_id):
    """Get specific product details"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("""
            SELECT p.*, c.name as category_name
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.category_id
            WHERE p.product_id = ? AND p.is_active = 1
        """, (product_id,))
        product = cursor.fetchone()
        
        if not product:
            return jsonify({"error": "Product not found"}), 404
        
        # Get reviews for this product
        cursor.execute("""
            SELECT * FROM reviews WHERE product_id = ? AND status = 'approved'
            ORDER BY created_at DESC LIMIT 10
        """, (product_id,))
        reviews = cursor.fetchall()
        
        conn.close()
        
        product_dict = dict(product)
        product_dict['reviews'] = [dict(r) for r in reviews]
        
        return jsonify({
            "success": True,
            "product": product_dict
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


def get_products_by_category(category_id):
    """Get all products in a specific category"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("""
            SELECT p.* FROM products p
            WHERE p.category_id = ? AND p.is_active = 1
            ORDER BY p.name ASC
        """, (category_id,))
        products = cursor.fetchall()
        conn.close()
        
        return jsonify({
            "success": True,
            "count": len(products),
            "products": [dict(p) for p in products]
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


def search_products(search_term):
    """Search products by name or description"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        search_pattern = f"%{search_term}%"
        cursor.execute("""
            SELECT p.* FROM products p
            WHERE p.is_active = 1 AND (p.name LIKE ? OR p.description LIKE ?)
            ORDER BY p.name ASC
        """, (search_pattern, search_pattern))
        products = cursor.fetchall()
        conn.close()
        
        return jsonify({
            "success": True,
            "count": len(products),
            "search_term": search_term,
            "products": [dict(p) for p in products]
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ==================== CART ENDPOINTS ====================

def get_cart(user_id):
    """Get user's shopping cart"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("""
            SELECT c.cart_id, c.product_id, c.quantity, p.name, p.price, p.image_url
            FROM cart c
            JOIN products p ON c.product_id = p.product_id
            WHERE c.user_id = ?
            ORDER BY c.added_at DESC
        """, (user_id,))
        items = cursor.fetchall()
        conn.close()
        
        cart_items = [dict(item) for item in items]
        total = sum(item['price'] * item['quantity'] for item in cart_items)
        
        return jsonify({
            "success": True,
            "item_count": len(cart_items),
            "total": round(total, 2),
            "items": cart_items
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


def add_to_cart(user_id, product_id, quantity):
    """Add item to shopping cart or update quantity"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # Check if product exists and has stock
        cursor.execute("SELECT quantity_in_stock FROM products WHERE product_id = ?", (product_id,))
        product = cursor.fetchone()
        
        if not product:
            return jsonify({"error": "Product not found"}), 404
        
        if product['quantity_in_stock'] < quantity:
            return jsonify({"error": f"Insufficient stock. Available: {product['quantity_in_stock']}"}), 400
        
        # Add or update cart
        cursor.execute("""
            INSERT INTO cart (user_id, product_id, quantity)
            VALUES (?, ?, ?)
            ON CONFLICT(user_id, product_id) DO UPDATE SET
            quantity = quantity + ?,
            updated_at = CURRENT_TIMESTAMP
        """, (user_id, product_id, quantity, quantity))
        
        conn.commit()
        conn.close()
        
        log_activity(user_id, "add_to_cart", "product", product_id, {"quantity": quantity})
        
        return jsonify({
            "success": True,
            "message": "Item added to cart",
            "product_id": product_id,
            "quantity": quantity
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


def remove_from_cart(user_id, cart_id):
    """Remove item from cart"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("""
            DELETE FROM cart WHERE cart_id = ? AND user_id = ?
        """, (cart_id, user_id))
        conn.commit()
        conn.close()
        
        log_activity(user_id, "remove_from_cart", "cart", cart_id)
        
        return jsonify({
            "success": True,
            "message": "Item removed from cart"
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


def clear_cart(user_id):
    """Clear all items from cart"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM cart WHERE user_id = ?", (user_id,))
        conn.commit()
        conn.close()
        
        log_activity(user_id, "clear_cart")
        
        return jsonify({
            "success": True,
            "message": "Cart cleared"
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ==================== ORDER ENDPOINTS ====================

def create_order(user_id, order_data):
    """Create new order from cart"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # Get cart items
        cursor.execute("""
            SELECT c.product_id, c.quantity, p.price, p.name
            FROM cart c
            JOIN products p ON c.product_id = p.product_id
            WHERE c.user_id = ?
        """, (user_id,))
        items = cursor.fetchall()
        
        if not items:
            return jsonify({"error": "Cart is empty"}), 400
        
        # Calculate totals
        subtotal = sum(item['price'] * item['quantity'] for item in items)
        tax = round(subtotal * 0.08, 2)  # 8% tax
        shipping = 10.0 if subtotal < 100 else 0.0
        total = subtotal + tax + shipping
        
        # Generate order number
        order_number = f"ORD-{datetime.now().strftime('%Y%m%d%H%M%S')}-{user_id}"
        
        # Create order
        cursor.execute("""
            INSERT INTO orders (user_id, order_number, subtotal, tax, shipping_cost, total_amount, status)
            VALUES (?, ?, ?, ?, ?, ?, 'pending')
        """, (user_id, order_number, subtotal, tax, shipping, total))
        
        order_id = cursor.lastrowid
        
        # Add order items
        for item in items:
            cursor.execute("""
                INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price, subtotal)
                VALUES (?, ?, ?, ?, ?, ?)
            """, (order_id, item['product_id'], item['name'], item['quantity'], 
                  item['price'], item['price'] * item['quantity']))
        
        # Clear cart
        cursor.execute("DELETE FROM cart WHERE user_id = ?", (user_id,))
        
        conn.commit()
        conn.close()
        
        log_activity(user_id, "create_order", "order", order_id, 
                    {"subtotal": subtotal, "tax": tax, "shipping": shipping, "total": total})
        
        return jsonify({
            "success": True,
            "order_id": order_id,
            "order_number": order_number,
            "subtotal": subtotal,
            "tax": tax,
            "shipping": shipping,
            "total": total
        }), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500


def get_orders(user_id):
    """Get user's orders"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("""
            SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC
        """, (user_id,))
        orders = cursor.fetchall()
        conn.close()
        
        return jsonify({
            "success": True,
            "count": len(orders),
            "orders": [dict(o) for o in orders]
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


def get_order_details(user_id, order_id):
    """Get specific order details with items"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute("""
            SELECT * FROM orders WHERE order_id = ? AND user_id = ?
        """, (order_id, user_id))
        order = cursor.fetchone()
        
        if not order:
            return jsonify({"error": "Order not found"}), 404
        
        cursor.execute("""
            SELECT * FROM order_items WHERE order_id = ?
        """, (order_id,))
        items = cursor.fetchall()
        
        conn.close()
        
        order_dict = dict(order)
        order_dict['items'] = [dict(item) for item in items]
        
        return jsonify({
            "success": True,
            "order": order_dict
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ==================== REVIEW ENDPOINTS ====================

def add_review(user_id, product_id, order_id, rating, comment):
    """Add product review"""
    try:
        if rating < 1 or rating > 5:
            return jsonify({"error": "Rating must be between 1 and 5"}), 400
        
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute("""
            INSERT INTO reviews (product_id, user_id, order_id, rating, comment, status)
            VALUES (?, ?, ?, ?, ?, 'pending')
        """, (product_id, user_id, order_id, rating, comment))
        
        review_id = cursor.lastrowid
        conn.commit()
        conn.close()
        
        log_activity(user_id, "add_review", "product", product_id, {"rating": rating})
        
        return jsonify({
            "success": True,
            "review_id": review_id,
            "message": "Review submitted for moderation"
        }), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500


def get_product_reviews(product_id):
    """Get all approved reviews for a product"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("""
            SELECT r.*, u.email as reviewer_email FROM reviews r
            JOIN users u ON r.user_id = u.user_id
            WHERE r.product_id = ? AND r.status = 'approved'
            ORDER BY r.created_at DESC
        """, (product_id,))
        reviews = cursor.fetchall()
        conn.close()
        
        return jsonify({
            "success": True,
            "count": len(reviews),
            "reviews": [dict(r) for r in reviews]
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ==================== CATEGORY ENDPOINTS ====================

def get_all_categories():
    """Get all active categories"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("""
            SELECT * FROM categories WHERE is_active = 1 ORDER BY name ASC
        """)
        categories = cursor.fetchall()
        conn.close()
        
        return jsonify({
            "success": True,
            "count": len(categories),
            "categories": [dict(c) for c in categories]
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ==================== WISHLIST ENDPOINTS ====================

def add_to_wishlist(user_id, product_id):
    """Add product to wishlist"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        cursor.execute("""
            INSERT OR IGNORE INTO wishlist (user_id, product_id) VALUES (?, ?)
        """, (user_id, product_id))
        
        conn.commit()
        conn.close()
        
        return jsonify({
            "success": True,
            "message": "Added to wishlist"
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


def get_wishlist(user_id):
    """Get user's wishlist"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("""
            SELECT p.* FROM wishlist w
            JOIN products p ON w.product_id = p.product_id
            WHERE w.user_id = ? AND p.is_active = 1
        """, (user_id,))
        items = cursor.fetchall()
        conn.close()
        
        return jsonify({
            "success": True,
            "count": len(items),
            "items": [dict(item) for item in items]
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


def remove_from_wishlist(user_id, product_id):
    """Remove from wishlist"""
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("""
            DELETE FROM wishlist WHERE user_id = ? AND product_id = ?
        """, (user_id, product_id))
        conn.commit()
        conn.close()
        
        return jsonify({
            "success": True,
            "message": "Removed from wishlist"
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
