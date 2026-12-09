/* =========================================================
   cart.js - shared by every page
   - Cart saved in localStorage as [{ id, qty }, ...]
   - Cart count badge in the header
   - Small helpers: price format, HTML escaping, toast message
   - Footer year
   Load order on every page: data.js -> cart.js -> page script
   ========================================================= */

const CART_KEY = "buttdoctor_cart";
const MAX_QTY = 10; // maximum quantity of one product per order

/* ---------- Cart storage ---------- */

// Read the cart (always returns an array, even if storage is empty or broken)
const getCart = () => {
  try {
    const cart = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(cart) ? cart : [];
  } catch (error) {
    return [];
  }
};

// Save the cart and refresh the header badge
const saveCart = (cart) => {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
};

// Add a product (or increase its quantity if it is already in the cart)
// Returns false if the maximum quantity was already reached
const addToCart = (productId) => {
  const cart = getCart();
  const line = cart.find((item) => item.id === productId);

  if (line) {
    if (line.qty >= MAX_QTY) return false;
    line.qty += 1;
  } else {
    cart.push({ id: productId, qty: 1 });
  }

  saveCart(cart);
  return true;
};

// Total number of items (adds up the quantities)
const getCartCount = () => getCart().reduce((total, item) => total + item.qty, 0);

// Update every cart badge on the page (hidden when the cart is empty)
const updateCartCount = () => {
  const count = getCartCount();
  document.querySelectorAll(".cart-count").forEach((badge) => {
    badge.textContent = count;
    badge.hidden = count === 0;
  });
};

/* ---------- Small helpers ---------- */

// 1500 -> "Rs. 1,500"
const formatPrice = (amount) => `Rs. ${amount.toLocaleString("en-PK")}`;

// Escape text typed by the user before putting it inside innerHTML
const escapeHTML = (text) =>
  String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// Small message that pops up at the bottom of the screen for 2.5 seconds
const showToast = (message) => {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toast.hideTimer);
  toast.hideTimer = setTimeout(() => toast.classList.remove("show"), 2500);
};

/* ---------- Order statuses (orders themselves are stored in Supabase, see db.js) ---------- */
const ORDER_STATUSES = ["Pending", "Confirmed", "Out for Delivery", "Delivered", "Cancelled"];

/* ---------- WhatsApp ----------
   A static website cannot send WhatsApp messages by itself (that needs the
   WhatsApp Business API and a server). Instead we build wa.me links that open
   WhatsApp with the message already typed in, so one tap sends it. */

// ⚠️ Replace with the pharmacy's real WhatsApp number: country code + number, digits only
const PHARMACY_WHATSAPP = "923001234567";
const PHARMACY_PHONE = "042-111-000-222";

// "0300-1234567" -> "923001234567" (Pakistani mobile to international format)
const toWhatsAppNumber = (phone) => String(phone).replace(/\D/g, "").replace(/^0/, "92");

const whatsappLink = (number, text) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

// One line per status, used in the message sent to the customer
const STATUS_MESSAGES = {
  "Pending": "✅ We have received your order and our pharmacist is reviewing it.",
  "Confirmed": "👍 Your order is confirmed and is being packed.",
  "Out for Delivery": "🛵 Your order is on its way! Our rider will reach you soon.",
  "Delivered": "📦 Your order has been delivered. Get well soon!",
  "Cancelled": `❌ Your order has been cancelled. Please call us at ${PHARMACY_PHONE} if you need help.`
};

// Item lines + money summary shared by both message types
const orderDetailsText = (order) => {
  const items = order.items
    .map((item) => `• ${item.name} × ${item.qty} = ${formatPrice(item.price * item.qty)}`)
    .join("\n");
  const subtotal = order.subtotal ?? order.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const delivery = order.delivery ?? order.total - subtotal;

  return [
    `🧾 Order: *${order.orderId}*`,
    "",
    "📦 Items:",
    items,
    "",
    `Subtotal: ${formatPrice(subtotal)}`,
    `Delivery: ${delivery === 0 ? "FREE" : formatPrice(delivery)}`,
    `💰 *Total: ${formatPrice(order.total)}* (Cash on Delivery)`,
    "",
    `📍 ${order.address}`
  ].join("\n");
};

// Pharmacy -> customer: order status update (sent from the admin page)
const buildCustomerMessage = (order) => {
  const hasRx = order.items.some((item) => item.rx);
  return [
    "*ButtDoctor Pharmacy* 🏥",
    `Assalam-o-Alaikum ${order.name}!`,
    "",
    STATUS_MESSAGES[order.status || "Pending"],
    "",
    orderDetailsText(order),
    hasRx && order.status !== "Delivered" && order.status !== "Cancelled"
      ? "\n℞ Please keep your doctor's prescription ready for the rider.\n"
      : "",
    "Thank you for choosing ButtDoctor! 💚"
  ].join("\n");
};

// Customer -> pharmacy: confirmation sent right after placing the order.
// It also leaves a copy of the receipt in the customer's own WhatsApp chat.
const buildOrderReceiptMessage = (order) =>
  [
    "Hello ButtDoctor! 👋 I have just placed an order. Please confirm it on WhatsApp.",
    "",
    orderDetailsText(order),
    "",
    `👤 ${order.name}`,
    `📞 ${order.phone}`
  ].join("\n");

// Floating "Chat with us" WhatsApp button (not on the admin page)
const addWhatsAppButton = () => {
  if (document.body.classList.contains("admin-page")) return;
  const button = document.createElement("a");
  button.className = "whatsapp-float";
  button.href = whatsappLink(PHARMACY_WHATSAPP, "Hello ButtDoctor! I have a question about a product.");
  button.target = "_blank";
  button.rel = "noopener";
  button.setAttribute("aria-label", "Chat with us on WhatsApp");
  button.innerHTML = `<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.9 2 7L3 29l6.4-2c2 1.1 4.3 1.7 6.6 1.7 7.2 0 13-5.7 13-12.8S23.2 3 16 3zm0 23.4c-2.1 0-4.1-.6-5.9-1.7l-.4-.3-3.8 1.2 1.2-3.7-.3-.4c-1.2-1.8-1.8-3.8-1.8-5.9C5 10 9.9 5.2 16 5.2S27 10 27 15.9s-4.9 10.5-11 10.5zm6-7.8c-.3-.2-1.9-1-2.2-1.1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.4.3-.6.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.7s1.2 3.2 1.4 3.4c.2.2 2.4 3.6 5.8 5 .8.4 1.4.6 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.1-.3-.2-.6-.4z"/></svg><span>Chat with us</span>`;
  document.body.appendChild(button);
};

/* ---------- Run on every page ---------- */
updateCartCount();
addWhatsAppButton();

const yearSpan = document.getElementById("year");
if (yearSpan) yearSpan.textContent = new Date().getFullYear();
