"""Checkout form tests (TC-14 to TC-18)."""
import re

from selenium.webdriver.common.by import By

from conftest import click, open_page, wait, wait_visible


def cart_with_one_product(driver):
    """Empty the cart, add the first Medicines product, open the cart page."""
    open_page(driver)
    driver.execute_script("localStorage.clear();")
    open_page(driver, "products.html?category=Medicines")
    wait(driver).until(lambda d: d.find_elements(By.CSS_SELECTOR, "#productGrid button[data-add]"))
    click(driver, driver.find_element(By.CSS_SELECTOR, "#productGrid button[data-add]"))
    open_page(driver, "cart.html")
    wait_visible(driver, "#checkoutForm")


def fill(driver, name, phone, address):
    for field_id, value in (("custName", name), ("custPhone", phone), ("custAddress", address)):
        box = driver.find_element(By.ID, field_id)
        box.clear()
        box.send_keys(value)


def place_order(driver):
    click(driver, driver.find_element(By.CSS_SELECTOR, "#checkoutForm button[type='submit']"))


def error_of(driver, field_id):
    return driver.find_element(By.ID, f"{field_id}Error").text


def test_TC14_empty_form_shows_all_errors(driver):
    """Pressing Place Order with an empty form shows an error under every field."""
    cart_with_one_product(driver)
    place_order(driver)
    assert error_of(driver, "custName") == "Please enter your name."
    assert error_of(driver, "custPhone") == "Please enter your phone number."
    assert error_of(driver, "custAddress") == "Please enter your delivery address."


def test_TC15_wrong_phone_number_is_refused(driver):
    """A phone number not in 03XXXXXXXXX format is refused."""
    cart_with_one_product(driver)
    fill(driver, "Selenium Test Customer", "12345", "House 1, Street 2, Model Town, Lahore")
    place_order(driver)
    assert "03XXXXXXXXX" in error_of(driver, "custPhone")


def test_TC16_name_with_numbers_is_refused(driver):
    """Names can only have letters and spaces."""
    cart_with_one_product(driver)
    fill(driver, "Ali123", "03001234567", "House 1, Street 2, Model Town, Lahore")
    place_order(driver)
    assert error_of(driver, "custName") == "Name can only contain letters and spaces."


def test_TC17_short_address_is_refused(driver):
    """Address must be at least 10 characters."""
    cart_with_one_product(driver)
    fill(driver, "Selenium Test Customer", "03001234567", "Lahore")
    place_order(driver)
    assert "at least 10 characters" in error_of(driver, "custAddress")


def test_TC18_valid_order_is_placed(driver, shared):
    """A correct form places the order and shows its order number."""
    cart_with_one_product(driver)
    fill(driver, "Selenium Test Customer", "03001234567", "House 1, Street 2, Model Town, Lahore")
    place_order(driver)
    message = wait_visible(driver, "#orderSuccess").text
    assert "Order placed successfully" in message
    order_id = re.search(r"BD-\d{6}-[A-Z0-9]{2}", message).group(0)
    shared["order_id"] = order_id  # the admin tests look for this order
    # the cart is emptied after ordering
    assert driver.execute_script("return JSON.parse(localStorage.getItem('buttdoctor_cart') || '[]').length") == 0
