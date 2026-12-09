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
