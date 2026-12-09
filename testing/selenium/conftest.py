"""
Shared setup for the ButtDoctor Selenium tests.

Settings (environment variables):
  BUTTDOCTOR_URL   website to test (default: the live GitHub Pages site)
  ADMIN_EMAIL      admin login email (default: farhaalmaq@gmail.com)
  ADMIN_PASSWORD   admin password (required for the admin tests)
  HEADLESS         set to 1 to run without opening a browser window
  CHROME_BINARY    optional: path to a specific Chrome/Chromium
  CHROMEDRIVER     optional: path to a specific chromedriver
                   (normally Selenium finds/downloads the right driver by itself)
"""
import os
import time

import pytest
from selenium import webdriver
from selenium.common.exceptions import ElementClickInterceptedException
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

BASE_URL = os.environ.get("BUTTDOCTOR_URL", "https://farhaalmaq-web.github.io/ButtDoctor-Pharmacy").rstrip("/")
ADMIN_EMAIL = os.environ.get("ADMIN_EMAIL", "farhaalmaq@gmail.com")
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "")
WAIT_SECONDS = 15


@pytest.fixture(scope="session")
def driver():
    """One Chrome window shared by all tests (closed at the end)."""
    options = webdriver.ChromeOptions()
    if os.environ.get("HEADLESS") == "1":
        options.add_argument("--headless=new")
    options.add_argument("--window-size=1366,900")
    options.add_argument("--no-sandbox")
    if os.environ.get("CHROME_BINARY"):
        options.binary_location = os.environ["CHROME_BINARY"]
    service = Service(os.environ["CHROMEDRIVER"]) if os.environ.get("CHROMEDRIVER") else Service()

    browser = webdriver.Chrome(service=service, options=options)
    yield browser
    browser.quit()


@pytest.fixture(scope="session")
def shared():
    """A place for tests to pass values to later tests (e.g. the order number)."""
    return {}


# ---------- Small helpers used by the tests ----------

def open_page(driver, path=""):
    """Open a page of the website, e.g. open_page(driver, "cart.html")."""
    driver.get(f"{BASE_URL}/{path}")


def wait(driver):
    return WebDriverWait(driver, WAIT_SECONDS)


def wait_visible(driver, css):
    return wait(driver).until(EC.visibility_of_element_located((By.CSS_SELECTOR, css)))


def wait_text(driver, css, text):
    wait(driver).until(EC.text_to_be_present_in_element((By.CSS_SELECTOR, css), text))


def click(driver, element):
    """Scroll the element to the middle of the screen and click it.
    (Cards on this site slide in with an animation, so retry briefly if something is in the way.)"""
    # Scroll the page until the element is in the middle of the screen.
    # behavior "instant" because the site uses smooth scrolling, and a few rounds
    # because sticky panels (like the cart summary) move while the page scrolls.
    driver.execute_script("arguments[0].scrollIntoView({block: 'nearest', behavior: 'instant'});", element)  # inner scroll boxes
    for _ in range(4):
        driver.execute_script(
            "const r = arguments[0].getBoundingClientRect();"
            "window.scrollBy({top: r.top + r.height / 2 - window.innerHeight / 2, behavior: 'instant'});", element)
    wait(driver).until(EC.element_to_be_clickable(element))
    for attempt in range(10):
        try:
            element.click()
            return
        except ElementClickInterceptedException:
            if attempt == 9:
                raise
            time.sleep(0.3)


def text_of(element):
    """The element's real text (ignores CSS like text-transform: uppercase)."""
    return element.get_attribute("textContent").strip()


def visible(driver, css):
    """All elements matching css that are currently shown on screen."""
    return [el for el in driver.find_elements(By.CSS_SELECTOR, css) if el.is_displayed()]


def type_into(driver, element_id, text):
    """Clear a text box and type into it."""
    box = driver.find_element(By.ID, element_id)
    box.clear()
    box.send_keys(text)


def login_as_admin(driver):
    """Open the admin page and log in (skips the login if already logged in)."""
    if not ADMIN_PASSWORD:
        pytest.skip("Set the ADMIN_PASSWORD environment variable to run the admin tests")
    if driver.current_url.split("?")[0].endswith("admin.html") and visible(driver, "#dashboardView"):
        return  # already on the dashboard
    open_page(driver, "admin.html")
    wait(driver).until(lambda d: visible(d, "#loginView") or visible(d, "#dashboardView"))
    if visible(driver, "#dashboardView"):
        return
    type_into(driver, "adminEmail", ADMIN_EMAIL)
    type_into(driver, "adminPassword", ADMIN_PASSWORD)
    click(driver, driver.find_element(By.ID, "loginButton"))
    wait_visible(driver, "#dashboardView")
