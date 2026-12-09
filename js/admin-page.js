/* =========================================================
   admin-page.js - Admin dashboard (admin.html)
   0. Login: only people in the Supabase "admins" table get in
   1. Stats (total, pending, today, revenue)
   2. Order list with search + status filter
   3. Change an order's status
   4. Send the customer a WhatsApp update (wa.me link with the message typed in)
   5. Delete one order / all orders
   6. Live updates: new orders appear without reloading
   7. Tabs: Orders | Products
   8. Products: list, search, add, edit, remove
   Orders, products and logins live in Supabase (see db.js).
   ========================================================= */

const setupView = document.getElementById("setupView");
const loginView = document.getElementById("loginView");
const dashboardView = document.getElementById("dashboardView");

const orderList = document.getElementById("orderList");
const orderSearch = document.getElementById("orderSearch");
const statusFilter = document.getElementById("statusFilter");
const orderCount = document.getElementById("orderCount");
const noOrders = document.getElementById("noOrders");

let orders = []; // the latest copy loaded from the database
let liveChannel = null;

// Show one of the three screens: "setup", "login" or "dashboard"
const showView = (view) => {
  setupView.hidden = view !== "setup";
  loginView.hidden = view !== "login";
  dashboardView.hidden = view !== "dashboard";
};

// "Out for Delivery" -> "status-out-for-delivery" (CSS colour class)
const statusClass = (status) => `status-${status.toLowerCase().replace(/\s+/g, "-")}`;

const formatDate = (iso) =>
  new Date(iso).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short" });

// Fill the status filter dropdown once
statusFilter.innerHTML += ORDER_STATUSES.map((status) => `<option value="${status}">${status}</option>`).join("");

/* ---------- 0. Login ---------- */
const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");
const loginButton = document.getElementById("loginButton");
const passwordInput = document.getElementById("adminPassword");

const showLoginError = (message) => {
  loginError.textContent = message;
  loginError.hidden = false;
};

document.getElementById("togglePassword").addEventListener("click", (event) => {
  const showing = passwordInput.type === "text";
  passwordInput.type = showing ? "password" : "text";
  event.target.textContent = showing ? "Show" : "Hide";
  event.target.setAttribute("aria-label", showing ? "Show password" : "Hide password");
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  loginError.hidden = true;

  const email = document.getElementById("adminEmail").value.trim();
  const password = passwordInput.value;
  if (!email || !password) {
    showLoginError("Please enter your email and password.");
    return;
  }

  loginButton.disabled = true;
  loginButton.textContent = "Logging in...";
  try {
    await adminSignIn(email, password);
    if (!(await checkIsAdmin())) {
      await adminSignOut();
      showLoginError("This account is not an admin.");
      return;
    }
    loginForm.reset();
    await openDashboard();
  } catch (error) {
    console.error(error);
    showLoginError(
      error.message === "Invalid login credentials"
        ? "Wrong email or password."
        : "Could not log in. Please check your internet connection and try again."
    );
  } finally {
    loginButton.disabled = false;
    loginButton.textContent = "Log in";
  }
});

document.getElementById("logoutButton").addEventListener("click", async () => {
  if (liveChannel) {
    db.removeChannel(liveChannel);
    liveChannel = null;
  }
  orders = [];
  orderList.innerHTML = "";
  productAdminList.innerHTML = "";
  showTab("orders");
  await adminSignOut();
  showView("login");
});

/* ---------- Load orders from the database ---------- */
const loadOrders = async () => {
  try {
    orders = await fetchOrders();
    renderOrders();
  } catch (error) {
    console.error(error);
    showToast("Could not load orders. Check your internet connection.");
  }
};

const openDashboard = async () => {
  const user = await getCurrentUser();
  document.getElementById("adminWho").textContent = user ? user.email : "";
  showView("dashboard");
  await Promise.all([loadOrders(), loadAdminProducts()]);

  // 6. Live updates: reload whenever an order is added, changed or deleted
  if (!liveChannel) liveChannel = watchOrders(loadOrders);
};

document.getElementById("refreshOrders").addEventListener("click", loadOrders);

/* ---------- 1. Stats ---------- */
const renderStats = () => {
  const today = new Date().toDateString();
  const revenue = orders
    .filter((order) => order.status !== "Cancelled")
    .reduce((sum, order) => sum + order.total, 0);

  document.getElementById("statTotal").textContent = orders.length;
  document.getElementById("statPending").textContent = orders.filter((order) => order.status === "Pending").length;
  document.getElementById("statToday").textContent = orders.filter(
    (order) => new Date(order.placedAt).toDateString() === today
  ).length;
  document.getElementById("statRevenue").textContent = formatPrice(revenue);
};

