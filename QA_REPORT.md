# Bandra Street marketplace QA

**Audit date** 14 December 2026  
**Release status** Storefront improvements are in the local workspace. Live commerce remains blocked by the production API, database and payment integration. The public deployment was audited and was left at its existing version.

## Follow-up storefront changes

Header search opens with an empty search field and displays text suggestions after a query. Guests can browse and search. Wishlist, add-to-bag and checkout require customer sign-in. Bag and wishlist data are stored per customer in the current browser. Earlier guest lists remain outside the signed-in account data. The sections below record the original audit and local regression pass before this follow-up.

## 1. Features already working

The public GitHub Pages site returned HTTP 200. Its storefront rendered the editorial homepage, fixture catalog, category browsing, live search suggestions, product details, lookbook, and bag quantity controls. The customer account UI and the public vendor and admin sign-in entry points were present. Source review found API calls for customer registration, sign-in, session restore, sign-out, vendor registration and admin vendor decisions.

## 2. Features that were missing

- Shareable storefront, product, brand, checkout and portal URLs, and an empty bag and wishlist for new visitors.
- Dedicated Clothing, Footwear and Beauty discovery, plus a full results page from header search.
- Authoritative catalog, category, seller, variant and stock data, and customer-owned cart, wishlist and address records.
- Server-calculated checkout, actual payment or COD placement, order tracking, cancellations, returns and refunds.
- Connected vendor listings, inventory, assigned orders, commissions, earnings and payouts.
- Connected admin customer, product, category, order, coupon, refund and commission management, and revenue reporting.

## 3. Bugs discovered

| Where | Finding |
| --- | --- |
| Public storefront | New browser sessions began with one item in the bag and two wishlist items. |
| Public search | A query such as `  loafers  ` returned no suggestions. Pressing Enter did not open results. |
| Public checkout | The shipping form was prefilled with sample contact details. The payment step asked for card or UPI, expiry and CVV. Completing the flow created a browser-only “Order Confirmed” and “Razorpay Verified” state. |
| Storefront source | The PIN checker inferred eligibility from the first digit and showed a fixed delivery date. Review and newsletter forms reported success with browser-only data. Several mega-menu labels led to the same collection. |
| Dashboard source | Most vendor and admin actions changed local samples without reaching shared orders, catalog or financial records. |
| API client | Production could fall back to a loopback origin. Malformed session payloads and vendor lists could enter the UI. |
| Responsive QA | At 320 px the wordmark competed with account controls. At 390 px sticky navigation could cover product controls when scrolling to them. |

## 4. Bugs fixed

- Removed simulated ordering, card entry, sample contact details, fake order history and returns, and unsupported review, delivery and newsletter actions. Checkout displays availability and the current bag summary.
- Replaced vendor and admin demo dashboard actions with explicit service availability states. The admin vendor application list and decision actions still use their configured API.
- Fixed whitespace handling and Enter submission in header search, preserved live collection search, and removed duplicate mega-menu destinations.
- Corrected mobile header sizing, sticky scroll clearance, filter and drawer labels, dialog focus, Escape handling and reduced-motion behavior.
- Production builds require an explicitly configured API origin. HTTPS deployments require an HTTPS API. Added session and vendor list response guards.

## 5. Features newly implemented

- GitHub Pages-compatible hash routes for home, collections and search, product details, brand collections, lookbook, checkout, vendor and admin entry points, and an unavailable-page state.
- Clothing and Footwear filters against the existing catalog and a Beauty empty state. Brand collections show existing catalog entries grouped by label.
- Guest bag and wishlist persistence on the current browser. Saved bag rows use product, size and colour references with quantities. Display fields and prices are rebuilt from the current catalog. Size and colour selections, quantity updates, item removal and an explicitly estimated `WELCOME15` discount remain available.
- Existing fashion photography now loads as separate assets. The main production JavaScript bundle is approximately 247 KB minified and 71 KB gzip, down from 624 KB minified and 353 KB gzip measured before extraction.

## 6. Backend integrations still required

The workspace contains no deployed or runnable Bandra Street API implementation. The documented service did not respond at the local API port. The neighboring Laravel project exposes commerce routes, but its contract differs, including `/api/user`, `name`, `admin` and `/api/admin/vendor-applications` versus this client's `/api/v1/auth/me`, `full_name`, `super_admin` and `/api/v1/admin/vendors`. The neighboring project was left untouched. The standalone Supabase migration has no runtime integration and does not cover the required order, item, address, variant and payment lifecycle. If adopted, it needs a review of moderation write permissions, seller data visibility and the active-seller requirement for public product listings before use.

| Integration | Required backend behavior |
| --- | --- |
| Identity and access | Configure the authoritative HTTPS origin and CORS. Verify registration, password handling, expiry and revocation. Apply server-side role, ownership and approved-vendor checks to protected requests. |
| Catalog and inventory | Persist categories, public storefront profiles, products, images, moderated revisions and variant SKUs. Publish only sellable, approved listings. Expose availability and facets and update stock atomically when an order is placed. Beauty requires actual products and images. |
| Customer records | Store customer cart and wishlist, support guest merge, validate and save delivery addresses, and snapshot shipping data at order placement. |
| Checkout and payments | Quote coupon eligibility, taxes, delivery and stock on the server. Place orders idempotently. Integrate hosted Razorpay checkout with private server credentials, verified events and reconciliation. Apply COD availability and payment rules on the backend. |
| Orders and after-sales | Persist order lines, vendor fulfillment assignment and tracking history. Enforce cancellation and return eligibility, process refunds through the payment provider, and reconcile stock and financial records. |
| Vendor operations | Connect registration and approval to seller profiles. Scope products, inventory and assigned orders by vendor. Calculate commission and net earnings from recorded transactions, and reconcile payouts. |
| Admin operations | Persist and authorize customer changes, vendor decisions, product approval, categories, order operations, coupon rules, refunds and commission settings. Aggregate revenue and sales from the order and payment records. |

## 7. Pages and workflows tested

The public deployment was exercised in Chromium at 390, 768 and 1440 px for home, search suggestions, product detail, bag quantity controls and checkout. The three public portal entry points also rendered. No uncaught JavaScript error or broken loaded image was observed during those public smoke checks.

The local Chromium regression passed at 320, 390, 768, 1024 and 1440 px, with no horizontal overflow or uncaught JavaScript errors observed on the checked routes. It loaded the production build under the GitHub Pages base path and covered the homepage, Clothing, Footwear and Beauty, the other catalog categories, all 12 product detail URLs, a brand collection, all four lookbook-to-product links, checkout and its empty state, the missing-page state, customer account and vendor application dialogs, and both portal sign-in routes. Interaction checks included search submission and empty results, price sorting, colour and size selection, size guide, wishlist reload, bag quantity and removal, valid and invalid coupon estimates, and browser Back.

A separately configured build used intercepted API responses to verify the client contract for customer registration, session restore, sign-out, invalid login payloads, vendor application submission, the pending-vendor access gate, and admin application list, detail, approval and rejection requests. Those checks exercised the client only. They provide no evidence of production authorization or persistence.

## 8. Remaining issues

The local catalog, ratings and product imagery are editorial fixtures. Some variants share images or use editorial photos. The bag, wishlist and coupon estimate are local to the browser, and a date-specific delivery estimate requires a shipping service. No real registration, payment, COD order, privileged mutation, refund or payout was performed. Backend authorization, tenancy, database persistence, carrier status and settlement all require testing against the intended service and test accounts.
