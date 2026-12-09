# Connecting ButtDoctor to Supabase

Supabase stores your orders online and handles the admin login.
Do these steps once. It takes about 10 minutes and the free plan is enough.

---

## Step 1: Create a Supabase project

1. Go to **https://supabase.com** and click **Start your project**. Sign up (signing in with GitHub or Google is fine).
2. Click **New project**.
3. Fill in:
   - **Name:** `buttdoctor`
   - **Database password:** click **Generate a password** and save it somewhere safe. The website doesn't need it, but you might later.
   - **Region:** pick the one closest to Pakistan (for example *Mumbai* or *Singapore*).
4. Click **Create new project** and wait about a minute while it starts.

## Step 2: Create the tables

1. In the left menu, open **SQL Editor**.
2. Click **New query**.
3. Open the file `supabase/setup.sql` from this project, copy **everything** in it, and paste it into the editor.
4. Click **Run**. You should see **"Success. No rows returned"**.

This creates the `orders`, `products` and `admins` tables, and the security rules:
- Customers can **place** orders, but can't see anyone's orders.
- Only admins can see, change, or delete orders.
- Everyone can see the products, but only admins can add, edit or remove them.

5. Click **New query** again, open `supabase/seed-products.sql`, paste everything and click **Run**.
   This fills the store with the 32 starter products (8 in each of the 4 categories). After that you manage products from the admin page.

## Step 3: Turn off public sign-ups

Only people you add should have accounts.

1. Left menu → **Authentication** → **Sign In / Providers** (on some versions it's under **Settings**).
2. Turn **off** "Allow new users to sign up".
3. Click **Save**.

## Step 4: Create your admin login

1. Left menu → **Authentication** → **Users**.
2. Click **Add user** → **Create new user**.
3. Enter the admin's **email** and a **strong password**, tick **Auto Confirm User**, and click **Create user**.
4. Go back to **SQL Editor** → **New query**, paste this (change the email to the one you just used), and click **Run**:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'your-admin-email@example.com'
on conflict do nothing;
```

It should say **"Success. 1 row affected"**. If it says 0 rows, check the email matches exactly.

To add more staff later, repeat Step 4 with their email.

## Step 5: Connect the website

1. Left menu → **Project Settings** (gear icon) → **API** (it may be called **Data API** or **API Keys**).
2. Copy two values:
   - **Project URL**: looks like `https://abcdefgh.supabase.co`
   - **anon public** key (also called **publishable** key): a long text
3. Open `js/db.js` in this project and paste them in place of the placeholders:

```js
const SUPABASE_URL = "https://abcdefgh.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOi...your long key...";
```

4. Save the file.

> ⚠️ **Never** paste the `service_role` or `secret` key into the website. That key skips all security rules.
> The anon / publishable key is designed to be public. Your security rules from Step 2 protect the data.

## Step 6: Test it

1. Open `index.html`, add a product to the cart, and place an order.
2. Open `admin.html` and log in with the email and password from Step 4.
3. Your order should be there. Try changing its status and pressing the WhatsApp button.
4. Keep the admin page open and place another order in a different tab. It should appear on its own (look for the green **Live** dot).

You can also see every order in Supabase: **Table Editor** → **orders**.

---

## Problems?

| What you see | What to do |
|---|---|
| Admin page says "Database not connected" | Step 5 isn't done, or `js/db.js` still has `PASTE_...` in it. |
| "Wrong email or password" | Check them in **Authentication → Users**. You can reset the password there. |
| "This account is not an admin" | Run the SQL from Step 4 with that exact email. |
| "Could not place your order" | Make sure Step 2 ran without errors. Press F12 → **Console** in the browser to see the exact error. |

## Good to know

- **Products and prices** are managed from the admin page (**Products** tab). The categories themselves are in `js/data.js`.
- **Order prices:** a technical person could send an order with a changed price, so always check the total on the admin page before delivering.
- **Free plan:** Supabase pauses a free project after about a week with no visits. Open your dashboard and click **Restore** if that happens.
