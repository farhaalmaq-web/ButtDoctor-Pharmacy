/* =========================================================
   admin-page.js - Admin dashboard (admin.html)
   0. Login: only people in the Supabase "admins" table get in
   1. Stats (total, pending, today, revenue)
   2. Order list with search + status filter
   3. Change an order's status
   4. Send the customer a WhatsApp update (wa.me link with the message typed in)
   5. Delete one order / all orders
   6. Live updates: new orders appear without reloading
   Orders and logins live in Supabase (see db.js).
   The Products tab has its own file: js/admin-products.js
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
  document.getElementById("tabOrders").checked = true; // open on the Orders tab next time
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
  await Promise.all([loadOrders(), loadAdminProducts()]); // loadAdminProducts is in admin-products.js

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
