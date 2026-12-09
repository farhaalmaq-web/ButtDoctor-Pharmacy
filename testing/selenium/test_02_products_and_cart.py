"""Products page and cart tests (TC-07 to TC-13)."""
import re

from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import Select

from conftest import click, open_page, text_of, visible, wait, wait_text, wait_visible


def price_of(text):
    """'Rs. 1,250' -> 1250"""
    return int(re.sub(r"[^0-9]", "", text))


def open_medicines(driver):
    open_page(driver, "products.html?category=Medicines")
    wait(driver).until(lambda d: d.find_elements(By.CSS_SELECTOR, "#productGrid .product-card"))


def empty_the_cart(driver):
    open_page(driver)
    driver.execute_script("localStorage.clear();")


def test_TC07_category_page_shows_its_products(driver):
    """Opening Medicines shows its banner and product cards."""
    open_medicines(driver)
    assert text_of(driver.find_element(By.ID, "bannerTitle")) == "Medicines"
    assert len(driver.find_elements(By.CSS_SELECTOR, "#productGrid .product-card")) > 0


def test_TC08_type_filter_shows_only_that_type(driver):
    """Clicking the 'Syrups' filter leaves only syrups."""
    open_medicines(driver)
    click(driver, driver.find_element(By.CSS_SELECTOR, "#typeFilters button[data-type='Syrups']"))
    types = [text_of(t) for t in driver.find_elements(By.CSS_SELECTOR, "#productGrid .product-type")]
    assert types and all(t == "Syrups" for t in types)


def test_TC09_sort_by_price_low_to_high(driver):
    """'Price: Low to High' puts the cheapest product first."""
    open_medicines(driver)
    Select(driver.find_element(By.ID, "sortSelect")).select_by_value("price-asc")
    prices = [price_of(text_of(p)) for p in driver.find_elements(By.CSS_SELECTOR, "#productGrid .price")]
    assert prices == sorted(prices)


def test_TC10_add_to_cart_updates_the_badge(driver, shared):
    """Adding a product makes the cart badge show 1."""
    empty_the_cart(driver)
    open_medicines(driver)
    first_card = driver.find_element(By.CSS_SELECTOR, "#productGrid .product-card")
    shared["cart_product"] = text_of(first_card.find_element(By.TAG_NAME, "h3"))
    shared["cart_price"] = price_of(text_of(first_card.find_element(By.CSS_SELECTOR, ".price")))
    click(driver, first_card.find_element(By.CSS_SELECTOR, "button[data-add]"))
    wait_text(driver, ".cart-count", "1")


def test_TC11_cart_shows_the_product_and_total(driver, shared):
    """The cart lists the product and total = subtotal + delivery."""
    open_page(driver, "cart.html")
    wait_visible(driver, "#cartLayout")
    assert shared["cart_product"] in driver.find_element(By.ID, "cartList").text
    subtotal = price_of(driver.find_element(By.ID, "sumSubtotal").text)
    delivery_text = driver.find_element(By.ID, "sumDelivery").text
    delivery = 0 if "free" in delivery_text.lower() else price_of(delivery_text)
    total = price_of(driver.find_element(By.ID, "sumTotal").text)
    assert subtotal == shared["cart_price"]
    assert total == subtotal + delivery


def test_TC12_quantity_plus_button_doubles_the_subtotal(driver, shared):
    """Pressing + makes the quantity 2 and doubles the subtotal."""
    open_page(driver, "cart.html")
    wait_visible(driver, "#cartLayout")
    click(driver, driver.find_element(By.CSS_SELECTOR, "#cartList button[data-action='increase']"))
    wait(driver).until(lambda d: price_of(d.find_element(By.ID, "sumSubtotal").text) == shared["cart_price"] * 2)


def test_TC13_remove_button_empties_the_cart(driver):
    """Removing the only product shows the empty-cart message."""
    open_page(driver, "cart.html")
    wait_visible(driver, "#cartLayout")
    click(driver, driver.find_element(By.CSS_SELECTOR, "#cartList button[data-action='remove']"))
    wait_visible(driver, "#emptyCart")
    assert visible(driver, "#cartLayout") == []
