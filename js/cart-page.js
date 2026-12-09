/* =========================================================
   cart-page.js - Cart page (cart.html)
   1. Show cart items with quantity controls
   2. Order summary (subtotal, delivery, total)
   3. Checkout form validation
   4. Place order -> save it in Supabase (db.js), empty the cart, show confirmation
   Products and prices come from the database (loadProducts in db.js).
   ========================================================= */

const DELIVERY_FEE = 150;
const FREE_DELIVERY_FROM = 2000; // orders of Rs. 2,000 or more get free delivery

const cartLayout = document.getElementById("cartLayout");
const cartList = document.getElementById("cartList");
const emptyCart = document.getElementById("emptyCart");
const checkoutForm = document.getElementById("checkoutForm");
const orderSuccess = document.getElementById("orderSuccess");
const cartLoading = document.getElementById("cartLoading");

/* ---------- Helpers ---------- */

// Join each cart line with its product details (skips products the admin removed)
const getCartDetails = () =>
  getCart()
    .map((item) => ({ ...item, product: getProductById(item.id) }))
    .filter((item) => item.product);

// Drop cart lines whose product no longer exists. Returns how many were dropped.
const removeMissingProducts = () => {
  const cart = getCart();
  const kept = cart.filter((item) => getProductById(item.id));
  if (kept.length !== cart.length) saveCart(kept);
  return cart.length - kept.length;
};

// Work out all the money values in one place
const calculateTotals = (items) => {
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
  return { subtotal, delivery, total: subtotal + delivery };
};

/* ---------- 1 + 2. Render cart and summary ---------- */
const renderCart = () => {
  const items = getCartDetails();

  // Empty cart -> show the empty message instead of the layout
  const isEmpty = items.length === 0;
  cartLayout.hidden = isEmpty;
  emptyCart.hidden = !isEmpty || !orderSuccess.hidden; // not after a successful order
  if (isEmpty) return;

  cartList.innerHTML = items
    .map(
      (item) => `
      <li class="cart-item">
        <div class="cart-item-icon" aria-hidden="true">${escapeHTML(item.product.icon)}</div>
        <div class="cart-item-info">
          <h3>${escapeHTML(item.product.name)}</h3>
          <p>${escapeHTML(item.product.pack)} · ${formatPrice(item.product.price)} each</p>
          ${item.product.rx ? `<span class="rx-badge">℞ Prescription required</span>` : ""}
        </div>
        <div class="qty-control" aria-label="Quantity">
          <button type="button" data-action="decrease" data-id="${item.id}" aria-label="Decrease quantity" ${item.qty <= 1 ? "disabled" : ""}>−</button>
          <span>${item.qty}</span>
          <button type="button" data-action="increase" data-id="${item.id}" aria-label="Increase quantity" ${item.qty >= MAX_QTY ? "disabled" : ""}>+</button>
        </div>
        <span class="cart-item-total">${formatPrice(item.product.price * item.qty)}</span>
        <button type="button" class="remove-btn" data-action="remove" data-id="${item.id}" aria-label="Remove ${escapeHTML(item.product.name)}">✕</button>
      </li>`
    )
    .join("");

  // Summary
  const { subtotal, delivery, total } = calculateTotals(items);
  const itemCount = items.reduce((sum, item) => sum + item.qty, 0);

  document.getElementById("sumItems").textContent = itemCount;
  document.getElementById("sumSubtotal").textContent = formatPrice(subtotal);
  document.getElementById("sumDelivery").textContent = delivery === 0 ? "FREE" : formatPrice(delivery);
  document.getElementById("sumTotal").textContent = formatPrice(total);
  document.getElementById("deliveryNote").textContent =
    delivery === 0
      ? "🎉 You get free delivery!"
      : `Add ${formatPrice(FREE_DELIVERY_FROM - subtotal)} more for free delivery.`;

  // Prescription reminder
  document.getElementById("rxNote").hidden = !items.some((item) => item.product.rx);
};

/* ---------- Quantity buttons and remove (event delegation) ---------- */
cartList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const id = Number(button.dataset.id);
  let cart = getCart();
  const line = cart.find((item) => item.id === id);
  if (!line) return;

  if (button.dataset.action === "increase" && line.qty < MAX_QTY) line.qty += 1;
  if (button.dataset.action === "decrease" && line.qty > 1) line.qty -= 1;
  if (button.dataset.action === "remove") {
    cart = cart.filter((item) => item.id !== id);
    const product = getProductById(id);
    showToast(product ? `Removed ${product.name}` : "Item removed");
  }

  saveCart(cart);
  renderCart();
});

document.getElementById("clearCart").addEventListener("click", () => {
  saveCart([]);
  renderCart();
  showToast("Cart emptied");
});

/* ---------- 3. Checkout form validation ---------- */
// Each function returns an error message, or "" when the field is valid
const checkoutValidators = {
  custName: (value) => {
    if (!value) return "Please enter your name.";
    if (value.length < 3) return "Name must be at least 3 characters.";
    if (!/^[A-Za-z\s]+$/.test(value)) return "Name can only contain letters and spaces.";
    return "";
  },
  custPhone: (value) => {
    if (!value) return "Please enter your phone number.";
    if (!/^03\d{9}$/.test(value)) return "Use the format 03XXXXXXXXX (11 digits).";
    return "";
  },
  custAddress: (value) => {
    if (!value) return "Please enter your delivery address.";
    if (value.length < 10) return "Please write your full address (at least 10 characters).";
    return "";
  }
};

