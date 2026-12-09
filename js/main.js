/* =========================================================
   main.js - Home page (index.html)
   1. Intro title letter animation
   2. Render category cards + search filter
   3. Reveal cards when they scroll into view (scroll listener)
   4. Header style + active link follow the scroll position (scroll listener)
   Uses `categories` from data.js and the products loaded by db.js.
   ========================================================= */

/* ---------- 1. Intro title: wrap each letter in a <span> so it can animate ---------- */
const animateIntroTitle = () => {
  const title = document.getElementById("introTitle");
  const text = title.textContent;

  // aria-label keeps the word readable for screen readers
  title.setAttribute("aria-label", text);

  title.innerHTML = [...text]
    .map(
      (letter, index) =>
        // each letter starts 0.06s after the previous one
        `<span class="letter" aria-hidden="true" style="animation-delay: ${0.6 + index * 0.06}s">${letter}</span>`
    )
    .join("");
};

/* ---------- 2. Render categories + search ---------- */
const categoryGrid = document.getElementById("categoryGrid");
const categorySearch = document.getElementById("categorySearch");
const noCategories = document.getElementById("noCategories");

let productsLoaded = false; // the product counts appear once the database answers

const countLabel = (categoryName) => {
  const count = countProductsIn(categoryName);
  return `${count} product${count === 1 ? "" : "s"}`;
};

// HTML for one category card: the whole card is a link to that category's products
const createCategoryCard = (category) => `
  <a class="category-card" href="products.html?category=${encodeURIComponent(category.name)}">
    <div class="category-icon" aria-hidden="true">${category.icon}</div>
    <h3>${category.name}</h3>
    <p>${category.description}</p>
    <ul class="category-items">
      ${category.items.map((item) => `<li>${item}</li>`).join("")}
    </ul>
    <div class="category-footer">
      <span class="category-count" data-count-for="${category.name}">${productsLoaded ? countLabel(category.name) : ""}</span>
      <span class="shop-now">Shop now →</span>
    </div>
  </a>
`;

const renderCategories = () => {
  const term = categorySearch.value.trim().toLowerCase();

  // Match the search word against the category name, description OR its items
  // (so searching "glucometer" finds "Medical Devices")
  const filtered = categories.filter(
    (category) =>
      category.name.toLowerCase().includes(term) ||
      category.description.toLowerCase().includes(term) ||
      category.items.some((item) => item.toLowerCase().includes(term))
  );

  categoryGrid.innerHTML = filtered.map(createCategoryCard).join("");
  noCategories.hidden = filtered.length > 0;

  // New cards that are already on screen should appear straight away
  revealCards();
};

/* ---------- 3. Reveal cards when they scroll into view ---------- */
const revealCards = () => {
  const triggerPoint = window.innerHeight * 0.9; // 90% down the screen

  // Only check cards that are still hidden
  categoryGrid.querySelectorAll(".category-card:not(.show)").forEach((card) => {
    if (card.getBoundingClientRect().top < triggerPoint) {
      card.classList.add("show"); // CSS fades it in
    }
  });
};

/* ---------- 4. Header: transparent over the intro, solid once you scroll ---------- */
const siteHeader = document.getElementById("siteHeader");
const intro = document.getElementById("intro");
const homeLink = document.querySelector('.nav-links a[href="#intro"]');
const categoriesLink = document.querySelector('.nav-links a[href="#categories"]');

const updateHeader = () => {
  // Near the top -> see-through header with white text over the green intro
  siteHeader.classList.toggle("on-intro", window.scrollY < 40);

  // Highlight "Home" while on the intro, "Categories" once past it
  const pastIntro = window.scrollY > intro.offsetHeight * 0.6;
  homeLink.classList.toggle("active", !pastIntro);
  categoriesLink.classList.toggle("active", pastIntro);
};

// Everything that depends on the scroll position runs on every scroll
const handleScroll = () => {
  updateHeader();
  revealCards();
};

/* ---------- Run ---------- */
animateIntroTitle();
renderCategories();

// Fetch the products in the background, then redraw the cards with their counts
loadProducts()
  .then(() => {
    productsLoaded = true;
    // Fill in the counts on the cards already on screen (no redraw, so no flicker)
    categoryGrid.querySelectorAll("[data-count-for]").forEach((span) => {
      span.textContent = countLabel(span.dataset.countFor);
    });
  })
  .catch((error) => console.error("Could not load products", error));
handleScroll(); // correct state if the page opens already scrolled (e.g. after a refresh)

window.addEventListener("scroll", handleScroll, { passive: true });
window.addEventListener("resize", handleScroll);
categorySearch.addEventListener("input", renderCategories);
