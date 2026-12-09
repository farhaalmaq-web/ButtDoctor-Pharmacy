/* =========================================================
   admin-products.js - the "Products" tab on the admin page

   Most of this feature is plain HTML in admin.html:
     - the Orders / Products tabs (radio buttons + CSS)
     - opening and closing the form (popovertarget)
     - the form checks (required, minlength, min, max...)
     - the category/type list and the emoji choices
     - the look of one product row (<template id="productRowTemplate">)

   JavaScript is only used for what HTML cannot do by itself,
   which is everything that talks to the database:
     1. Get the products and show them
     2. Search box + category filter
     3. Edit: put a product's details into the form
     4. Save the form (add a new product or save changes)
     5. Remove a product

   The database functions (loadProducts, addProduct, updateProduct,
   deleteProduct) are in db.js.
   ========================================================= */

const productList = document.getElementById("productList");
const productSearch = document.getElementById("productSearch");
const productCategoryFilter = document.getElementById("productCategoryFilter");
const productCount = document.getElementById("productCount");
const noProducts = document.getElementById("noProducts");
const productRowTemplate = document.getElementById("productRowTemplate");

const productPopup = document.getElementById("productPopup");
const productForm = document.getElementById("productForm");
const productFormTitle = document.getElementById("productFormTitle");
const productFormError = document.getElementById("productFormError");
const saveProductButton = document.getElementById("saveProductButton");

/* ---------- 1. Get the products and show them ---------- */

// admin-page.js calls this right after the admin logs in
async function loadAdminProducts() {
  try {
    await loadProducts(); // fills the `products` list (see db.js)
    showProducts();
  } catch (error) {
    console.error(error);
    showToast("Could not load products. Check your internet connection.");
  }
}

// Make one row: copy the <template> from admin.html and fill in its data-field parts
function makeProductRow(product) {
  const row = productRowTemplate.content.firstElementChild.cloneNode(true);
  const field = (name) => row.querySelector(`[data-field="${name}"]`);

  field("icon").textContent = product.icon;
  field("name").textContent = product.name;
  field("category").textContent = product.category;
  field("type").textContent = product.type;
  field("pack").textContent = product.pack;
  field("price").textContent = formatPrice(product.price);
  field("rx").hidden = !product.rx; // the ℞ badge only shows for prescription products

  row.dataset.id = product.id; // the Edit and Remove buttons use this to know which product
  return row;
}

/* ---------- 2. Search box + category filter ---------- */
function showProducts() {
  const searchWord = productSearch.value.trim().toLowerCase();
  const category = productCategoryFilter.value;

  const matching = products.filter((product) => {
    const categoryOk = category === "All" || product.category === category;
    const searchOk = `${product.name} ${product.type}`.toLowerCase().includes(searchWord);
    return categoryOk && searchOk;
  });

  productList.replaceChildren(...matching.map(makeProductRow));
  noProducts.hidden = matching.length > 0;
  productCount.textContent = `Showing ${matching.length} of ${products.length} products`;
}

productSearch.addEventListener("input", showProducts);
productCategoryFilter.addEventListener("change", showProducts);

/* ---------- Edit and Remove buttons (one listener for all the rows) ---------- */
productList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const row = button.closest(".admin-product-row");
  const product = getProductById(row.dataset.id);
  if (!product) return;

  if (button.dataset.action === "edit") fillFormForEdit(product);
  if (button.dataset.action === "remove") removeProduct(product, button);
});

/* ---------- 3. Edit: put the product's details into the form ----------
   The Edit button opens the form by itself (popovertarget in the HTML),
   so here we only fill in the boxes. */
function fillFormForEdit(product) {
  const fields = productForm.elements;
  fields.id.value = product.id; // a filled id means "save changes" instead of "add new"
  fields.name.value = product.name;
  fields.type.value = product.type;
  fields.pack.value = product.pack;
  fields.price.value = product.price;
  fields.icon.value = product.icon; // ticks the matching emoji
  fields.rx.checked = product.rx;

  productFormTitle.textContent = "Edit Product";
  productFormError.hidden = true;
}

// Empty the form and go back to "Add Product"
function resetForm() {
  productForm.reset();
  productForm.elements.id.value = ""; // reset() does not empty hidden fields, so do it here
  productFormTitle.textContent = "Add Product";
  productFormError.hidden = true;
}

// When the form is closed after editing, empty it so the next "Add Product" starts clean.
// (A half-typed NEW product is kept, in case the form was closed by mistake.)
productPopup.addEventListener("toggle", (event) => {
  if (event.newState === "closed" && productForm.elements.id.value) resetForm();
});

/* ---------- 4. Save the form ----------
   The browser only fires "submit" once every HTML check in the form has passed,
   so the values are already valid here. */
productForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // stay on this page: we send the form to the database ourselves

  const fields = productForm.elements;
  const chosenType = fields.type.selectedOptions[0];

  const product = {
    name: fields.name.value.trim(),
    category: chosenType.parentElement.label, // the <optgroup> heading above the chosen type
    type: fields.type.value,
    pack: fields.pack.value.trim(),
    price: Number(fields.price.value),
    icon: fields.icon.value,
    rx: fields.rx.checked
  };
  const editingId = fields.id.value; // empty when adding a new product

  saveProductButton.disabled = true;
  productFormError.hidden = true;

  try {
    if (editingId) {
      const saved = await updateProduct(editingId, product);
      products = products.map((item) => (item.id === saved.id ? saved : item));
    } else {
      const saved = await addProduct(product);
      products.push(saved);
    }
  } catch (error) {
    console.error(error);
    productFormError.textContent = saveErrorMessage(error);
    productFormError.hidden = false;
    return; // keep the form open so nothing typed is lost
  } finally {
    saveProductButton.disabled = false;
  }

  resetForm();
  productPopup.hidePopover();
  showProducts();
  showToast(editingId ? `✓ ${product.name} updated` : `✓ ${product.name} added to the store`);
});

// Turn the database's error code into a message the admin understands
function saveErrorMessage(error) {
  if (error.code === "23505") return "A product with this name and pack size already exists.";
  if (error.code === "42501") return "Your login is not allowed to change products. Please log in again.";
  if (error.code === "23514") return "The database refused one of the values. Please check the form.";
  return "Could not save the product. Please check your internet connection and try again.";
}

/* ---------- 5. Remove a product ---------- */
async function removeProduct(product, button) {
  const sure = confirm(`Remove "${product.name}" from the store?\n\nCustomers will no longer see it. Old orders keep their copy of it.`);
  if (!sure) return;

  button.disabled = true;
  try {
    await deleteProduct(product.id);
    products = products.filter((item) => item.id !== product.id);
    showProducts();
    showToast(`${product.name} removed from the store`);
  } catch (error) {
    console.error(error);
    button.disabled = false;
    showToast("Could not remove the product. Please try again.");
  }
}
