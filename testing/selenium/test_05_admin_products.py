"""Admin product management tests (TC-22 to TC-30).

These tests add a test product, check customers can see it, edit it and
remove it again, so the store is left exactly as it was.
"""
import time

import pytest
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import Select

from conftest import click, login_as_admin, open_page, visible, wait, wait_visible

TEST_PRODUCT = f"Selenium Test Syrup {int(time.time())}"


def open_products_tab(driver):
    login_as_admin(driver)
    click(driver, driver.find_element(By.CSS_SELECTOR, "label[for='tabProducts']"))
    wait(driver).until(lambda d: d.find_elements(By.CSS_SELECTOR, "#productList .admin-product-row"))


def popup_is_open(driver):
    return driver.execute_script("return document.getElementById('productPopup').matches(':popover-open')")


def open_add_form(driver):
    click(driver, driver.find_element(By.CSS_SELECTOR, "button[popovertarget='productPopup']:not([data-action])"))
    wait(driver).until(lambda d: popup_is_open(d))


def is_missing(driver, css):
    """True if the browser's HTML check says this required field is empty."""
    return driver.execute_script("return document.querySelector(arguments[0]).validity.valueMissing", css)


def save(driver):
    click(driver, driver.find_element(By.ID, "saveProductButton"))


def fill_product_form(driver, name, type_name, pack, price, icon):
    for field_id, value in (("pName", name), ("pPack", pack), ("pPrice", str(price))):
        box = driver.find_element(By.ID, field_id)
        box.clear()
        box.send_keys(value)
    Select(driver.find_element(By.ID, "pType")).select_by_value(type_name)
    radio = driver.find_element(By.CSS_SELECTOR, f"input[name='icon'][value='{icon}']")
    click(driver, radio.find_element(By.XPATH, ".."))  # click the emoji's label


def row_of(driver, product_name):
    """The admin list row for a product (after searching for it), or None."""
    search = driver.find_element(By.ID, "productSearch")
    search.clear()
    search.send_keys(product_name)
    rows = driver.find_elements(By.CSS_SELECTOR, "#productList .admin-product-row")
    return rows[0] if rows else None


def customer_sees(driver, product_name):
    """Open the Medicines page as a customer and check if the product is there."""
    open_page(driver, "products.html?category=Medicines")
    wait(driver).until(lambda d: d.find_elements(By.CSS_SELECTOR, "#productGrid .product-card"))
    return product_name in driver.find_element(By.ID, "productGrid").text


@pytest.fixture
def product_was_added(shared):
    if not shared.get("test_product_added"):
        pytest.skip("TC-25 did not add the test product")


def test_TC22_products_tab_lists_products(driver):
    """The Products tab shows the product list and the 4-category filter."""
    open_products_tab(driver)
    assert driver.find_element(By.ID, "productsPanel").is_displayed()
    assert not driver.find_element(By.ID, "ordersPanel").is_displayed()
    options = [o.text for o in Select(driver.find_element(By.ID, "productCategoryFilter")).options]
    assert len(options) == 5  # All + 4 categories
    assert "Showing" in driver.find_element(By.ID, "productCount").text


def test_TC23_empty_product_form_is_not_sent(driver):
    """Saving an empty form is blocked by the HTML 'required' checks."""
    open_products_tab(driver)
    open_add_form(driver)
    save(driver)
    assert is_missing(driver, "#pName")
    assert is_missing(driver, "#pType")
    assert popup_is_open(driver)  # still open: nothing was saved


def test_TC24_price_zero_is_not_allowed(driver):
    """Price 0 is blocked by the HTML min='1' rule."""
    open_products_tab(driver)
    open_add_form(driver)
    fill_product_form(driver, TEST_PRODUCT, "Syrups", "100 ml", 0, "🧪")
    save(driver)
    assert driver.execute_script("return document.getElementById('pPrice').validity.rangeUnderflow")
    assert popup_is_open(driver)


def test_TC25_admin_adds_a_product(driver, shared):
    """A filled-in form adds the product to the list."""
    open_products_tab(driver)
    open_add_form(driver)
    fill_product_form(driver, TEST_PRODUCT, "Syrups", "100 ml", 250, "🧪")
    save(driver)
    wait(driver).until(lambda d: not popup_is_open(d))
    row = row_of(driver, TEST_PRODUCT)
    assert row is not None
    assert "Rs. 250" in row.text
    assert "Medicines" in row.text  # category comes from the chosen type
    shared["test_product_added"] = True


def test_TC26_customer_sees_the_new_product(driver, product_was_added):
    """The product added by the admin appears in the store."""
    assert customer_sees(driver, TEST_PRODUCT)


def test_TC27_duplicate_product_is_refused(driver, product_was_added):
    """Adding the same name + pack again shows a clear error."""
    open_products_tab(driver)
    open_add_form(driver)
    fill_product_form(driver, TEST_PRODUCT, "Syrups", "100 ml", 250, "🧪")
    save(driver)
    error = wait_visible(driver, "#productFormError")
    assert "already exists" in error.text
    click(driver, driver.find_element(By.CSS_SELECTOR, "#productPopup .dialog-close"))


def test_TC28_admin_edits_the_price(driver, product_was_added):
    """Edit opens the filled-in form; changing the price saves it."""
    open_products_tab(driver)
    click(driver, row_of(driver, TEST_PRODUCT).find_element(By.CSS_SELECTOR, "[data-action='edit']"))
    wait(driver).until(lambda d: popup_is_open(d))
    assert driver.find_element(By.ID, "productFormTitle").text == "Edit Product"
    assert driver.find_element(By.ID, "pName").get_attribute("value") == TEST_PRODUCT
    price = driver.find_element(By.ID, "pPrice")
    price.clear()
    price.send_keys("300")
    save(driver)
    wait(driver).until(lambda d: not popup_is_open(d))
    assert "Rs. 300" in row_of(driver, TEST_PRODUCT).text


def test_TC29_admin_removes_the_product(driver, product_was_added):
    """Remove asks for confirmation, then the product disappears."""
    open_products_tab(driver)
    click(driver, row_of(driver, TEST_PRODUCT).find_element(By.CSS_SELECTOR, "[data-action='remove']"))
    driver.switch_to.alert.accept()  # "Remove ... from the store?" -> OK
    wait(driver).until(lambda d: not d.find_elements(By.CSS_SELECTOR, "#productList .admin-product-row"))
    assert visible(driver, "#noProducts")


def test_TC30_customer_no_longer_sees_removed_product(driver, product_was_added):
    """After removing, the product is gone from the store."""
    assert not customer_sees(driver, TEST_PRODUCT)