/* ---------- 2. Order cards ---------- */
const createOrderCard = (order) => {
  const status = order.status;
  const items = order.items
    .map(
      (item) =>
        `<li><span>${escapeHTML(item.name)} × ${item.qty}${item.rx ? ' <span class="rx-badge">℞</span>' : ""}</span><span>${formatPrice(item.price * item.qty)}</span></li>`
    )
    .join("");

  const whatsappButton = order.whatsappUpdates
    ? `<a class="btn btn-whatsapp btn-sm" data-wa="${escapeHTML(order.orderId)}" target="_blank" rel="noopener"
         href="${whatsappLink(toWhatsAppNumber(order.phone), buildCustomerMessage(order))}">📲 Send "${status}" on WhatsApp</a>`
    : `<span class="wa-off">Customer turned off WhatsApp updates. Please call them.</span>`;

  return `
    <article class="order-card ${statusClass(status)}">
      <div class="order-head">
        <div>
          <h3>${escapeHTML(order.orderId)}</h3>
          <span class="order-date">Placed ${formatDate(order.placedAt)}</span>
        </div>
        <span class="status-badge">${status}</span>
      </div>

      <div class="order-body">
        <div>
          <p>👤 <strong>${escapeHTML(order.name)}</strong></p>
          <p>📞 <a href="tel:${escapeHTML(order.phone)}">${escapeHTML(order.phone)}</a></p>
          <p>📍 ${escapeHTML(order.address)}</p>
          <p>💵 ${escapeHTML(order.payment)}</p>
        </div>
        <ul class="order-items">
          ${items}
          <li class="order-total"><span>Total</span><span>${formatPrice(order.total)}</span></li>
        </ul>
      </div>

      <div class="order-actions">
        <label>
          Status:
          <select data-status="${escapeHTML(order.orderId)}" aria-label="Status of ${escapeHTML(order.orderId)}">
            ${ORDER_STATUSES.map((s) => `<option ${s === status ? "selected" : ""}>${s}</option>`).join("")}
          </select>
        </label>
        ${whatsappButton}
        <button type="button" class="link-btn danger" data-delete="${escapeHTML(order.orderId)}">Delete</button>
      </div>
    </article>
  `;
};

const renderOrders = () => {
  renderStats();

  const term = orderSearch.value.trim().toLowerCase();
  const filtered = orders
    .filter((order) => statusFilter.value === "All" || order.status === statusFilter.value)
    .filter((order) =>
      [order.orderId, order.name, order.phone].some((field) => field.toLowerCase().includes(term))
    );

  orderList.innerHTML = filtered.map(createOrderCard).join("");
  noOrders.hidden = filtered.length > 0;
  noOrders.querySelector("h3").textContent = orders.length ? "No matching orders" : "No orders yet";
  orderCount.textContent = orders.length ? `Showing ${filtered.length} of ${orders.length} orders` : "";
};

orderSearch.addEventListener("input", renderOrders);
statusFilter.addEventListener("change", renderOrders);

/* ---------- 3. Change status ---------- */
orderList.addEventListener("change", async (event) => {
  const select = event.target.closest("select[data-status]");
  if (!select) return;

  const orderId = select.dataset.status;
  select.disabled = true;
  try {
    const updated = await updateOrderStatus(orderId, select.value);
    orders = orders.map((order) => (order.orderId === orderId ? updated : order));
  } catch (error) {
    console.error(error);
    showToast("Could not change the status. Please try again.");
    renderOrders(); // put the dropdown back to the saved status
    return;
  }
  renderOrders();

  // Point the admin at the WhatsApp button so the customer gets told
  const waButton = orderList.querySelector(`[data-wa="${CSS.escape(orderId)}"]`);
  if (waButton) {
    waButton.classList.add("pulse");
    showToast(`${orderId} is now "${select.value}". Tap the WhatsApp button to tell the customer.`);
  } else {
    showToast(`${orderId} is now "${select.value}".`);
  }
});

/* ---------- 5. Delete ---------- */
orderList.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-delete]");
  if (!button) return;
  const orderId = button.dataset.delete;
  if (!confirm(`Delete order ${orderId}? This cannot be undone.`)) return;

  try {
    await deleteOrder(orderId);
    orders = orders.filter((order) => order.orderId !== orderId);
    renderOrders();
    showToast(`Order ${orderId} deleted`);
  } catch (error) {
    console.error(error);
    showToast("Could not delete the order. Please try again.");
  }
});

