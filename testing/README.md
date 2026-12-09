# Testing: Postman (API) and Selenium (UI)

## 1. Postman: API tests

File: `postman/ButtDoctor-API-Tests.postman_collection.json`
30 requests, 74 automatic checks, in 4 folders:

| Folder | What it tests |
|---|---|
| 1. Admin login | correct password gives a token; wrong password and empty email are refused |
| 2. Products as a customer | list, filter and search products; adding, editing and deleting are refused |
| 3. Products as the admin | add, read, edit, delete a test product; duplicate, price 0, price too high, wrong category and missing name are refused |
| 4. Orders | customer can place an order; wrong phone, wrong total, empty cart, short name and setting the status are refused; customer can't read orders; admin reads, confirms and deletes the test order |

**How to run**
1. Open Postman > **Import** > choose the `.json` file.
2. Click the collection > **Variables** tab > type the admin password into `adminPassword` (Current value) > **Save**.
3. Click **Run collection** (or the ▶ Run button), keep the order as it is, and press **Run ButtDoctor Pharmacy API Tests**.
4. Take a screenshot of the results page for the report.

Folders 3 and 4 create test data and delete it again, so you can run the collection as many times as you like.

## 2. Selenium: browser tests

Folder: `selenium/` (Python + pytest). 34 test cases, TC-01 to TC-34:

| File | Test cases |
|---|---|
| `test_01_home.py` | TC-01 to TC-06: home page, the 4 categories, product counts, Admin Login button, category search |
| `test_02_products_and_cart.py` | TC-07 to TC-13: category page, type filter, sort by price, add to cart, cart totals, quantity, remove |
| `test_03_checkout.py` | TC-14 to TC-18: empty form, wrong phone, name with numbers, short address, valid order |
| `test_04_admin_login.py` | TC-19 to TC-21: Admin Login button opens the login form, wrong password, correct login |
| `test_05_admin_products.py` | TC-22 to TC-30: Products tab, empty form blocked, price 0 blocked, add, customer sees it, duplicate refused, edit, remove, customer no longer sees it |
| `test_06_admin_orders.py` | TC-31 to TC-34: new order appears, change status, delete order, log out |

The tests clean up after themselves: the test product and test order are deleted at the end.

**How to run (Windows)**
1. Install Python 3 and Google Chrome.
2. Open a terminal in the `testing/selenium` folder and install the packages:
   ```
   pip install -r requirements.txt
   ```
3. Set the admin password and run the tests with an HTML report:
   ```
   set ADMIN_PASSWORD=your-admin-password
   pytest -v --html=report.html --self-contained-html
   ```
   (On Mac/Linux use `export ADMIN_PASSWORD=...` instead of `set`.)
4. Chrome opens and you can watch every test click through the site. `report.html` shows the results.

Optional settings: `HEADLESS=1` runs without opening a window, `BUTTDOCTOR_URL` tests another copy of the site
(default: the live site). Without `ADMIN_PASSWORD` the admin tests are skipped, not failed.
