-- =========================================================
-- ButtDoctor Pharmacy - database setup for Supabase
-- Run this ONCE: Supabase dashboard > SQL Editor > New query > paste all > Run
-- It is safe to run again (it skips things that already exist).
-- =========================================================

-- ---------- 1. Orders table ----------
create table if not exists public.orders (
  id               bigint generated always as identity primary key,
  order_id         text not null unique,
  name             text not null check (char_length(name) between 3 and 100),
  phone            text not null check (phone ~ '^03[0-9]{9}$'),
  address          text not null check (char_length(address) between 10 and 500),
  whatsapp_updates boolean not null default true,
  items            jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 100),
  subtotal         integer not null check (subtotal >= 0),
  delivery         integer not null check (delivery >= 0),
  total            integer not null check (total = subtotal + delivery),
  payment          text not null default 'Cash on Delivery',
  status           text not null default 'Pending'
                   check (status in ('Pending', 'Confirmed', 'Out for Delivery', 'Delivered', 'Cancelled')),
  placed_at        timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- Keep updated_at correct whenever an order changes
create or replace function public.touch_updated_at()
returns trigger language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists orders_touch_updated_at on public.orders;
create trigger orders_touch_updated_at
  before update on public.orders
  for each row execute function public.touch_updated_at();

-- ---------- 2. Admins table (which logins are allowed into the admin page) ----------
create table if not exists public.admins (
  user_id  uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);

-- true when the person who is logged in is in the admins table
create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------- 3. Security rules (Row Level Security) ----------
alter table public.orders enable row level security;
alter table public.admins enable row level security;

-- Customers (not logged in) may only ADD a new order, always as "Pending".
-- They can never read, change or delete orders.
drop policy if exists "Customers can place orders" on public.orders;
create policy "Customers can place orders" on public.orders
  for insert to anon, authenticated
  with check (status = 'Pending');

-- Only admins can see, change and delete orders
drop policy if exists "Admins can view orders" on public.orders;
create policy "Admins can view orders" on public.orders
  for select to authenticated using (public.is_admin());

drop policy if exists "Admins can update orders" on public.orders;
create policy "Admins can update orders" on public.orders
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins can delete orders" on public.orders;
create policy "Admins can delete orders" on public.orders
  for delete to authenticated using (public.is_admin());

-- The admins table has no policies on purpose: nobody can read or change it
-- from the website. You manage it only from the Supabase dashboard.

-- Table permissions. Customers can only fill in these columns;
-- status, dates and id are always set by the database.
revoke all on public.orders from anon, authenticated;
revoke all on public.admins from anon, authenticated;
grant insert (order_id, name, phone, address, whatsapp_updates, items, subtotal, delivery, total)
  on public.orders to anon, authenticated;
grant select, update, delete on public.orders to authenticated;
-- Only logged-in users need is_admin() (the admin page calls it after login)
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- ---------- 4. Products table (the store's catalogue, managed from the admin page) ----------
create table if not exists public.products (
  id         bigint generated always as identity primary key,
  name       text not null check (char_length(btrim(name)) between 2 and 100),
  -- The store only sells these 4 categories (they match js/data.js)
  category   text not null constraint products_category_allowed
             check (category in ('Medicines', 'Medical Devices', 'Vitamins & Supplements', 'Skin & Beauty')),
  type       text not null check (char_length(type) between 1 and 60),
  pack       text not null check (char_length(btrim(pack)) between 1 and 50),
  price      integer not null check (price between 1 and 1000000),
  icon       text not null default '💊' check (char_length(icon) between 1 and 8),
  rx         boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- The same product name with the same pack size can only exist once (ignores capital letters and spaces at the ends)
create unique index if not exists products_name_pack_unique
  on public.products (lower(btrim(name)), lower(btrim(pack)));

drop trigger if exists products_touch_updated_at on public.products;
create trigger products_touch_updated_at
  before update on public.products
  for each row execute function public.touch_updated_at();

alter table public.products enable row level security;

-- Everyone (customers too) can see the products
drop policy if exists "Anyone can view products" on public.products;
create policy "Anyone can view products" on public.products
  for select to anon, authenticated using (true);

-- Only admins can add, edit and remove products
drop policy if exists "Admins can add products" on public.products;
create policy "Admins can add products" on public.products
  for insert to authenticated with check (public.is_admin());

drop policy if exists "Admins can edit products" on public.products;
create policy "Admins can edit products" on public.products
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins can remove products" on public.products;
create policy "Admins can remove products" on public.products
  for delete to authenticated using (public.is_admin());

revoke all on public.products from anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert (name, category, type, pack, price, icon, rx) on public.products to authenticated;
grant update (name, category, type, pack, price, icon, rx) on public.products to authenticated;
grant delete on public.products to authenticated;

-- ---------- 5. Live updates: new orders appear on the admin page instantly ----------
do $$
begin
  alter publication supabase_realtime add table public.orders;
exception
  when duplicate_object then null; -- already added
end;
$$;
