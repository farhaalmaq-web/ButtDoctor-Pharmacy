"""Admin login tests (TC-19 to TC-21)."""
from selenium.webdriver.common.by import By

from conftest import click, ADMIN_EMAIL, login_as_admin, open_page, type_into, visible, wait, wait_visible


def logout_if_logged_in(driver):
    open_page(driver, "admin.html")
    wait(driver).until(lambda d: visible(d, "#loginView") or visible(d, "#dashboardView"))
    if visible(driver, "#dashboardView"):
        click(driver, driver.find_element(By.ID, "logoutButton"))
        wait_visible(driver, "#loginView")


def test_TC19_admin_button_opens_login_form(driver):
    """Clicking Admin Login in the header opens the admin login form."""
    logout_if_logged_in(driver)
    open_page(driver)
    click(driver, driver.find_element(By.CSS_SELECTOR, ".admin-btn"))
    wait_visible(driver, "#loginView")
    assert driver.current_url.endswith("admin.html")
    assert driver.find_element(By.ID, "adminEmail").is_displayed()
    assert driver.find_element(By.ID, "adminPassword").is_displayed()


def test_TC20_wrong_password_is_refused(driver):
    """A wrong password shows an error and does not open the dashboard."""
    logout_if_logged_in(driver)
    type_into(driver, "adminEmail", ADMIN_EMAIL)
    type_into(driver, "adminPassword", "wrong-password-123")
    click(driver, driver.find_element(By.ID, "loginButton"))
    error = wait_visible(driver, "#loginError")
    assert "Wrong email or password" in error.text
    assert visible(driver, "#dashboardView") == []


def test_TC21_correct_password_opens_dashboard(driver):
    """The right email and password open the dashboard on the Orders tab."""
    logout_if_logged_in(driver)
    login_as_admin(driver)
    assert driver.find_element(By.ID, "ordersPanel").is_displayed()
    assert not driver.find_element(By.ID, "productsPanel").is_displayed()