document.getElementById("clearOrders").addEventListener("click", async () => {
  if (!orders.length) return;
  if (!confirm("Delete ALL orders? This cannot be undone.")) return;

  try {
    await deleteAllOrders();
    orders = [];
    renderOrders();
    showToast("All orders deleted");
  } catch (error) {
    console.error(error);
    showToast("Could not delete the orders. Please try again.");
  }
});

/* ---------- 7. Tabs: Orders | Products ---------- */
const tabs = {
  orders: { button: document.getElementById("ordersTab"), panel: document.getElementById("ordersPanel") },
  products: { button: document.getElementById("productsTab"), panel: document.getElementById("productsPanel") }
};

const showTab = (name) => {
  Object.entries(tabs).forEach(([tabName, tab]) => {
    const selected = tabName === name;
    tab.button.classList.toggle("active", selected);
    tab.button.setAttribute("aria-selected", selected);
    tab.button.tabIndex = selected ? 0 : -1;
    tab.panel.hidden = !selected;
  });
};

tabs.orders.button.addEventListener("click", () => showTab("orders"));
tabs.products.button.addEventListener("click", () => showTab("products"));

// Left / right arrow keys move between the tabs
document.querySelector(".admin-tabs").addEventListener("keydown", (event) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  const next = tabs.orders.button.classList.contains("active") ? "products" : "orders";
  showTab(next);
  tabs[next].button.focus();
});

/* ---------- 8. Products ---------- */
const productAdminList = document.getElementById("productAdminList");
const productAdminSearch = document.getElementById("productAdminSearch");
const productCategoryFilter = document.getElementById("productCategoryFilter");
const productAdminCount = document.getElementById("productAdminCount");
const noAdminProducts = document.getElementById("noAdminProducts");
const productTabCount = document.getElementById("productTabCount");

const productDialog = document.getElementById("productDialog");
const productForm = document.getElementById("productForm");
const productFormError = document.getElementById("productFormError");
const saveProductButton = document.getElementById("saveProductButton");
const pCategory = document.getElementById("pCategory");
const pType = document.getElementById("pType");
const pIcon = document.getElementById("pIcon");
const iconOptions = document.getElementById("iconOptions");

let editingProductId = null; // null = adding a new product

// Category dropdowns (filter + form) are filled once from data.js
const categoryOptions = (withIcons) =>
  categories
    .map((category) => `<option value="${escapeHTML(category.name)}">${withIcons ? `${category.icon} ` : ""}${escapeHTML(category.name)}</option>`)
    .join("");
productCategoryFilter.innerHTML += categoryOptions(true);
pCategory.innerHTML = categoryOptions(false); // no emoji here so long names fit the narrow box

// The "Type" dropdown follows the chosen category
const fillTypeOptions = (categoryName, selectedType) => {
  const category = getCategoryByName(categoryName);
  const types = category ? category.items : [];
  pType.innerHTML = types
    .map((type) => `<option value="${escapeHTML(type)}" ${type === selectedType ? "selected" : ""}>${escapeHTML(type)}</option>`)
    .join("");
};
pCategory.addEventListener("change", () => fillTypeOptions(pCategory.value));

// Ready-made emoji choices for the product picture
const ICON_CHOICES = ["💊", "🧪", "💉", "🧴", "🩺", "🩸", "🌡️", "💨", "🍊", "🥛", "💪", "🐟", "🧼", "🦷", "🌸",
  "👶", "🍼", "🤰", "🫧", "☀️", "✨", "🩹", "☁️", "🧰", "🥤", "⚡", "🍬", "🍵", "🌿", "💧", "🍯", "🦵", "🦴",
  "🧣", "🩼", "🛏️", "🚶", "📅", "🦯", "👁️", "🔵", "👂", "👓"];

iconOptions.innerHTML = ICON_CHOICES
  .map((icon) => `<button type="button" class="icon-option" data-icon="${icon}" aria-label="Use ${icon}">${icon}</button>`)
  .join("");

const highlightIcon = () => {
  iconOptions.querySelectorAll(".icon-option").forEach((button) => {
    button.classList.toggle("active", button.dataset.icon === pIcon.value.trim());
  });
};

iconOptions.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-icon]");
  if (!button) return;
  pIcon.value = button.dataset.icon;
  highlightIcon();
  if (document.getElementById("pIconError").textContent) validateProductField("pIcon");
});
pIcon.addEventListener("input", highlightIcon);

