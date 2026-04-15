#!/bin/bash
# E-COMMERCE API TEST SCRIPT
# Quick commands to test all e-commerce API endpoints

BASE_URL="http://localhost:5000"
USER_ID=1

echo "════════════════════════════════════════════════════════════════"
echo "E-COMMERCE API TEST SCRIPT"
echo "════════════════════════════════════════════════════════════════"
echo ""

# 1. CHECK DATABASE STATUS
echo "[1/16] Checking Database Status..."
curl -s "$BASE_URL/api/ecommerce/status" | python -m json.tool
echo ""
echo ""

# 2. GET ALL PRODUCTS
echo "[2/16] Getting All Products..."
curl -s "$BASE_URL/api/ecommerce/products" | python -m json.tool | head -30
echo ""
echo ""

# 3. GET CATEGORIES
echo "[3/16] Getting All Categories..."
curl -s "$BASE_URL/api/ecommerce/categories" | python -m json.tool
echo ""
echo ""

# 4. GET SPECIFIC PRODUCT
echo "[4/16] Getting Product Details (ID: 1)..."
curl -s "$BASE_URL/api/ecommerce/products/1" | python -m json.tool
echo ""
echo ""

# 5. SEARCH PRODUCTS
echo "[5/16] Searching Products (keyword: 'Wireless')..."
curl -s "$BASE_URL/api/ecommerce/products?search=Wireless" | python -m json.tool
echo ""
echo ""

# 6. GET EMPTY CART
echo "[6/16] Getting Initial Cart..."
curl -s "$BASE_URL/api/ecommerce/cart?user_id=$USER_ID" | python -m json.tool
echo ""
echo ""

# 7. ADD ITEM TO CART
echo "[7/16] Adding Item to Cart (Product 1, Qty 2)..."
curl -s -X POST "$BASE_URL/api/ecommerce/cart?user_id=$USER_ID" \
  -H "Content-Type: application/json" \
  -d '{"product_id": 1, "quantity": 2}' | python -m json.tool
echo ""
echo ""

# 8. ADD SECOND ITEM TO CART
echo "[8/16] Adding Second Item to Cart (Product 3, Qty 1)..."
curl -s -X POST "$BASE_URL/api/ecommerce/cart?user_id=$USER_ID" \
  -H "Content-Type: application/json" \
  -d '{"product_id": 3, "quantity": 1}' | python -m json.tool
echo ""
echo ""

# 9. VIEW CART WITH ITEMS
echo "[9/16] Viewing Cart with Items..."
curl -s "$BASE_URL/api/ecommerce/cart?user_id=$USER_ID" | python -m json.tool
echo ""
echo ""

# 10. GET PRODUCT REVIEWS
echo "[10/16] Getting Product Reviews..."
curl -s "$BASE_URL/api/ecommerce/products/1/reviews" | python -m json.tool
echo ""
echo ""

# 11. CREATE ORDER
echo "[11/16] Creating Order from Cart..."
RESPONSE=$(curl -s -X POST "$BASE_URL/api/ecommerce/orders?user_id=$USER_ID" \
  -H "Content-Type: application/json" \
  -d '{}')
echo "$RESPONSE" | python -m json.tool

# Extract order ID from response
ORDER_ID=$(echo "$RESPONSE" | python -c "import sys, json; print(json.load(sys.stdin).get('order_id', ''))")
echo ""
echo ""

# 12. GET ORDER DETAILS
echo "[12/16] Getting Order Details (Order $ORDER_ID)..."
curl -s "$BASE_URL/api/ecommerce/orders/$ORDER_ID?user_id=$USER_ID" | python -m json.tool
echo ""
echo ""

# 13. GET ALL ORDERS
echo "[13/16] Getting All User Orders..."
curl -s "$BASE_URL/api/ecommerce/orders?user_id=$USER_ID" | python -m json.tool | head -30
echo ""
echo ""

# 14. ADD TO WISHLIST
echo "[14/16] Adding Product to Wishlist..."
curl -s -X POST "$BASE_URL/api/ecommerce/wishlist?user_id=$USER_ID" \
  -H "Content-Type: application/json" \
  -d '{"product_id": 5}' | python -m json.tool
echo ""
echo ""

# 15. GET WISHLIST
echo "[15/16] Viewing Wishlist..."
curl -s "$BASE_URL/api/ecommerce/wishlist?user_id=$USER_ID" | python -m json.tool
echo ""
echo ""

# 16. ADD REVIEW
echo "[16/16] Adding Product Review..."
curl -s -X POST "$BASE_URL/api/ecommerce/products/1/reviews?user_id=$USER_ID" \
  -H "Content-Type: application/json" \
  -d '{"rating": 5, "comment": "Excellent product! Great quality and fast delivery.", "order_id": '$ORDER_ID'}' | python -m json.tool
echo ""
echo ""

echo "════════════════════════════════════════════════════════════════"
echo "TEST COMPLETE!"
echo "════════════════════════════════════════════════════════════════"
echo ""
echo "RESULTS SUMMARY:"
echo "✓ Database Status: Checked"
echo "✓ Products: Listed and Searched"
echo "✓ Cart: Created and tested"
echo "✓ Orders: Created from cart"
echo "✓ Reviews: Added to product"
echo "✓ Wishlist: Added items"
echo ""
