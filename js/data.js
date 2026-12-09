/* =========================================================
   data.js - ButtDoctor Pharmacy
   All store data in one place:
   1. categories  (the store's departments)
   2. products    (8 products per category, 2 for each item type)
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
   id       unique number
   name     product name
   category must match a category name above
   type     must match one of that category's items
   pack     pack size shown under the name
   price    in Pakistani Rupees
   icon     emoji shown as the product picture
   rx       true = prescription required
*/
const products = [
  // Medicines
  { id: 1, name: "Paracetamol 500mg Tablets", category: "Medicines", type: "Tablets & Capsules", pack: "20 tablets", price: 90, icon: "💊" },
  { id: 2, name: "Amoxicillin 500mg Capsules", category: "Medicines", type: "Tablets & Capsules", pack: "10 capsules", price: 320, icon: "💊", rx: true },
  { id: 3, name: "Dry Cough Syrup", category: "Medicines", type: "Syrups", pack: "120 ml", price: 210, icon: "🧪" },
  { id: 4, name: "Children's Paracetamol Syrup", category: "Medicines", type: "Syrups", pack: "60 ml", price: 140, icon: "🧪" },
  { id: 5, name: "Insulin Injection (Regular)", category: "Medicines", type: "Injections", pack: "10 ml vial", price: 1450, icon: "💉", rx: true },
  { id: 6, name: "Vitamin B12 Injection", category: "Medicines", type: "Injections", pack: "5 ampoules", price: 380, icon: "💉", rx: true },
  { id: 7, name: "Antibiotic Skin Ointment", category: "Medicines", type: "Ointments", pack: "20 g tube", price: 230, icon: "🧴" },
  { id: 8, name: "Pain Relief Gel", category: "Medicines", type: "Ointments", pack: "50 g tube", price: 390, icon: "🧴" },

  // Medical Devices
  { id: 9, name: "Digital BP Monitor (Arm)", category: "Medical Devices", type: "BP Monitors", pack: "1 unit", price: 6500, icon: "🩺" },
  { id: 10, name: "Wrist BP Monitor", category: "Medical Devices", type: "BP Monitors", pack: "1 unit", price: 4800, icon: "🩺" },
  { id: 11, name: "Glucometer Kit with 10 Strips", category: "Medical Devices", type: "Glucometers", pack: "1 kit", price: 3200, icon: "🩸" },
  { id: 12, name: "Glucose Test Strips", category: "Medical Devices", type: "Glucometers", pack: "50 strips", price: 2400, icon: "🩸" },
  { id: 13, name: "Digital Thermometer", category: "Medical Devices", type: "Thermometers", pack: "1 unit", price: 450, icon: "🌡️" },
  { id: 14, name: "Infrared Forehead Thermometer", category: "Medical Devices", type: "Thermometers", pack: "1 unit", price: 3800, icon: "🌡️" },
  { id: 15, name: "Compressor Nebulizer", category: "Medical Devices", type: "Nebulizers", pack: "1 unit", price: 5200, icon: "💨" },
  { id: 16, name: "Nebulizer Mask Kit", category: "Medical Devices", type: "Nebulizers", pack: "Adult + child masks", price: 650, icon: "💨" },

  // Vitamins & Supplements
  { id: 17, name: "Daily Multivitamin Tablets", category: "Vitamins & Supplements", type: "Multivitamins", pack: "30 tablets", price: 850, icon: "🍊" },
  { id: 18, name: "Kids Multivitamin Syrup", category: "Vitamins & Supplements", type: "Multivitamins", pack: "120 ml", price: 520, icon: "🍊" },
  { id: 19, name: "Calcium + Vitamin D3", category: "Vitamins & Supplements", type: "Calcium", pack: "30 tablets", price: 690, icon: "🥛" },
  { id: 20, name: "Calcium Chewable Tablets", category: "Vitamins & Supplements", type: "Calcium", pack: "60 tablets", price: 980, icon: "🥛" },
  { id: 21, name: "Whey Protein Powder", category: "Vitamins & Supplements", type: "Protein", pack: "1 kg", price: 7500, icon: "💪" },
  { id: 22, name: "Protein Bars", category: "Vitamins & Supplements", type: "Protein", pack: "Box of 6", price: 1200, icon: "💪" },
  { id: 23, name: "Omega-3 Fish Oil", category: "Vitamins & Supplements", type: "Omega-3", pack: "60 softgels", price: 1650, icon: "🐟" },
  { id: 24, name: "Omega-3 Kids Gummies", category: "Vitamins & Supplements", type: "Omega-3", pack: "45 gummies", price: 1100, icon: "🐟" },

  // Personal Care
  { id: 25, name: "Antibacterial Soap", category: "Personal Care", type: "Soaps & Body Wash", pack: "Pack of 3", price: 360, icon: "🧼" },
  { id: 26, name: "Moisturising Body Wash", category: "Personal Care", type: "Soaps & Body Wash", pack: "250 ml", price: 650, icon: "🧼" },
  { id: 27, name: "Fluoride Toothpaste", category: "Personal Care", type: "Oral Care", pack: "150 g", price: 280, icon: "🦷" },
  { id: 28, name: "Antiseptic Mouthwash", category: "Personal Care", type: "Oral Care", pack: "250 ml", price: 540, icon: "🦷" },
  { id: 29, name: "Anti-Dandruff Shampoo", category: "Personal Care", type: "Hair Care", pack: "200 ml", price: 620, icon: "🧴" },
  { id: 30, name: "Herbal Hair Oil", category: "Personal Care", type: "Hair Care", pack: "200 ml", price: 380, icon: "🧴" },
  { id: 31, name: "Roll-On Deodorant", category: "Personal Care", type: "Deodorants", pack: "50 ml", price: 450, icon: "🌸" },
  { id: 32, name: "Body Spray", category: "Personal Care", type: "Deodorants", pack: "150 ml", price: 690, icon: "🌸" },

  // Baby & Mother Care
  { id: 33, name: "Baby Diapers Size 3", category: "Baby & Mother Care", type: "Diapers", pack: "40 diapers", price: 2100, icon: "👶" },
  { id: 34, name: "Newborn Diapers", category: "Baby & Mother Care", type: "Diapers", pack: "30 diapers", price: 1600, icon: "👶" },
  { id: 35, name: "Infant Formula Stage 1", category: "Baby & Mother Care", type: "Baby Formula", pack: "400 g", price: 2850, icon: "🍼" },
  { id: 36, name: "Follow-On Formula Stage 2", category: "Baby & Mother Care", type: "Baby Formula", pack: "400 g", price: 2650, icon: "🍼" },
  { id: 37, name: "Gentle Baby Lotion", category: "Baby & Mother Care", type: "Baby Skin Care", pack: "200 ml", price: 560, icon: "🧴" },
  { id: 38, name: "Diaper Rash Cream", category: "Baby & Mother Care", type: "Baby Skin Care", pack: "50 g", price: 420, icon: "🧴" },
  { id: 39, name: "Prenatal Vitamins", category: "Baby & Mother Care", type: "Maternity", pack: "30 tablets", price: 1250, icon: "🤰" },
  { id: 40, name: "Nursing Pads", category: "Baby & Mother Care", type: "Maternity", pack: "24 pads", price: 780, icon: "🤰" },

  // Skin & Beauty
  { id: 41, name: "Gentle Face Wash", category: "Skin & Beauty", type: "Face Wash", pack: "100 ml", price: 520, icon: "🫧" },
  { id: 42, name: "Oil-Control Face Wash", category: "Skin & Beauty", type: "Face Wash", pack: "150 ml", price: 690, icon: "🫧" },
  { id: 43, name: "Sunscreen SPF 50", category: "Skin & Beauty", type: "Sunscreen", pack: "50 ml", price: 1350, icon: "☀️" },
  { id: 44, name: "Sunscreen Gel SPF 30", category: "Skin & Beauty", type: "Sunscreen", pack: "75 ml", price: 950, icon: "☀️" },
  { id: 45, name: "Daily Moisturiser", category: "Skin & Beauty", type: "Moisturisers", pack: "100 ml", price: 880, icon: "🧴" },
  { id: 46, name: "Aloe Vera Gel", category: "Skin & Beauty", type: "Moisturisers", pack: "150 g", price: 450, icon: "🧴" },
  { id: 47, name: "Acne Spot Treatment Gel", category: "Skin & Beauty", type: "Acne Care", pack: "15 g", price: 620, icon: "✨" },
  { id: 48, name: "Salicylic Acid Cleanser", category: "Skin & Beauty", type: "Acne Care", pack: "120 ml", price: 990, icon: "✨" },

  // First Aid
  { id: 49, name: "Adhesive Bandages", category: "First Aid", type: "Bandages", pack: "100 strips", price: 320, icon: "🩹" },
  { id: 50, name: "Crepe Bandage 10 cm", category: "First Aid", type: "Bandages", pack: "1 roll", price: 240, icon: "🩹" },
  { id: 51, name: "Antiseptic Liquid", category: "First Aid", type: "Antiseptics", pack: "500 ml", price: 590, icon: "🧪" },
  { id: 52, name: "Povidone-Iodine Solution", category: "First Aid", type: "Antiseptics", pack: "60 ml", price: 260, icon: "🧪" },
  { id: 53, name: "Absorbent Cotton", category: "First Aid", type: "Cotton & Gauze", pack: "100 g", price: 180, icon: "☁️" },
  { id: 54, name: "Sterile Gauze Swabs", category: "First Aid", type: "Cotton & Gauze", pack: "100 swabs", price: 350, icon: "☁️" },
  { id: 55, name: "Home First-Aid Kit", category: "First Aid", type: "First-Aid Kits", pack: "45 items", price: 1850, icon: "🧰" },
  { id: 56, name: "Travel First-Aid Kit", category: "First Aid", type: "First-Aid Kits", pack: "20 items", price: 950, icon: "🧰" },

  // Health Food & Drinks
  { id: 57, name: "ORS Sachets", category: "Health Food & Drinks", type: "ORS", pack: "10 sachets", price: 200, icon: "🥤" },
  { id: 58, name: "Ready-to-Drink ORS", category: "Health Food & Drinks", type: "ORS", pack: "500 ml", price: 150, icon: "🥤" },
  { id: 59, name: "Energy Drink Powder", category: "Health Food & Drinks", type: "Energy Drinks", pack: "400 g", price: 890, icon: "⚡" },
  { id: 60, name: "Glucose Powder", category: "Health Food & Drinks", type: "Energy Drinks", pack: "500 g", price: 320, icon: "⚡" },
  { id: 61, name: "Sugar-Free Sweetener", category: "Health Food & Drinks", type: "Sugar-Free", pack: "100 tablets", price: 420, icon: "🍬" },
  { id: 62, name: "Sugar-Free Cookies", category: "Health Food & Drinks", type: "Sugar-Free", pack: "200 g", price: 380, icon: "🍪" },
  { id: 63, name: "Green Tea", category: "Health Food & Drinks", type: "Herbal Tea", pack: "25 tea bags", price: 390, icon: "🍵" },
  { id: 64, name: "Chamomile Tea", category: "Health Food & Drinks", type: "Herbal Tea", pack: "20 tea bags", price: 520, icon: "🍵" },

  // Herbal & Homeopathy
  { id: 65, name: "Herbal Cough Syrup", category: "Herbal & Homeopathy", type: "Herbal Remedies", pack: "120 ml", price: 260, icon: "🌿" },
  { id: 66, name: "Herbal Digestive Tablets", category: "Herbal & Homeopathy", type: "Herbal Remedies", pack: "60 tablets", price: 340, icon: "🌿" },
  { id: 67, name: "Homeopathic Cold Relief Drops", category: "Herbal & Homeopathy", type: "Homeopathic", pack: "30 ml", price: 450, icon: "💧" },
  { id: 68, name: "Homeopathic Sleep Aid", category: "Herbal & Homeopathy", type: "Homeopathic", pack: "25 g pills", price: 380, icon: "💧" },
  { id: 69, name: "Lavender Essential Oil", category: "Herbal & Homeopathy", type: "Essential Oils", pack: "15 ml", price: 790, icon: "🪻" },
  { id: 70, name: "Eucalyptus Oil", category: "Herbal & Homeopathy", type: "Essential Oils", pack: "30 ml", price: 420, icon: "🪻" },
  { id: 71, name: "Pure Honey", category: "Herbal & Homeopathy", type: "Honey", pack: "500 g", price: 1150, icon: "🍯" },
  { id: 72, name: "Sidr Honey", category: "Herbal & Homeopathy", type: "Honey", pack: "250 g", price: 1800, icon: "🍯" },

  // Orthopedic Supports
  { id: 73, name: "Knee Support Sleeve", category: "Orthopedic Supports", type: "Knee Supports", pack: "1 piece", price: 1200, icon: "🦵" },
  { id: 74, name: "Hinged Knee Brace", category: "Orthopedic Supports", type: "Knee Supports", pack: "1 piece", price: 3200, icon: "🦵" },
  { id: 75, name: "Lumbar Back Support Belt", category: "Orthopedic Supports", type: "Back Belts", pack: "1 piece", price: 2400, icon: "🦴" },
  { id: 76, name: "Posture Corrector", category: "Orthopedic Supports", type: "Back Belts", pack: "1 piece", price: 1650, icon: "🦴" },
  { id: 77, name: "Soft Cervical Collar", category: "Orthopedic Supports", type: "Neck Collars", pack: "1 piece", price: 950, icon: "🧣" },
  { id: 78, name: "Hard Cervical Collar", category: "Orthopedic Supports", type: "Neck Collars", pack: "1 piece", price: 1500, icon: "🧣" },
  { id: 79, name: "Elbow Crutches", category: "Orthopedic Supports", type: "Crutches", pack: "1 pair", price: 3800, icon: "🩼" },
  { id: 80, name: "Underarm Crutches", category: "Orthopedic Supports", type: "Crutches", pack: "1 pair", price: 4200, icon: "🩼" },

  // Elderly Care
  { id: 81, name: "Adult Diapers (Medium)", category: "Elderly Care", type: "Adult Diapers", pack: "10 diapers", price: 1350, icon: "🛏️" },
  { id: 82, name: "Adult Diapers (Large)", category: "Elderly Care", type: "Adult Diapers", pack: "10 diapers", price: 1450, icon: "🛏️" },
  { id: 83, name: "Folding Walker", category: "Elderly Care", type: "Walkers", pack: "1 unit", price: 6500, icon: "🚶" },
  { id: 84, name: "Walker with Wheels", category: "Elderly Care", type: "Walkers", pack: "1 unit", price: 9800, icon: "🚶" },
  { id: 85, name: "Weekly Pill Organiser", category: "Elderly Care", type: "Pill Organisers", pack: "7 days", price: 450, icon: "📅" },
  { id: 86, name: "Monthly Pill Organiser", category: "Elderly Care", type: "Pill Organisers", pack: "31 days", price: 1200, icon: "📅" },
  { id: 87, name: "Adjustable Walking Stick", category: "Elderly Care", type: "Mobility Aids", pack: "1 piece", price: 1800, icon: "🦯" },
  { id: 88, name: "Bathroom Grab Bar", category: "Elderly Care", type: "Mobility Aids", pack: "1 piece", price: 2200, icon: "🦯" },

  // Eye & Ear Care
  { id: 89, name: "Lubricating Eye Drops", category: "Eye & Ear Care", type: "Eye Drops", pack: "10 ml", price: 420, icon: "👁️" },
  { id: 90, name: "Antibiotic Eye Drops", category: "Eye & Ear Care", type: "Eye Drops", pack: "5 ml", price: 380, icon: "👁️", rx: true },
  { id: 91, name: "Contact Lens Solution", category: "Eye & Ear Care", type: "Contact Lens Care", pack: "360 ml", price: 1450, icon: "🔵" },
  { id: 92, name: "Contact Lens Case Kit", category: "Eye & Ear Care", type: "Contact Lens Care", pack: "1 kit", price: 250, icon: "🔵" },
  { id: 93, name: "Ear Wax Removal Drops", category: "Eye & Ear Care", type: "Ear Drops", pack: "10 ml", price: 320, icon: "👂" },
  { id: 94, name: "Antibiotic Ear Drops", category: "Eye & Ear Care", type: "Ear Drops", pack: "10 ml", price: 410, icon: "👂", rx: true },
  { id: 95, name: "Reading Glasses +1.5", category: "Eye & Ear Care", type: "Reading Glasses", pack: "1 pair", price: 950, icon: "👓" },
  { id: 96, name: "Reading Glasses +2.0", category: "Eye & Ear Care", type: "Reading Glasses", pack: "1 pair", price: 950, icon: "👓" }
];

// Helpers to look things up
const getProductById = (id) => products.find((product) => product.id === Number(id));
const getCategoryByName = (name) => categories.find((category) => category.name === name);
const countProductsIn = (categoryName) => products.filter((product) => product.category === categoryName).length;
