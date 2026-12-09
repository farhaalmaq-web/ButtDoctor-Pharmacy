"""Home page tests (TC-01 to TC-06)."""
from selenium.webdriver.common.by import By

from conftest import open_page, visible, wait, wait_visible

STORE_CATEGORIES = ["Medicines", "Medical Devices", "Vitamins & Supplements", "Skin & Beauty"]


def test_TC01_home_page_opens(driver):
    """The home page loads and shows the store name."""
    open_page(driver)
    assert "ButtDoctor" in driver.title
    assert driver.find_element(By.CSS_SELECTOR, ".logo").is_displayed()


def test_TC02_shows_the_4_store_categories(driver):
    """Exactly the 4 categories the store sells are shown."""
    open_page(driver)
    names = [h.get_attribute("textContent").strip() for h in driver.find_elements(By.CSS_SELECTOR, ".category-card h3")]
    assert names == STORE_CATEGORIES


def test_TC03_category_cards_show_product_counts(driver):
    """Each card shows how many products it has (loaded from the database)."""
    open_page(driver)
    wait(driver).until(lambda d: all(
        s.get_attribute("textContent").strip() for s in d.find_elements(By.CSS_SELECTOR, "[data-count-for]")))
    for span in driver.find_elements(By.CSS_SELECTOR, "[data-count-for]"):
        assert "product" in span.get_attribute("textContent")


def test_TC04_admin_login_button_in_header(driver):
    """The Admin Login button is the last item in the header (top-right corner)."""
    open_page(driver)
    last_link = driver.find_elements(By.CSS_SELECTOR, ".nav-links > li")[-1].find_element(By.TAG_NAME, "a")
    assert "admin-btn" in last_link.get_attribute("class")
    assert last_link.get_attribute("href").endswith("admin.html")


def test_TC05_category_search_finds_matching_category(driver):
    """Searching 'glucometer' leaves only Medical Devices."""
    open_page(driver)
    search = driver.find_element(By.ID, "categorySearch")
    search.send_keys("glucometer")
    # cards hidden by the search get the HTML "hidden" attribute
    shown = [card.find_element(By.TAG_NAME, "h3").get_attribute("textContent")
             for card in driver.find_elements(By.CSS_SELECTOR, ".category-card:not([hidden])")]
    assert shown == ["Medical Devices"]


def test_TC06_category_search_with_no_match_shows_message(driver):
    """A word that matches nothing shows the 'No categories found' message."""
    open_page(driver)
    driver.find_element(By.ID, "categorySearch").send_keys("xyzxyz")
    wait_visible(driver, "#noCategories")
    assert driver.find_elements(By.CSS_SELECTOR, ".category-card:not([hidden])") == []
