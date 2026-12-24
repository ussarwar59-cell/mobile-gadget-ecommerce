# NEXORA — Mobile & Gadget Store

A responsive storefront starter with animated UI, product catalogue, cart, checkout form, complaint form and a separate admin console.

## Files
- `index.html` — storefront
- `styles.css` — responsive design and animations
- `app.js` — catalogue, cart and forms
- `admin.html`, `admin.css`, `admin.js` — admin console
- `config.js` — public project configuration
- `supabase.sql` — initial database schema and security policies

## Important before publishing
This is a starter build, not a fully production-ready commerce system yet. The visual storefront works in demo mode using sample products. Admin functions require Supabase setup. Real order and complaint submission are deliberately blocked by the SQL policies until a secure Supabase Edge Function is added. Do not loosen policies to allow anonymous inserts in production.

## Supabase setup
1. Create a Supabase project.
2. Open SQL Editor and run all of `supabase.sql`.
3. In Project Settings → API, copy the Project URL and the `anon` / publishable key.
4. Put them in `config.js` as `SUPABASE_URL` and `SUPABASE_ANON_KEY`.
5. In Authentication, create your admin user (use a strong unique password).
6. Run the admin-role SQL at the bottom of `supabase.sql`, replacing `YOUR_ADMIN_EMAIL` with the exact admin email.
7. Sign in at `/admin.html`.

Never put the `service_role` key in `config.js`, GitHub, or frontend code.

## Social links
Edit `config.js` and set:
- `WHATSAPP_NUMBER` to country code + number, digits only (e.g. 8801XXXXXXXXX)
- `FACEBOOK_URL`, `INSTAGRAM_URL`, `YOUTUBE_URL` to your actual page URLs.

## Product images
The current admin form accepts a public image URL. A proper upload button needs Supabase Storage bucket setup and a storage upload implementation; it is not represented as working yet.

## Orders and payments — important
The current checkout form is a UI starter. The included SQL intentionally does not allow anonymous order inserts. Before accepting real customer orders, add a Supabase Edge Function that validates the request, checks stock and prices from the database, rate-limits submissions, stores the order securely and sends notifications. Do not trust prices sent by the browser.
bKash/Nagad choices currently mean manual confirmation only. No real payment gateway is connected. A merchant account and approved gateway/API integration are required.

## Deployment
For a first preview, upload the project files to a GitHub repository and enable GitHub Pages (Settings → Pages → Deploy from a branch → `main` → `/ (root)`). Use a custom domain only after you own/control its DNS. `nexora.com` availability/ownership is not included or assumed.