// Check one field, show/clear its red error text, return true if valid
const validateField = (fieldName) => {
  const input = document.getElementById(fieldName);
  const message = checkoutValidators[fieldName](input.value.trim());
  document.getElementById(`${fieldName}Error`).textContent = message;
  input.classList.toggle("invalid", Boolean(message));
  return !message;
};

// Re-check a field while the user fixes it
checkoutForm.addEventListener("input", (event) => {
  const fieldName = event.target.id;
  if (checkoutValidators[fieldName] && document.getElementById(`${fieldName}Error`).textContent) {
    validateField(fieldName);
  }
});

/* ---------- 4. Place order ---------- */
const placeOrderButton = checkoutForm.querySelector('button[type="submit"]');
const orderError = document.getElementById("orderError");

// e.g. "BD-482913-K7": time digits + 2 random characters so two orders never share a number
const makeOrderId = () =>
  `BD-${Date.now().toString().slice(-6)}-${Math.random().toString(36).slice(2, 4).toUpperCase()}`;

checkoutForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // stop the page from reloading
  orderError.hidden = true;

  // Validate every field (map runs all of them so every error is shown at once)
  const results = Object.keys(checkoutValidators).map(validateField);
  if (results.includes(false)) {
    checkoutForm.querySelector(".invalid").focus();
    return;
  }

  // Get the latest prices first, in case the admin changed a product since the page opened
  placeOrderButton.disabled = true;
  placeOrderButton.textContent = "Checking prices...";
  const shownTotal = calculateTotals(getCartDetails()).total;
  try {
    await loadProducts();
  } catch (error) {
    console.error(error);
    orderError.textContent = "Sorry, we could not reach the store. Please check your internet connection and try again.";
    orderError.hidden = false;
    placeOrderButton.disabled = false;
    placeOrderButton.textContent = "Place Order";
    return;
  }
  placeOrderButton.disabled = false;
  placeOrderButton.textContent = "Place Order";

  const removedCount = removeMissingProducts();
  const items = getCartDetails();
  if (items.length === 0) {
    renderCart();
    showToast("The items in your cart are no longer available.");
    return;
  }

  const { subtotal, delivery, total } = calculateTotals(items);

  // Something changed: show the new cart and let the customer check it before ordering
  if (removedCount > 0 || total !== shownTotal) {
    renderCart();
    orderError.textContent =
      "Some prices or items in your cart have just changed. Please check your new total and press Place Order again.";
    orderError.hidden = false;
    return;
  }
  const now = new Date().toISOString();
  const order = {
    orderId: makeOrderId(),
    name: document.getElementById("custName").value.trim(),
    phone: document.getElementById("custPhone").value.trim(),
    address: document.getElementById("custAddress").value.trim(),
    whatsappUpdates: document.getElementById("waUpdates").checked,
    items: items.map((item) => ({
      id: item.id,
      name: item.product.name,
      qty: item.qty,
      price: item.product.price,
      rx: Boolean(item.product.rx)
    })),
    subtotal,
    delivery,
    total,
    payment: "Cash on Delivery",
    status: "Pending",
    placedAt: now,
    updatedAt: now
  };

  // Save the order in the Supabase database (the admin page reads it from there)
  placeOrderButton.disabled = true;
  placeOrderButton.textContent = "Placing order...";
  try {
    await placeOrder(order);
  } catch (error) {
    console.error(error);
    orderError.textContent = isSupabaseConfigured
      ? "Sorry, we could not place your order. Please check your internet connection and try again."
      : NOT_CONFIGURED;
    orderError.hidden = false;
    return; // the cart is kept so nothing is lost
  } finally {
    placeOrderButton.disabled = false;
    placeOrderButton.textContent = "Place Order";
  }

  // Empty the cart and show the confirmation
  saveCart([]);
  checkoutForm.reset();

  const whatsappBlock = order.whatsappUpdates
    ? `<div class="wa-box">
        <p><strong>📲 Get your receipt on WhatsApp</strong><br>
        Tap the button to send your order to us on WhatsApp. You keep a copy of the receipt in your chat,
        and we will send updates to <strong>${escapeHTML(order.phone)}</strong> as your order is confirmed and delivered.</p>
        <a href="${whatsappLink(PHARMACY_WHATSAPP, buildOrderReceiptMessage(order))}" target="_blank" rel="noopener" class="btn btn-whatsapp">Send order on WhatsApp</a>
      </div>`
    : `<p>We will call you on <strong>${escapeHTML(order.phone)}</strong> to confirm.</p>`;

  orderSuccess.innerHTML = `
    <h2>✅ Order placed successfully!</h2>
    <p>Thank you, <strong>${escapeHTML(order.name)}</strong>. Your order <strong>${order.orderId}</strong>
    of <strong>${formatPrice(order.total)}</strong> will be delivered to:</p>
    <p class="order-address">📍 ${escapeHTML(order.address)}</p>
    ${whatsappBlock}
    <p>Payment: Cash on Delivery.</p>
    <a href="index.html#categories" class="btn btn-primary">Continue Shopping</a>
  `;
  orderSuccess.hidden = false;
  renderCart();
  orderSuccess.focus();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* ---------- Run ---------- */
const startCartPage = async () => {
  try {
    await loadProducts();
  } catch (error) {
    console.error(error);
    cartLoading.textContent = "Could not load your cart. Please check your internet connection and refresh the page.";
    return;
  }
  cartLoading.hidden = true;

  const removedCount = removeMissingProducts();
  if (removedCount > 0) {
    showToast(`${removedCount} item${removedCount === 1 ? " is" : "s are"} no longer sold and ${removedCount === 1 ? "was" : "were"} removed from your cart.`);
  }
  renderCart();
};

startCartPage();
