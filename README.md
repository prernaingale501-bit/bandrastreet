# Bandra Street — Complete React + TypeScript + Tailwind CSS Project

## Live Site

[Open Bandra Street](https://prernaingale501-bit.github.io/bandrastreet/)

The site deploys to GitHub Pages from the `main` branch.

## Local Setup
```bash
npm install
npm run dev
```

## Included Files
- `index.html`, `vite.config.ts`, `tsconfig.json`, `tailwind.config.js`, `postcss.config.js`
- `src/index.css` (Tailwind directives + editorial fonts & animations)
- `src/main.tsx` & `src/App.tsx` (Portal switcher between Storefront, Vendor Portal & Admin Dashboard)
- `src/storefront/BandraStreetStorefront.tsx`
- `src/vendor/VendorDashboard.tsx`
- `src/admin/AdminDashboard.tsx`
- `supabase/migrations/001_bandra_street_rls.sql`

## Laravel API integration

Copy `.env.example` to `.env.local`. Set `VITE_API_URL` to the Laravel origin, without the `/api/v1` suffix. The local default is `http://127.0.0.1:8000`. Allow the frontend origin (`http://localhost:7689` by default) in Laravel's CORS configuration.

- Open the storefront account dialog to register or sign in as a customer, or to apply as a vendor.
- In **Admin Dashboard**, sign in as a super admin and open **Vendor Applications** to review, approve, or reject submissions.
- In **Vendor Portal**, sign in after the application is approved.

For GitHub Pages, set the repository Actions variable `VITE_API_URL` to the public HTTPS API origin and allow the GitHub Pages origin in Laravel. Vite reads the API URL at build time. The catalog is bundled with the site. Customers sign in before using the bag, wishlist or checkout. Bag and wishlist selections are saved per customer in the current browser, and coupon amounts are estimates. Checkout, order history, seller operations and admin commerce tools require the production backend. See [marketplace QA](QA_REPORT.md) for the tested routes and integration requirements.
