# ButtDoctor Pharmacy

An online pharmacy web app built for the Software Quality Engineering (SQE) course.
Customers browse medicines and health products, add them to a cart and place Cash on Delivery orders.
Staff log in to an admin panel to see orders live, update their status and message customers on WhatsApp.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, vanilla JavaScript |
| Backend | Supabase (REST API + Auth + Realtime) |
| Database | PostgreSQL on Supabase, with Row Level Security |

## Pages

- `index.html`: home page with store categories
- `products.html`: product listing with category and type filters
- `cart.html`: cart and checkout form (saves the order to the database)
- `admin.html`: admin login, live order list, status updates, WhatsApp button

## Project structure

```
├── index.html, products.html, cart.html, admin.html
├── css/style.css
├── js/
│   ├── data.js         store categories and products
│   ├── cart.js         cart logic (localStorage)
│   ├── main.js         home page
│   ├── products.js     products page
│   ├── cart-page.js    checkout + form validation
│   ├── db.js           Supabase connection, orders API, admin login
│   └── admin-page.js   admin panel
├── supabase/setup.sql  tables, triggers and security rules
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

Supabase exposes the database as a REST API, so orders can be tested in Postman:

- **Base URL:** `https://evvpsmwqfstftheumcve.supabase.co/rest/v1`
- **Headers:** `apikey: <publishable key from js/db.js>` and `Content-Type: application/json`
- `POST /orders` as a customer should succeed (new order saved as Pending)
- `GET /orders` as a customer should be refused with a permission error (customers can't read orders)
- Admin requests also need `Authorization: Bearer <access token>` from
  `POST https://<your-project>.supabase.co/auth/v1/token?grant_type=password`
