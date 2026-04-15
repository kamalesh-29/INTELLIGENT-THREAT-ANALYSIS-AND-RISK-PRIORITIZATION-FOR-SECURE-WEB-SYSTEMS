"""
E-Commerce SQLite3 Database Manager
Database: ecommerce.db
Purpose: Store all e-commerce data (users, products, carts, orders, transactions)
"""

import sqlite3
from datetime import datetime
import json
from pathlib import Path

# Database file location
DB_NAME = "ecommerce.db"


def init_ecommerce_db():
    """Initialize e-commerce database with all required tables"""
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()

    print("[*] Initializing E-Commerce Database...")

    # 1. USERS TABLE - For authentication and user profiles
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        user_id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        first_name TEXT,
        last_name TEXT,
        phone TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        is_blocked INTEGER DEFAULT 0,
        blocked_reason TEXT,
        last_login TEXT,
        role TEXT DEFAULT 'customer'
    )
    """)
    print("✓ Created users table")

    # 2. PRODUCTS TABLE - For product catalog
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS products (
        product_id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        price REAL NOT NULL,
        cost REAL,
        quantity_in_stock INTEGER DEFAULT 0,
        category_id INTEGER,
        image_url TEXT,
        sku TEXT UNIQUE,
        rating REAL DEFAULT 0.0,
        review_count INTEGER DEFAULT 0,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        is_active INTEGER DEFAULT 1,
        FOREIGN KEY(category_id) REFERENCES categories(category_id)
    )
    """)
    print("✓ Created products table")

    # 3. CATEGORIES TABLE - For product organization
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS categories (
        category_id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        description TEXT,
        image_url TEXT,
        is_active INTEGER DEFAULT 1,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
    """)
    print("✓ Created categories table")

    # 4. CART TABLE - Shopping cart storage (per user)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS cart (
        cart_id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        quantity INTEGER NOT NULL DEFAULT 1,
        added_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(user_id) ON DELETE CASCADE,
        FOREIGN KEY(product_id) REFERENCES products(product_id) ON DELETE CASCADE,
        UNIQUE(user_id, product_id)
    )
    """)
    print("✓ Created cart table")

    # 5. ORDERS TABLE - Completed orders
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS orders (
        order_id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        order_number TEXT UNIQUE NOT NULL,
        total_amount REAL NOT NULL,
        subtotal REAL NOT NULL,
        tax REAL DEFAULT 0.0,
        shipping_cost REAL DEFAULT 0.0,
        discount REAL DEFAULT 0.0,
        status TEXT DEFAULT 'pending',
        payment_method TEXT,
        shipping_address TEXT,
        billing_address TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        shipped_at TEXT,
        delivered_at TEXT,
        notes TEXT,
        FOREIGN KEY(user_id) REFERENCES users(user_id) ON DELETE CASCADE
    )
    """)
    print("✓ Created orders table")

    # 6. ORDER_ITEMS TABLE - Individual items in each order
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS order_items (
        order_item_id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        product_name TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        unit_price REAL NOT NULL,
        subtotal REAL NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
        FOREIGN KEY(product_id) REFERENCES products(product_id)
    )
    """)
    print("✓ Created order_items table")

    # 7. TRANSACTIONS TABLE - Payment records
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS transactions (
        transaction_id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        amount REAL NOT NULL,
        currency TEXT DEFAULT 'USD',
        payment_method TEXT NOT NULL,
        card_last_four TEXT,
        status TEXT DEFAULT 'pending',
        transaction_reference TEXT UNIQUE,
        error_message TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        processed_at TEXT,
        FOREIGN KEY(order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
        FOREIGN KEY(user_id) REFERENCES users(user_id) ON DELETE CASCADE
    )
    """)
    print("✓ Created transactions table")

    # 8. REVIEWS TABLE - Product reviews
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS reviews (
        review_id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        order_id INTEGER,
        rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
        title TEXT,
        comment TEXT,
        helpful_count INTEGER DEFAULT 0,
        unhelpful_count INTEGER DEFAULT 0,
        status TEXT DEFAULT 'pending',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(product_id) REFERENCES products(product_id) ON DELETE CASCADE,
        FOREIGN KEY(user_id) REFERENCES users(user_id) ON DELETE CASCADE,
        FOREIGN KEY(order_id) REFERENCES orders(order_id)
    )
    """)
    print("✓ Created reviews table")

    # 9. ADDRESSES TABLE - Saved user addresses
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS addresses (
        address_id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        type TEXT DEFAULT 'shipping',
        street TEXT NOT NULL,
        city TEXT NOT NULL,
        state TEXT,
        country TEXT NOT NULL,
        postal_code TEXT NOT NULL,
        phone TEXT,
        is_default INTEGER DEFAULT 0,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(user_id) ON DELETE CASCADE
    )
    """)
    print("✓ Created addresses table")

    # 10. WISHLIST TABLE - Saved items for later
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS wishlist (
        wishlist_id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        added_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(user_id) ON DELETE CASCADE,
        FOREIGN KEY(product_id) REFERENCES products(product_id) ON DELETE CASCADE,
        UNIQUE(user_id, product_id)
    )
    """)
    print("✓ Created wishlist table")

    # 11. COUPON CODES TABLE - Discount codes
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS coupons (
        coupon_id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT UNIQUE NOT NULL,
        description TEXT,
        discount_type TEXT DEFAULT 'percentage',
        discount_value REAL NOT NULL,
        min_purchase REAL DEFAULT 0.0,
        max_uses INTEGER,
        current_uses INTEGER DEFAULT 0,
        valid_from TEXT,
        valid_until TEXT,
        is_active INTEGER DEFAULT 1,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
    """)
    print("✓ Created coupons table")

    # 12. PAYMENT_METHODS TABLE - Saved payment methods
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS payment_methods (
        payment_method_id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        type TEXT NOT NULL,
        card_number TEXT,
        card_holder TEXT,
        expiry_month INTEGER,
        expiry_year INTEGER,
        cvv TEXT,
        bank_name TEXT,
        account_number TEXT,
        is_default INTEGER DEFAULT 0,
        is_active INTEGER DEFAULT 1,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(user_id) ON DELETE CASCADE
    )
    """)
    print("✓ Created payment_methods table")

    # 13. ECOMMERCE_SETTINGS TABLE - Configuration
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS ecommerce_settings (
        setting_id INTEGER PRIMARY KEY AUTOINCREMENT,
        setting_name TEXT UNIQUE NOT NULL,
        setting_value TEXT NOT NULL,
        description TEXT,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
    """)
    print("✓ Created ecommerce_settings table")

    # 14. ACTIVITY_LOG TABLE - Track all activities
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS activity_log (
        log_id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        action TEXT NOT NULL,
        entity_type TEXT,
        entity_id INTEGER,
        details TEXT,
        ip_address TEXT,
        user_agent TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(user_id)
    )
    """)
    print("✓ Created activity_log table")

    # Create indexes for better query performance
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_cart_user ON cart(user_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_transactions_order ON transactions(order_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews(product_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_activity_user ON activity_log(user_id)")
    print("✓ Created database indexes")

    # Insert default settings
    default_settings = {
        "store_name": "E-Commerce Store",
        "store_email": "support@ecommerce.com",
        "tax_rate": "0.08",
        "shipping_cost": "10.00",
        "free_shipping_threshold": "100.00",
        "currency": "USD",
        "max_cart_items": "100",
        "order_expiry_hours": "24"
    }

    for setting_name, setting_value in default_settings.items():
        cursor.execute("""
            INSERT OR IGNORE INTO ecommerce_settings (setting_name, setting_value)
            VALUES (?, ?)
        """, (setting_name, setting_value))

    print("✓ Inserted default settings")

    conn.commit()
    conn.close()
    print("[✓] E-Commerce Database initialized successfully!")
    print(f"[✓] Database file: {DB_NAME}")


def insert_sample_data():
    """Insert sample products and categories for testing"""
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.cursor()

    print("\n[*] Inserting sample data...")

    # Sample categories
    categories = [
        ("Electronics", "Electronic devices and gadgets"),
        ("Clothing", "Apparel and fashion items"),
        ("Books", "Physical and digital books"),
        ("Home & Garden", "Home and garden supplies"),
        ("Sports", "Sports equipment and gear"),
    ]

    for name, description in categories:
        cursor.execute("""
            INSERT OR IGNORE INTO categories (name, description)
            VALUES (?, ?)
        """, (name, description))

    print("✓ Inserted sample categories")

    # Get category IDs
    cursor.execute("SELECT category_id FROM categories WHERE name = 'Electronics'")
    electronics_id = cursor.fetchone()[0]
    
    cursor.execute("SELECT category_id FROM categories WHERE name = 'Clothing'")
    clothing_id = cursor.fetchone()[0]

    # Sample products
    products = [
        ("Wireless Headphones", "Premium noise-cancelling headphones", 99.99, 40, electronics_id, "TECH-001"),
        ("USB-C Cable", "High-speed USB-C charging cable", 14.99, 4, electronics_id, "TECH-002"),
        ("Cotton T-Shirt", "100% organic cotton t-shirt", 24.99, 10, clothing_id, "CLO-001"),
        ("Jeans", "Classic blue denim jeans", 59.99, 25, clothing_id, "CLO-002"),
        ("Graphic Novel", "Science fiction graphic novel", 19.99, 8, None, "BOOK-001"),
        ("Coffee Maker", "Automatic drip coffee maker", 49.99, 15, None, "HOME-001"),
        ("Yoga Mat", "Non-slip yoga mat with carrying strap", 29.99, 12, None, "SPORT-001"),
    ]

    for name, desc, price, stock, cat_id, sku in products:
        cursor.execute("""
            INSERT OR IGNORE INTO products 
            (name, description, price, quantity_in_stock, category_id, sku)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (name, desc, price, stock, cat_id, sku))

    print("✓ Inserted sample products")

    conn.commit()
    conn.close()
    print("[✓] Sample data inserted successfully!")


if __name__ == "__main__":
    # Check if database exists
    if Path(DB_NAME).exists():
        print(f"⚠ Database {DB_NAME} already exists.")
        response = input("Do you want to keep it? (y/n): ").strip().lower()
        if response == 'n':
            Path(DB_NAME).unlink()
            print(f"Deleted {DB_NAME}")

    init_ecommerce_db()
    insert_sample_data()
    print("\n[✓] All done! Your e-commerce database is ready to use.")
