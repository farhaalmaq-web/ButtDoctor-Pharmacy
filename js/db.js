/* =========================================================
   db.js - connection to the Supabase database + admin login
   Used by cart.html (to save orders) and admin.html (to manage them).
   Needs the Supabase library loaded first (the <script> tag from cdn.jsdelivr.net).

   👉 Paste your two values from Supabase:
      Project Settings > API (or "Data API" / "API Keys")
      - Project URL
      - anon / publishable key  (this key is meant to be public; NEVER paste the
        "service_role" or "secret" key here)
   ========================================================= */

const SUPABASE_URL = "https://evvpsmwqfstftheumcve.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_QksBLW1IOAXvFPQNPrKaxw_QeHENNqy";

const isSupabaseConfigured = SUPABASE_URL.startsWith("https://") && !SUPABASE_ANON_KEY.startsWith("PASTE");

// The connection (null if the values above are not filled in yet)
const db = isSupabaseConfigured && window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const NOT_CONFIGURED = "The store database is not set up yet (see js/db.js).";

/* ---------- Database row <-> order object ---------- */
const orderFromRow = (row) => ({
  orderId: row.order_id,
  name: row.name,
  phone: row.phone,
  address: row.address,
  whatsappUpdates: row.whatsapp_updates,
  items: row.items,
  subtotal: row.subtotal,
  delivery: row.delivery,
  total: row.total,
  payment: row.payment,
  status: row.status,
  placedAt: row.placed_at,
  updatedAt: row.updated_at
});

/* ---------- Orders ---------- */

// Customer places an order. They are not allowed to read it back, so nothing is returned.
const placeOrder = async (order) => {
  if (!db) throw new Error(NOT_CONFIGURED);
  const { error } = await db.from("orders").insert({
    order_id: order.orderId,
    name: order.name,
    phone: order.phone,
    address: order.address,
    whatsapp_updates: order.whatsappUpdates,
    items: order.items,
    subtotal: order.subtotal,
    delivery: order.delivery,
    total: order.total
  });
  if (error) throw error;
};

// Admin only: all orders, newest first
const fetchOrders = async () => {
  const { data, error } = await db.from("orders").select("*").order("placed_at", { ascending: false });
  if (error) throw error;
  return data.map(orderFromRow);
};

// Admin only: change status. Returns the updated order.
const updateOrderStatus = async (orderId, status) => {
  const { data, error } = await db.from("orders").update({ status }).eq("order_id", orderId).select().single();
  if (error) throw error;
  return orderFromRow(data);
};

const deleteOrder = async (orderId) => {
  const { error } = await db.from("orders").delete().eq("order_id", orderId);
  if (error) throw error;
};

const deleteAllOrders = async () => {
  // Supabase refuses a delete without a filter, so match every row
  const { error } = await db.from("orders").delete().not("order_id", "is", null);
  if (error) throw error;
};

// Call onChange whenever any order is added, changed or deleted (admin page live updates)
const watchOrders = (onChange) =>
  db.channel("orders-live")
    .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, onChange)
    .subscribe();

/* ---------- Products ---------- */
const PRODUCT_FIELDS = "id, name, category, type, pack, price, icon, rx";

const productFromRow = (row) => ({
  id: Number(row.id),
  name: row.name,
  category: row.category,
  type: row.type,
  pack: row.pack,
  price: row.price,
  icon: row.icon,
  rx: row.rx
});

// Only the columns the admin is allowed to fill in
const productToRow = (product) => ({
  name: product.name,
  category: product.category,
  type: product.type,
  pack: product.pack,
  price: product.price,
  icon: product.icon,
  rx: product.rx
});

// Everyone: load all products into the shared `products` list (data.js)
const loadProducts = async () => {
  if (!db) throw new Error(NOT_CONFIGURED);
  const { data, error } = await db.from("products").select(PRODUCT_FIELDS).order("id");
  if (error) throw error;
  products = data.map(productFromRow);
  return products;
};

// Admin only (the database refuses anyone else). Each returns the saved product.
const addProduct = async (product) => {
  const { data, error } = await db.from("products").insert(productToRow(product)).select(PRODUCT_FIELDS).single();
  if (error) throw error;
  return productFromRow(data);
};

const updateProduct = async (id, product) => {
  const { data, error } = await db.from("products").update(productToRow(product)).eq("id", id).select(PRODUCT_FIELDS).single();
  if (error) throw error;
  return productFromRow(data);
};

// The database silently skips rows you may not delete, so check that one row really went
const deleteProduct = async (id) => {
  const { data, error } = await db.from("products").delete().eq("id", id).select("id");
  if (error) throw error;
  if (!data.length) throw new Error("The product was not removed (already gone, or not allowed).");
};

/* ---------- Admin login ---------- */
const adminSignIn = async (email, password) => {
  const { data, error } = await db.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data.user;
};

const adminSignOut = () => db.auth.signOut();

// The logged-in user, or null
const getCurrentUser = async () => {
  const { data } = await db.auth.getSession();
  return data.session ? data.session.user : null;
};

// Is the logged-in user in the admins table?
const checkIsAdmin = async () => {
  const { data, error } = await db.rpc("is_admin");
  if (error) throw error;
  return data === true;
};

/* ---------- Header "Admin Login" button ----------
   Shows "Admin Panel" instead when someone is already logged in on this browser.
   (Only a label: the admin page itself checks the login with the database.) */
const setAdminButtonLabel = (loggedIn) => {
  const text = loggedIn ? "Admin Panel" : "Admin Login";
  document.querySelectorAll(".admin-btn").forEach((button) => {
    button.querySelector(".admin-text").textContent = text;
    button.setAttribute("aria-label", text); // the text is hidden on small phones
  });
};

// Fires once on page load with the saved session, then on every login/logout
if (db) db.auth.onAuthStateChange((authEvent, session) => setAdminButtonLabel(Boolean(session)));
