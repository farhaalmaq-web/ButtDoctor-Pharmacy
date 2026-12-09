/* =========================================================
   data.js - ButtDoctor Pharmacy
   All store data in one place:
   1. categories  (the store's departments)
   2. products    (loaded from the database, see db.js)
   Loaded first on every page.
   ========================================================= */

/* ---------- 1. Store categories (like a mobile shop has Mobiles, Accessories, Spare Parts) ---------- */
// items = the kinds of products found inside each category (used as filter buttons)
// The same 4 categories are also written in index.html (category cards), admin.html
// (product form + filter) and the database's products table check.
const categories = [
  {
    name: "Medicines", icon: "💊",
    description: "Prescription and over-the-counter medicines.",
    items: ["Tablets & Capsules", "Syrups", "Injections", "Ointments"]
  },
  {
    name: "Medical Devices", icon: "🩺",
    description: "Health monitors and home-care equipment.",
    items: ["BP Monitors", "Glucometers", "Thermometers", "Nebulizers"]
  },
  {
    name: "Vitamins & Supplements", icon: "🍊",
    description: "Daily nutrition and immunity support.",
    items: ["Multivitamins", "Calcium", "Protein", "Omega-3"]
  },
  {
    name: "Skin & Beauty", icon: "🧴",
    description: "Skincare and dermatologist-recommended beauty products.",
    items: ["Face Wash", "Sunscreen", "Moisturisers", "Acne Care"]
  }
];

/* ---------- 2. Products ----------
   Products live in the Supabase "products" table so the admin can add, edit
   and remove them from the admin page. Each page fills this list by calling
   loadProducts() from db.js. Every product looks like:
   id       unique number (set by the database)
   name     product name
   category must match a category name above
   type     must match one of that category's items
   pack     pack size shown under the name
   price    in Pakistani Rupees
   icon     emoji shown as the product picture
   rx       true = prescription required
   (The starter list of 32 products is in supabase/seed-products.sql.)
*/
let products = [];

// Helpers to look things up
const getProductById = (id) => products.find((product) => product.id === Number(id));
const getCategoryByName = (name) => categories.find((category) => category.name === name);
const countProductsIn = (categoryName) => products.filter((product) => product.category === categoryName).length;
