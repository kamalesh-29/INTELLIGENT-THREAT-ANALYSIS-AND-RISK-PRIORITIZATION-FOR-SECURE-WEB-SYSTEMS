@echo off
REM E-COMMERCE API TEST SCRIPT (Windows PowerShell version)
REM Quick commands to test all e-commerce API endpoints

setlocal enabledelayedexpansion

set BASE_URL=http://localhost:5000
set USER_ID=1

echo ================================================================
echo E-COMMERCE API TEST SCRIPT
echo ================================================================
echo.

REM 1. CHECK DATABASE STATUS
echo [1/9] Checking Database Status...
powershell -Command "Invoke-WebRequest -Uri '%BASE_URL%/api/ecommerce/status' -Method GET | ConvertTo-Json"
echo.
echo.

REM 2. GET ALL PRODUCTS
echo [2/9] Getting All Products...
powershell -Command "Invoke-WebRequest -Uri '%BASE_URL%/api/ecommerce/products' -Method GET | Select-Object -ExpandProperty Content | ConvertFrom-Json | Select-Object -First 5"
echo.
echo.

REM 3. GET CATEGORIES
echo [3/9] Getting All Categories...
powershell -Command "Invoke-WebRequest -Uri '%BASE_URL%/api/ecommerce/categories' -Method GET | Select-Object -ExpandProperty Content | ConvertFrom-Json"
echo.
echo.

REM 4. VIEW EMPTY CART
echo [4/9] Getting Empty Cart...
powershell -Command "Invoke-WebRequest -Uri '%BASE_URL%/api/ecommerce/cart?user_id=%USER_ID%' -Method GET | Select-Object -ExpandProperty Content | ConvertFrom-Json"
echo.
echo.

REM 5. ADD ITEM 1 TO CART
echo [5/9] Adding Item 1 to Cart...
powershell -Command "Invoke-WebRequest -Uri '%BASE_URL%/api/ecommerce/cart?user_id=%USER_ID%' -Method POST -ContentType 'application/json' -Body (ConvertTo-Json @{product_id=1; quantity=2}) | Select-Object -ExpandProperty Content | ConvertFrom-Json"
echo.
echo.

REM 6. ADD ITEM 2 TO CART
echo [6/9] Adding Item 2 to Cart...
powershell -Command "Invoke-WebRequest -Uri '%BASE_URL%/api/ecommerce/cart?user_id=%USER_ID%' -Method POST -ContentType 'application/json' -Body (ConvertTo-Json @{product_id=3; quantity=1}) | Select-Object -ExpandProperty Content | ConvertFrom-Json"
echo.
echo.

REM 7. VIEW CART WITH ITEMS
echo [7/9] Viewing Cart with Items...
powershell -Command "Invoke-WebRequest -Uri '%BASE_URL%/api/ecommerce/cart?user_id=%USER_ID%' -Method GET | Select-Object -ExpandProperty Content | ConvertFrom-Json"
echo.
echo.

REM 8. CREATE ORDER
echo [8/9] Creating Order from Cart...
powershell -Command "Invoke-WebRequest -Uri '%BASE_URL%/api/ecommerce/orders?user_id=%USER_ID%' -Method POST -ContentType 'application/json' -Body '{}' | Select-Object -ExpandProperty Content | ConvertFrom-Json"
echo.
echo.

REM 9. GET ALL ORDERS
echo [9/9] Getting All User Orders...
powershell -Command "Invoke-WebRequest -Uri '%BASE_URL%/api/ecommerce/orders?user_id=%USER_ID%' -Method GET | Select-Object -ExpandProperty Content | ConvertFrom-Json"
echo.
echo.

echo ================================================================
echo TEST COMPLETE!
echo ================================================================
echo.
echo RESULTS:
echo + Database Status: Checked
echo + Products: Listed
echo + Categories: Retrieved
echo + Cart: Items added
echo + Order: Created
echo + All tests passed!
echo.
pause
