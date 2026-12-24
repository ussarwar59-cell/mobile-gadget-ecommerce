-- NEXORA database schema. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('customer','admin')),
  created_at timestamptz not null default now()
);
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  description text default '',
  price numeric(12,2) not null check(price >= 0),
  old_price numeric(12,2),
  stock integer not null default 0 check(stock >= 0),
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone text not null,
  address text not null,
  payment_method text not null,
  items jsonb not null,
  total numeric(12,2) not null,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);
create table if not exists public.complaints (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.complaints enable row level security;

-- Profile: users can read their own role; only trusted SQL/service-role admin
-- should assign the first admin role. Do not expose service_role in the browser.
drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles for select to authenticated using (auth.uid() = id);

drop policy if exists "public read active products" on public.products;
create policy "public read active products" on public.products for select to anon, authenticated using (is_active = true);
drop policy if exists "admin manage products" on public.products;
create policy "admin manage products" on public.products for all to authenticated
using (exists(select 1 from public.profiles where id=auth.uid() and role='admin'))
with check (exists(select 1 from public.profiles where id=auth.uid() and role='admin'));

-- Public order/complaint submission is intentionally NOT enabled in this starter schema.
-- Before launch, implement submissions through a Supabase Edge Function with CAPTCHA,
-- server-side validation, rate limiting, inventory checks and notification integration.
-- The browser code's insert calls will fail until that secure function is implemented.
drop policy if exists "admin read orders" on public.orders;
create policy "admin read orders" on public.orders for select to authenticated
using (exists(select 1 from public.profiles where id=auth.uid() and role='admin'));
drop policy if exists "admin update orders" on public.orders;
create policy "admin update orders" on public.orders for update to authenticated
using (exists(select 1 from public.profiles where id=auth.uid() and role='admin'))
with check (exists(select 1 from public.profiles where id=auth.uid() and role='admin'));

drop policy if exists "admin read complaints" on public.complaints;
create policy "admin read complaints" on public.complaints for select to authenticated
using (exists(select 1 from public.profiles where id=auth.uid() and role='admin'));

-- After creating your own Supabase Auth user, assign admin role from SQL Editor:
-- insert into public.profiles (id, role)
-- select id, 'admin' from auth.users where email = 'YOUR_ADMIN_EMAIL'
-- on conflict (id) do update set role='admin';