/* Load + list */
const loadAdminProducts = async () => {
  try {
    await loadProducts();
    renderAdminProducts();
  } catch (error) {
    console.error(error);
    showToast("Could not load products. Check your internet connection.");
  }
};

const createAdminProductRow = (product) => `
  <article class="admin-product-row">
    <div class="admin-product-icon" aria-hidden="true">${escapeHTML(product.icon)}</div>
    <div class="admin-product-info">
      <h3>${escapeHTML(product.name)}</h3>
      <p>${escapeHTML(product.category)} · ${escapeHTML(product.type)} · ${escapeHTML(product.pack)}</p>
      ${product.rx ? '<span class="rx-badge">℞ Prescription</span>' : ""}
    </div>
    <span class="admin-product-price">${formatPrice(product.price)}</span>
    <div class="admin-product-actions">
      <button type="button" class="btn btn-outline btn-sm" data-edit-product="${product.id}" aria-label="Edit ${escapeHTML(product.name)}">✏️ Edit</button>
      <button type="button" class="link-btn danger" data-remove-product="${product.id}" aria-label="Remove ${escapeHTML(product.name)}">Remove</button>
    </div>
  </article>
`;

const renderAdminProducts = () => {
  const term = productAdminSearch.value.trim().toLowerCase();
  const category = productCategoryFilter.value;

  const filtered = products.filter(
    (product) =>
      (category === "All" || product.category === category) &&
      [product.name, product.type, product.pack].some((field) => field.toLowerCase().includes(term))
  );

  productAdminList.innerHTML = filtered.map(createAdminProductRow).join("");
  noAdminProducts.hidden = filtered.length > 0;
  productAdminCount.textContent = `Showing ${filtered.length} of ${products.length} products`;
  productTabCount.textContent = products.length;
};

productAdminSearch.addEventListener("input", renderAdminProducts);
productCategoryFilter.addEventListener("change", renderAdminProducts);

/* Add / Edit form */
// Each check returns an error message, or "" when the value is fine
const productValidators = {
  pName: (value) => {
    if (!value) return "Please enter the product name.";
    if (value.length < 2) return "Name must be at least 2 characters.";
    if (value.length > 100) return "Name can be at most 100 characters.";
    const duplicate = products.find(
      (product) =>
        product.id !== editingProductId &&
        product.name.toLowerCase() === value.toLowerCase() &&
        product.pack.toLowerCase() === document.getElementById("pPack").value.trim().toLowerCase()
    );
    if (duplicate) return "A product with this name and pack size already exists.";
    return "";
  },
  pCategory: (value) => (getCategoryByName(value) ? "" : "Please choose a category."),
  pType: (value) => {
    const category = getCategoryByName(pCategory.value);
    return category && category.items.includes(value) ? "" : "Please choose a type.";
  },
  pPack: (value) => {
    if (!value) return "Please enter the pack size, e.g. 20 tablets.";
    if (value.length > 50) return "Pack size can be at most 50 characters.";
    return "";
  },
  pPrice: (value) => {
    if (!value) return "Please enter the price.";
    const price = Number(value);
    if (!Number.isInteger(price)) return "Price must be a whole number of rupees.";
    if (price < 1) return "Price must be at least Rs. 1.";
    if (price > 1000000) return "Price can be at most Rs. 1,000,000.";
    return "";
  },
  pIcon: (value) => {
    if (!value) return "Please pick an emoji for the product picture.";
    if (value.length > 8) return "Use a single emoji.";
    return "";
  }
};

const validateProductField = (fieldId) => {
  const input = document.getElementById(fieldId);
  const message = productValidators[fieldId](input.value.trim());
  document.getElementById(`${fieldId}Error`).textContent = message;
  input.classList.toggle("invalid", Boolean(message));
  return !message;
};

// Re-check a field while the admin fixes it
productForm.addEventListener("input", (event) => {
  const fieldId = event.target.id;
  if (productValidators[fieldId] && document.getElementById(`${fieldId}Error`).textContent) {
    validateProductField(fieldId);
  }
});

const clearProductErrors = () => {
  Object.keys(productValidators).forEach((fieldId) => {
    document.getElementById(`${fieldId}Error`).textContent = "";
    document.getElementById(fieldId).classList.remove("invalid");
  });
  productFormError.hidden = true;
};

