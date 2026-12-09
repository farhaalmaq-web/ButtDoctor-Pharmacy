/* =========================================================
   main.js - Home page (index.html)
   1. Intro title letter animation
   2. Category search + product counts (the cards themselves are in index.html)
   3. Reveal cards when they scroll into view (scroll listener)
   4. Header style + active link follow the scroll position (scroll listener)
   Product counts come from the database (loadProducts in db.js).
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

/* ---------- 2. Category search + product counts ----------
   The category cards themselves are written in index.html.
   JavaScript only hides the cards that don't match the search,
   and fills in how many products each category has (from the database). */
const categoryGrid = document.getElementById("categoryGrid");
const categorySearch = document.getElementById("categorySearch");
const noCategories = document.getElementById("noCategories");
const categoryCards = categoryGrid.querySelectorAll(".category-card");

// Search matches anything written on the card: name, description or its items
// (so searching "glucometer" finds "Medical Devices")
const filterCategories = () => {
  const term = categorySearch.value.trim().toLowerCase();
  let shown = 0;

  categoryCards.forEach((card) => {
    const matches = card.textContent.toLowerCase().includes(term);
    card.hidden = !matches;
    if (matches) shown += 1;
  });

  noCategories.hidden = shown > 0;
  revealCards(); // cards that come back into view should fade in
};

// "8 products" at the bottom of each card
const fillProductCounts = async () => {
  try {
    await loadProducts(); // db.js
  } catch (error) {
    console.error("Could not load products", error);
    return; // the cards still work, just without the counts
  }
  categoryGrid.querySelectorAll("[data-count-for]").forEach((span) => {
    const count = countProductsIn(span.dataset.countFor);
    span.textContent = `${count} product${count === 1 ? "" : "s"}`;
  });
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
handleScroll(); // correct state if the page opens already scrolled (e.g. after a refresh)
fillProductCounts();

window.addEventListener("scroll", handleScroll, { passive: true });
window.addEventListener("resize", handleScroll);
categorySearch.addEventListener("input", filterCategories);
