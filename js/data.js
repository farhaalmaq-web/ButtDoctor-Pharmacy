/* =========================================================
   data.js - ButtDoctor Pharmacy
   All store data in one place:
   1. categories  (the store's departments)
   2. products    (loaded from the database, see db.js)
   Loaded first on every page.
   ========================================================= */

/* ---------- 1. Store categories (like a mobile shop has Mobiles, Accessories, Spare Parts) ---------- */
// items = the kinds of products found inside each category (used as filter buttons)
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
    name: "Personal Care", icon: "🧼",
    description: "Everyday hygiene and grooming essentials.",
    items: ["Soaps & Body Wash", "Oral Care", "Hair Care", "Deodorants"]
  },
  {
    name: "Baby & Mother Care", icon: "👶",
    description: "Everything for babies and new mothers.",
    items: ["Diapers", "Baby Formula", "Baby Skin Care", "Maternity"]
  },
  {
    name: "Skin & Beauty", icon: "🧴",
    description: "Skincare and dermatologist-recommended beauty products.",
    items: ["Face Wash", "Sunscreen", "Moisturisers", "Acne Care"]
  },
  {
    name: "First Aid", icon: "🩹",
    description: "Be ready for cuts, burns and minor injuries.",
    items: ["Bandages", "Antiseptics", "Cotton & Gauze", "First-Aid Kits"]
  },
  {
    name: "Health Food & Drinks", icon: "🥤",
    description: "Healthy drinks, ORS and sugar-free foods.",
    items: ["ORS", "Energy Drinks", "Sugar-Free", "Herbal Tea"]
  },
  {
    name: "Herbal & Homeopathy", icon: "🌿",
    description: "Natural and traditional remedies.",
    items: ["Herbal Remedies", "Homeopathic", "Essential Oils", "Honey"]
  },
  {
    name: "Orthopedic Supports", icon: "🦴",
    description: "Braces and supports for joints and back.",
    items: ["Knee Supports", "Back Belts", "Neck Collars", "Crutches"]
  },
  {
    name: "Elderly Care", icon: "👴",
    description: "Comfort and mobility products for seniors.",
    items: ["Adult Diapers", "Walkers", "Pill Organisers", "Mobility Aids"]
  },
  {
    name: "Eye & Ear Care", icon: "👁️",
    description: "Drops and care products for eyes and ears.",
    items: ["Eye Drops", "Contact Lens Care", "Ear Drops", "Reading Glasses"]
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
   (The starter list of 96 products is in supabase/seed-products.sql.)
*/
let products = [];

// Helpers to look things up
const getProductById = (id) => products.find((product) => product.id === Number(id));
const getCategoryByName = (name) => categories.find((category) => category.name === name);
const countProductsIn = (categoryName) => products.filter((product) => product.category === categoryName).length;
