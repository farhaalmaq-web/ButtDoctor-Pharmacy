/* =========================================================
   products.js - Products page (products.html?category=Medicines)
   1. Read the category from the URL and fill the banner
   2. Type filter buttons (e.g. Tablets & Capsules, Syrups...)
   3. Search + sort
   4. Render product cards
   5. Add to Cart
   Products come from the database (loadProducts in db.js).
   ========================================================= */

const productGrid = document.getElementById("productGrid");
const typeFilters = document.getElementById("typeFilters");
const productSearch = document.getElementById("productSearch");
const sortSelect = document.getElementById("sortSelect");
const resultCount = document.getElementById("resultCount");
const noProducts = document.getElementById("noProducts");

/* ---------- 1. Which category? ---------- */
// products.html?category=Medicines  ->  "Medicines"
const categoryParam = new URLSearchParams(window.location.search).get("category");
const currentCategory = getCategoryByName(categoryParam); // undefined = show all products

let activeType = "All"; // currently selected filter button
let productsReady = false; // true once the database has sent the products

const fillBanner = () => {
  if (!currentCategory) return; // keep the "All Products" banner

  document.getElementById("bannerIcon").textContent = currentCategory.icon;
  document.getElementById("bannerTitle").textContent = currentCategory.name;
  document.getElementById("bannerText").textContent = currentCategory.description;
  document.getElementById("crumbName").textContent = currentCategory.name;
  document.title = `${currentCategory.name} | ButtDoctor`;
};

/* ---------- 2. Type filter buttons ---------- */
const renderTypeFilters = () => {
  // Without a category there are no types to filter by
  if (!currentCategory) {
    typeFilters.hidden = true;
    return;
  }

  const types = ["All", ...currentCategory.items];
  typeFilters.innerHTML = types
    .map(
      (type) =>
        `<button type="button" class="chip ${type === activeType ? "active" : ""}" data-type="${type}" aria-pressed="${type === activeType}">${type}</button>`
    )
    .join("");
};

typeFilters.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-type]");
  if (!button) return;
  activeType = button.dataset.type;
  renderTypeFilters();
  renderProducts();
});

/* ---------- 3 + 4. Filter, sort and render products ---------- */
const sortProducts = (list) => {
  const sorted = [...list]; // copy so the original order in data.js is kept
  switch (sortSelect.value) {
    case "price-asc":
      return sorted.sort((a, b) => a.price - b.price);
    case "price-desc":
      return sorted.sort((a, b) => b.price - a.price);
    case "name":
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    default:
      return sorted;
  }
};

// Make one card: copy the <template> from products.html and fill in its data-field parts
const productCardTemplate = document.getElementById("productCardTemplate");

const createProductCard = (product) => {
  const card = productCardTemplate.content.firstElementChild.cloneNode(true);
  const field = (name) => card.querySelector(`[data-field="${name}"]`);

  field("icon").textContent = product.icon;
  field("type").textContent = product.type;
  field("name").textContent = product.name;
  field("pack").textContent = product.pack;
  field("price").textContent = formatPrice(product.price);
  field("rx").hidden = !product.rx; // badge only for prescription products
  field("add").dataset.add = product.id; // the Add to Cart click below reads this
  return card;
};

const renderProducts = () => {
  if (!productsReady) return; // still loading
  const term = productSearch.value.trim().toLowerCase();

  const filtered = products.filter((product) => {
    const inCategory = !currentCategory || product.category === currentCategory.name;
    const matchesType = activeType === "All" || product.type === activeType;
    const matchesSearch =
      product.name.toLowerCase().includes(term) || product.type.toLowerCase().includes(term);
    return inCategory && matchesType && matchesSearch;
  });

  const sorted = sortProducts(filtered);

  productGrid.replaceChildren(...sorted.map(createProductCard));
  noProducts.hidden = sorted.length > 0;
  resultCount.textContent = `Showing ${sorted.length} product${sorted.length === 1 ? "" : "s"}`;
};

productSearch.addEventListener("input", renderProducts);
sortSelect.addEventListener("change", renderProducts);

/* ---------- 5. Add to Cart (event delegation on the grid) ---------- */
productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-add]");
  if (!button) return;

  const product = getProductById(button.dataset.add);
  if (!product) return;
  const added = addToCart(product.id);

  if (!added) {
    showToast(`You can order at most ${MAX_QTY} of ${product.name}.`);
    return;
  }

  showToast(`✓ ${product.name} added to cart`);

  // Short "Added" feedback on the button itself
  button.textContent = "✓ Added";
  button.classList.add("added");
  setTimeout(() => {
    button.textContent = "Add to Cart";
    button.classList.remove("added");
  }, 1200);
});

/* ---------- Run ---------- */
const showLoadError = () => {
  resultCount.textContent = "";
  noProducts.querySelector(".empty-icon").textContent = "⚠️";
  noProducts.querySelector("h3").textContent = "Could not load products";
  noProducts.querySelector("p").textContent = "Please check your internet connection and refresh the page.";
  noProducts.hidden = false;
};

const startProductsPage = async () => {
  fillBanner();
  renderTypeFilters();
  resultCount.textContent = "Loading products...";
  try {
    await loadProducts();
  } catch (error) {
    console.error(error);
    showLoadError();
    return;
  }
  productsReady = true;
  renderProducts();
};

startProductsPage();