// product = undefined -> empty form for a new product
const openProductDialog = (product) => {
  editingProductId = product ? product.id : null;
  clearProductErrors();
  productForm.reset();

  document.getElementById("productDialogTitle").textContent = product ? "Edit Product" : "Add Product";
  saveProductButton.textContent = product ? "Save Changes" : "Add Product";

  // New products start in the category picked in the filter (if any)
  const categoryName = product
    ? product.category
    : productCategoryFilter.value !== "All" ? productCategoryFilter.value : categories[0].name;
  pCategory.value = categoryName;
  fillTypeOptions(categoryName, product ? product.type : undefined);

  document.getElementById("pName").value = product ? product.name : "";
  document.getElementById("pPack").value = product ? product.pack : "";
  document.getElementById("pPrice").value = product ? product.price : "";
  pIcon.value = product ? product.icon : getCategoryByName(categoryName).icon;
  document.getElementById("pRx").checked = product ? product.rx : false;
  highlightIcon();

  productDialog.showModal();
  document.getElementById("pName").focus();
};

const closeProductDialog = () => productDialog.close();

document.getElementById("addProductButton").addEventListener("click", () => openProductDialog());
productDialog.querySelectorAll("[data-close-dialog]").forEach((button) => button.addEventListener("click", closeProductDialog));

// Clicking the dark area outside the box closes it
productDialog.addEventListener("click", (event) => {
  if (event.target === productDialog) closeProductDialog();
});

// A friendly message for errors coming back from the database
const productErrorMessage = (error) => {
  if (error.code === "42501") return "Your login is not allowed to change products. Please log in again as an admin.";
  if (error.code === "23514") return "The database refused one of the values. Please check the form and try again.";
  return "Could not save the product. Please check your internet connection and try again.";
};

productForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  productFormError.hidden = true;

  // Run every check so all errors show at once
  const results = Object.keys(productValidators).map(validateProductField);
  if (results.includes(false)) {
    productForm.querySelector(".invalid").focus();
    return;
  }

  const product = {
    name: document.getElementById("pName").value.trim(),
    category: pCategory.value,
    type: pType.value,
    pack: document.getElementById("pPack").value.trim(),
    price: Number(document.getElementById("pPrice").value),
    icon: pIcon.value.trim(),
    rx: document.getElementById("pRx").checked
  };

  saveProductButton.disabled = true;
  saveProductButton.textContent = "Saving...";
  const isEditing = editingProductId !== null;

  try {
    if (isEditing) {
      const saved = await updateProduct(editingProductId, product);
      products = products.map((item) => (item.id === saved.id ? saved : item));
    } else {
      const saved = await addProduct(product);
      products = [...products, saved];
    }
  } catch (error) {
    console.error(error);
    productFormError.textContent = productErrorMessage(error);
    productFormError.hidden = false;
    return;
  } finally {
    saveProductButton.disabled = false;
    saveProductButton.textContent = isEditing ? "Save Changes" : "Add Product";
  }

  closeProductDialog();
  renderAdminProducts();
  showToast(isEditing ? `✓ ${product.name} updated` : `✓ ${product.name} added to the store`);
});

/* Edit + Remove buttons on each row */
productAdminList.addEventListener("click", async (event) => {
  const editButton = event.target.closest("button[data-edit-product]");
  if (editButton) {
    openProductDialog(getProductById(editButton.dataset.editProduct));
    return;
  }

  const removeButton = event.target.closest("button[data-remove-product]");
  if (!removeButton) return;
  const product = getProductById(removeButton.dataset.removeProduct);
  if (!product) return;
  if (!confirm(`Remove "${product.name}" from the store?\n\nCustomers will no longer see it. Old orders keep their copy of it.`)) return;

  removeButton.disabled = true;
  try {
    await deleteProduct(product.id);
    products = products.filter((item) => item.id !== product.id);
    renderAdminProducts();
    showToast(`${product.name} removed from the store`);
  } catch (error) {
    console.error(error);
    removeButton.disabled = false;
    showToast(error.code === "42501" ? "Your login is not allowed to remove products." : "Could not remove the product. Please try again.");
  }
});

/* ---------- Start: which screen do we show? ---------- */
const startAdmin = async () => {
  if (!db) {
    showView("setup");
    return;
  }

  // If the session runs out while the page is open, go back to the login form
  db.auth.onAuthStateChange((authEvent) => {
    if (authEvent === "SIGNED_OUT") showView("login");
  });

  // Already logged in from before (Supabase remembers the session)?
  try {
    if ((await getCurrentUser()) && (await checkIsAdmin())) {
      await openDashboard();
      return;
    }
  } catch (error) {
    console.error(error);
  }
  showView("login");
};

startAdmin();
