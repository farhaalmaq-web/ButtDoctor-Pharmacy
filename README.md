# ButtDoctor Pharmacy

An online pharmacy web app built for the Software Quality Engineering (SQE) course.
Customers browse medicines and health products, add them to a cart and place Cash on Delivery orders.
Staff log in to an admin panel (the **Admin Login** button in the top-right corner of every page) to manage
the product catalogue (add, edit, remove), see orders live, update their status and message customers on WhatsApp.

**Live site:** https://farhaalmaq-web.github.io/ButtDoctor-Pharmacy/

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, vanilla JavaScript |
| Backend | Supabase (REST API + Auth + Realtime) |
| Database | PostgreSQL on Supabase, with Row Level Security |

## Pages

- `index.html`: home page with store categories (product counts come from the database)
- `products.html`: product listing with category and type filters
- `cart.html`: cart and checkout form; re-checks the latest prices before saving the order
- `admin.html`: admin login, then two tabs:
  - **Orders**: live order list, status updates, WhatsApp button
  - **Products**: search, filter by category, add, edit and remove products

## Project structure

```
├── index.html, products.html, cart.html, admin.html
├── css/style.css
├── js/
│   ├── data.js         store categories (products come from the database)
│   ├── cart.js         cart logic (localStorage)
│   ├── main.js         home page
│   ├── products.js     products page
│   ├── cart-page.js    checkout + form validation
│   ├── db.js           Supabase connection, products + orders API, admin login
│   └── admin-page.js   admin panel
├── supabase/
│   ├── setup.sql          tables, triggers and security rules
│   └── seed-products.sql  the 96 starter products
└── SETUP-SUPABASE.md   step-by-step database setup
```

## Running it

The site is already connected to its Supabase project (`js/db.js`), and the tables and
security rules from `supabase/setup.sql` are in place.

1. Open `index.html` in a browser, or serve the folder with any static server
   (for example the VS Code Live Server extension).
2. To use your own Supabase project instead, follow [SETUP-SUPABASE.md](SETUP-SUPABASE.md)
   and put its Project URL and publishable key into `js/db.js`.

Only the anon / publishable key goes in `js/db.js`. Never commit the `service_role` key.

## API testing (Postman)

Supabase exposes the database as a REST API, so it can be tested in Postman:

- **Base URL:** `https://evvpsmwqfstftheumcve.supabase.co/rest/v1`
- **Headers:** `apikey: <publishable key from js/db.js>` and `Content-Type: application/json`
- Admin requests also need `Authorization: Bearer <access token>`. Get the token from
  `POST https://evvpsmwqfstftheumcve.supabase.co/auth/v1/token?grant_type=password`
  with body `{"email": "...", "password": "..."}` (the `access_token` field).

| Request | As customer (no token) | As admin (with token) |
|---|---|---|
| `GET /products` | ✅ list of products | ✅ list of products |
| `POST /products` | ❌ refused (401/403) | ✅ product added |
| `PATCH /products?id=eq.1` | ❌ refused | ✅ product updated |
| `DELETE /products?id=eq.1` | ❌ refused | ✅ product removed |
| `POST /orders` | ✅ order saved as Pending | ✅ |
| `GET /orders` | ❌ refused (permission error) | ✅ all orders |

The database also refuses bad data on its own, for example a product with price `0`, or an
order whose `total` is not `subtotal + delivery`.
