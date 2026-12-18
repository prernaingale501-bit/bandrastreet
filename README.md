# Bandra Street

React + TypeScript + Tailwind frontend for the Bandra Street multi-vendor marketplace. It contains **no product, order or report data of its own**: every screen reads and writes through the Laravel REST API described in `FRONTEND.md` / the Postman collection.

Marketplace operated by **FAUIEX TECHNOLOGIES PRIVATE LIMITED**, Office No. 303, Devavrata Premises CSL, Navi Mumbai, Thane, Maharashtra 400703 · GSTIN **27AAFCF7355P1ZX** (details live in `src/company.ts` and appear in the footer, `/#/about` and checkout).

## Run locally
```bash
cp .env.example .env.local   # VITE_API_URL=http://127.0.0.1:8000  (origin only, no /api/v1)
npm install
npm run dev                  # http://localhost:7689
```
Allow the frontend origin and the `Authorization` header in Laravel's CORS config. For GitHub Pages set the Actions variable `VITE_API_URL` to the public **https** API origin; without it the built site shows "not connected" instead of fake data.

## Surfaces (hash routes)
| Route | What |
| --- | --- |
| `/#/`, `/shop`, `/product/:slug` | Catalogue, filters, variants, reviews, recommendations |
| `/#/checkout`, `/account/*` | Cart merge, addresses, COD checkout, orders, returns, invoices, wishlist, reviews, history, profile |
| `/#/about`, `/forgot-password`, `/reset-password`, `/email-verified` | Company/GST info, recovery, verification result |
| `/#/vendor` | Dashboard, products + variants + images, orders, review replies |
| `/#/admin` | Dashboard, vendors, products, categories, coupons, customers, orders, returns, reviews, reports/CSV |

## Where to adjust if a response field differs
All assumptions about response shapes beyond the envelope in `FRONTEND.md` are isolated in `src/api/normalize.ts` (plus the table columns in `src/portal/*`). Verify against real responses once the API is reachable.
