"""Admin order management tests (TC-31 to TC-34).

Uses the order placed in TC-18, then deletes it so the store stays clean.
"""
import pytest
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import Select

from conftest import click, login_as_admin, visible, wait, wait_visible


def find_order(driver, order_id):
    login_as_admin(driver)
    search = driver.find_element(By.ID, "orderSearch")
    search.clear()
    search.send_keys(order_id)
    cards = driver.find_elements(By.CSS_SELECTOR, "#orderList .order-card")
    return cards[0] if cards else None


@pytest.fixture
def order_id(shared):
    if "order_id" not in shared:
        pytest.skip("TC-18 did not place an order")
    return shared["order_id"]


def test_TC31_new_order_appears_for_admin(driver, order_id):
    """The order placed in TC-18 shows up as Pending with the customer's details."""
    login_as_admin(driver)
    wait(driver).until(lambda d: find_order(d, order_id) is not None)
    card = find_order(driver, order_id)
    assert "Pending" in card.find_element(By.CSS_SELECTOR, ".status-badge").text
    assert "Selenium Test Customer" in card.text
    assert "03001234567" in card.text


def test_TC32_admin_changes_order_status(driver, order_id):
    """Changing the status to Confirmed is saved and shown on the order."""
    card = find_order(driver, order_id)
    Select(card.find_element(By.CSS_SELECTOR, "select[data-status]")).select_by_visible_text("Confirmed")
    wait(driver).until(lambda d: "Confirmed" in find_order(d, order_id).find_element(By.CSS_SELECTOR, ".status-badge").text)


def test_TC33_admin_deletes_the_order(driver, order_id):
    """Delete asks for confirmation, then the order is gone."""
    card = find_order(driver, order_id)
    click(driver, card.find_element(By.CSS_SELECTOR, "button[data-delete]"))
    driver.switch_to.alert.accept()
    wait(driver).until(lambda d: find_order(d, order_id) is None)


def test_TC34_logout_returns_to_login(driver):
    """Log out goes back to the login form."""
    login_as_admin(driver)
    click(driver, driver.find_element(By.ID, "logoutButton"))
    wait_visible(driver, "#loginView")
    assert visible(driver, "#dashboardView") == []
