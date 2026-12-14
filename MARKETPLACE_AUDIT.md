# Bandra Street marketplace audit

## Scope and readiness

**Production commerce is blocked.** The checked-out project contains a Vite/React storefront and two dashboards, an HTTP client for an external Laravel API, and a standalone Supabase SQL migration. GitHub Pages deploys the frontend. The checkout, vendor commerce tools, and nearly all admin commerce tools in this repository use browser state or fixtures.

The documented Laravel API did not respond on its default localhost port. This repository contains no Laravel source, database, backend tests, or configured API origin. The neighboring `street-runway-marketplace` Laravel code was inspected for compatibility. It uses `/api/user`, `name`, `admin`, and `/api/admin/vendor-applications`, whereas this client expects `/api/v1/auth/me`, `full_name`, `super_admin`, and `/api/v1/admin/vendors`. Its routes would require an explicit integration decision. The public GitHub Pages URL could not be opened by the web tool. No deployment, payment, refund, live notification, or database mutation was performed.

`COMPLETE` means the stated scope was exercised successfully. `PARTIAL` means a component exists with a material gap. `MISSING` means no implementation was found in the audited application. `NEEDS CONFIGURATION` means a documented dependency is required. `NOT TESTED` records an unverified runtime property.

## Customer

| Module | Feature | Status | Issue | Recommended Fix |
| --- | --- | --- | --- | --- |
| Customer | Registration and email/password sign-in | NEEDS CONFIGURATION | Forms call Laravel registration and login. Account creation, verification and sign-in were unavailable for testing. | Connect the intended API and test registration, duplicate email, verification and login. |
| Customer | Email verification and mobile authentication | MISSING | Phone is collected at registration. No mobile login, OTP flow or customer email verification screen. | Implement verified contact methods with expiry and rate limits. |
| Customer | Forgot and reset password | MISSING | No customer reset UI or client integration. | Integrate the intended backend’s reset broker and transactional mail. |
| Customer | Profile and update name, email, phone, photo | PARTIAL | The account dialog displays the session name and email. No editing, verification or photo upload. | Add an authenticated profile endpoint and contact change verification. |
| Customer | Multiple delivery addresses, create, edit, delete and selection | MISSING | Checkout fields hold temporary values. There is no address book or selection. | Add customer-owned addresses and snapshot the selected address on each order. |
| Customer | Product browsing, categories and product detail | PARTIAL | Existing views consume an embedded catalog with client-side navigation. Admin and vendor changes never reach the storefront. | Load approved products and categories from the production catalog. |
| Customer | Search, suggestions and filters | PARTIAL | Browser search and suggestions use local catalog entries. Full search results are now reachable by form submission. | Back search and facets with the live catalog. |
| Customer | Sort by price, popularity, newest and ratings | PARTIAL | Price and rating use local values. Newest groups by a flag. Dedicated popularity sorting is absent. | Use persisted timestamps, ratings and a defined popularity metric. |
| Customer | Product images, gallery, size and color | PARTIAL | Local images and variant selectors exist. Selected combinations lack a sellable variant ID and stock lookup. | Supply ordered images and authoritative variant data. |
| Customer | Stock availability | MISSING | Storefront product choices have no live stock check. | Display server-backed availability per variant. |
| Customer | Reviews and ratings | PARTIAL | Seeded feedback and transient review additions. No purchase check, persisted rating or moderation integration. | Save eligible reviews and calculate ratings from published reviews. |
| Customer | Wishlist | PARTIAL | In-memory add/remove behavior. Starts empty after the fix. | Persist wishlist entries by customer with guest merge where supported. |
| Customer | Add, remove, quantity update, price calculation | PARTIAL | Cart is in memory and calculates with fixture prices. Starts empty after the fix. | Integrate a persisted cart and server quote with current item prices. |
| Customer | Coupons and discount codes | PARTIAL | Local `WELCOME15` calculation has no eligibility, usage tracking or server validation. | Quote promotions on the server and enforce usage limits transactionally. |
| Customer | Checkout, order placement and confirmation | PARTIAL | Shipping, delivery and payment preview continues to function. Simulated confirmation was removed. | Integrate a quote and idempotent order placement endpoint. |
| Customer | Order history | PARTIAL | Account dialog has an unavailable state. Former browser-only history was removed with simulated orders. | Display persisted orders belonging to the signed-in customer. |
| Customer | Tracking and cancellations | MISSING | No customer tracking data source or cancellation workflow. | Show fulfillment events and enforce cancellation policy server-side. |
| Customer | Return and refund requests | MISSING | No persisted request path. | Add line-level requests with eligibility and status updates. |
| Customer | Invoice generation and download | MISSING | No customer invoice route or artifact. | Generate access-controlled invoices from persisted transactions. |
| Customer | Notifications | MISSING | UI feedback exists. No order, delivery, refund or account delivery integration is available here. | Integrate transactional notifications and record delivery outcomes. |
| Customer | Logout and session management | NEEDS CONFIGURATION | Restore and logout call Laravel. Tokens are browser-stored. Invalid session responses are now rejected before storage. | Verify revocation and expiry against the intended API, then review token storage with the deployment architecture. |

## Admin

| Module | Feature | Status | Issue | Recommended Fix |
| --- | --- | --- | --- | --- |
| Admin | Sales, revenue, orders, vendors, pending orders and product statistics | PARTIAL | Dashboard cards and charts derive from fixtures and local edits. | Query authoritative metrics with consistent order and payment status rules. |
| Admin | Customer counts and pending vendor approvals | PARTIAL | Vendor applications has an API-backed list, but dashboard totals are disconnected from live data. | Add aggregate endpoints and distinguish pending applications from active sellers. |
| Admin | Revenue analytics and sales charts | PARTIAL | Chart data is fixed. | Serve time-series data by period from order and payment records. |
| Admin | Authentication and role permissions | NEEDS CONFIGURATION | React gate accepts `super_admin`. Backend authorization and revocation were unavailable. | Verify server authorization on every action. |
| Admin | Admin users, delegated roles and permissions | MISSING | No management UI or permission matrix. | Implement admin membership and least-privilege permissions with a change log. |
| Admin | Customer management, details, block and unblock | MISSING | No integrated customer management flow was found. | Add customer administration with session revocation on suspension. |
| Admin | Vendor applications, details, approval, rejection and reason | NEEDS CONFIGURATION | List, detail and decision requests exist. The intended endpoints and persisted states were unavailable. | Configure the matching API and verify decision transitions and notifications. |
| Admin | Vendor suspension and reactivation | PARTIAL | Dashboard has fixture status controls. No live selling restriction was demonstrated. | Persist the status and enforce it on listing and checkout. |
| Admin | Product add, edit and delete | MISSING | No authoritative admin product CRUD. | Add product administration with explicit permissions and an audit trail. |
| Admin | Vendor product approval and rejection | PARTIAL | Admin buttons update fixture state independently of vendor and catalog. | Persist moderation and publish only approved revisions. |
| Admin | Categories and subcategories | PARTIAL | Category editing uses component state. No managed category tree. | Implement persisted parent-child categories. |
| Admin | Images, variants, sizes, colors, stock and pricing | PARTIAL | Product rows display sample fields and prices. Admin persistence and variant/inventory management are absent. | Expose admin product editing and inventory operations through backend endpoints. |
| Admin | Featured products, homepage sections, banners and site content | PARTIAL | Featured and banner data are local. No shared publishing pipeline. | Integrate persisted merchandising and content publishing. |
| Admin | Orders, status, shipping, delivery and payment status | PARTIAL | Sample orders and local row effects are disconnected from checkout. | Load live order data and enforce fulfillment transitions server-side. |
| Admin | Cancellation, returns and refunds | PARTIAL | A local refund action changes fixture state without a provider transaction. | Add cancellation and return queues and reconcile provider refunds. |
| Admin | Invoice generation | MISSING | No invoice generator. | Issue invoices from persisted order and tax data. |
| Admin | Coupons, discounts and flash sales | PARTIAL | Local coupon editor has no effect on storefront checkout. No flash-sale scheduling. | Persist promotions with lifecycle, eligibility and budget controls. |
| Admin | Newsletter management | MISSING | No subscriber storage or publishing tools. The storefront now shows signup unavailable. | Integrate consent, subscriptions and unsubscribe handling. |
| Admin | Navigation menus and footer links | MISSING | Navigation and footer content are embedded in the storefront. | Store ordered link groups through the existing content architecture. |
| Admin | Review moderation | PARTIAL | Fixture state only. | Persist moderation decisions with reasons and propagate to rating totals. |
| Admin | Vendor commission, payouts and settlement | PARTIAL | Local commission and payout controls have no ledger or payment transfer. | Record immutable commission and payout entries with reconciliation. |
| Admin | Payment, shipping and tax settings | MISSING | No authoritative settings controls. | Define separate configuration for credentials, shipping zones, COD and taxes. |
| Admin | Reports and sales-data export | PARTIAL | CSV output reflects frontend state rather than production sales. | Export authorized, filtered revenue, order and payout records from the backend. |

## Vendor

| Module | Feature | Status | Issue | Recommended Fix |
| --- | --- | --- | --- | --- |
| Vendor | Registration, owner name, email, mobile, business name and address | NEEDS CONFIGURATION | The application posts to `/auth/vendor/register`; backend persistence was unavailable. | Exercise the intended registration endpoint and validate stored application data. |
| Vendor | GST, PAN, bank account, KYC uploads, store name and description | PARTIAL | Generic optional tax number and business name. No separate PAN, bank, upload or store description flow. | Add conditional fields, private document storage and restricted review. |
| Vendor | Login, pending status and approval gate | NEEDS CONFIGURATION | Client shows the dashboard only for an approved vendor. Pending state and direct API permissions are unverified. | Test pending, approved, rejected and suspended accounts on server endpoints. |
| Vendor | Approval notifications and rejection reason | NEEDS CONFIGURATION | API can return a reason and the admin form submits one. Delivery and persistence could not be verified. | Verify persisted reason, recipient and notification delivery. |
| Vendor | Suspension and loss of selling permissions | MISSING | Session status model has pending, approved and rejected only. | Apply vendor suspension to authenticated mutations and sellability server-side. |
| Vendor | Product, order, sales, revenue and pending-order totals | PARTIAL | Metrics come from browser state and initially empty collections. | Query totals by authenticated vendor ID and live order lines. |
| Vendor | Product performance, commission and earnings reports | PARTIAL | Cards and charts lack live order and ledger inputs. | Calculate metrics from reconciled transactions. |
| Vendor | Add, edit, delete and submit products for approval | PARTIAL | Local edits and submission flags do not reach the admin queue or catalog. | Implement scoped product CRUD and approval handoff. |
| Vendor | Product images, categories, sizes, colors, prices, discounts and availability | PARTIAL | Product editor manages form data and local files without trusted persistence. | Store catalog fields, image metadata and variant availability server-side. |
| Vendor | Inventory and low-stock controls | PARTIAL | Local stock changes cannot affect checkout. | Use per-variant stock adjustments and persisted alerts. |
| Vendor | Assigned orders, customer delivery details and payment status | PARTIAL | UI renders local order shapes. Data scoping and disclosure rules are unverified. | Return only allocated lines and required fulfillment details. |
| Vendor | Accept, reject, status, shipping, tracking, returns and cancellation | PARTIAL | Local status actions and tracking input exist. No policy-backed lifecycle integration. | Implement authorized item-level transitions and carrier tracking. |
| Vendor | Earnings, deductions, net payable, transactions, payout history, pending payouts, report downloads | PARTIAL | Local payout view and CSV have no verified transaction or ledger connection. | Implement reconciled earnings and payout records with scoped reports. |

## Payment, checkout and inventory

| Module | Feature | Status | Issue | Recommended Fix |
| --- | --- | --- | --- | --- |
| Payments | Razorpay | MISSING | No provider checkout or configured server endpoint in this project. Simulated verification and direct card inputs were removed. | Create gateway orders server-side, use hosted checkout and reconcile verified payments. |
| Payments | COD | MISSING | Payment choice remains visible with ordering disabled. No COD order service. | Add server-side availability and unpaid COD fulfillment states. |
| Payments | Success, failure, signature verification and callback processing | MISSING | No provider-linked backend source in this workspace. | Verify provider signatures, order identity, amount, currency and capture before marking paid. |
| Payments | Duplicate payment and duplicate order prevention | MISSING | No durable checkout operation exists. | Use scoped idempotency keys and unique provider identifiers, and replay provider notifications safely. |
| Payments | Refunds and transaction history | MISSING | No provider refund or persisted payment history is wired. | Add a reconciled payment and refund ledger. |
| Payments | Coupon validation, shipping charges and final price | PARTIAL | Amounts come from client constants and fixtures. | Calculate and persist a server quote from live cart data. |
| Payments | Tax calculation | MISSING | No tax component in checkout. | Apply configured tax rules and persist line-level breakdowns. |
| Inventory | Real-time stock, availability and out-of-stock prevention | MISSING | No shared stock record in customer checkout. | Check sellable stock by variant at quote and placement. |
| Inventory | Decrease, restoration and simultaneous-order overselling prevention | MISSING | No authoritative order and inventory transaction. | Use atomic reservation/decrement and idempotent eligible release. |
| Inventory | Low-stock alerts | PARTIAL | Vendor UI evaluates local inventory values. | Emit alerts from persisted inventory changes. |
| Inventory | SKU and variants | PARTIAL | Vendor form and standalone SQL expose SKU fields. SQL has only product-level stock and the application has no variant API integration. | Introduce unique persisted SKUs per sellable variant. |

## Security and permissions

| Module | Feature | Status | Issue | Recommended Fix |
| --- | --- | --- | --- | --- |
| Security | Authentication, hashing, expiry and session revocation | NOT TESTED | Matching Laravel source and service unavailable. Browser tokens remain in local storage. | Inspect password hashing, rate limiting, token expiry and revocation on the authoritative backend. |
| Security | Protected customer, vendor and admin operations and backend permissions | NOT TESTED | React screens enforce local gating. Direct API policy needs backend verification. | Verify role, suspension and ownership checks across all protected endpoints. |
| Security | Vendor isolation and customer PII | NOT TESTED | Live tenancy and delivery-data scoping could not be verified. | Verify cross-account isolation with real test roles and enforce field-level data minimization. |
| Security | SQL injection prevention, input validation and file validation | NOT TESTED | Browser forms validate some fields. No matching server request handling or file validation could be exercised. | Review parameterized queries, server allowlists and authenticated file handling. |
| Security | XSS and CSRF | NOT TESTED | React escapes ordinary text, while the frontend uses bearer tokens. Deployment headers and backend request protections were unavailable. | Review untrusted URLs, rendering, security headers and CSRF for any cookie-backed endpoints. |
| Security | HTTPS API transport | PARTIAL | Production now requires an API URL and HTTPS pages reject non-HTTPS API configuration. Actual deployment settings remain unverified. | Configure the intended HTTPS origin and precise CORS allowlist. |
| Security | Standalone Supabase policy review | PARTIAL | Migration is unwired. Static review found broad active vendor row visibility, vendor writes without protected moderation columns, a profile update policy that queries its own table, and public product visibility without active-vendor linkage. | If Supabase is intended for production, review grants and RLS, expose a public store projection and restrict approval fields before deploying. |

## UI, responsiveness and workflow verification

| Module | Feature | Status | Issue | Recommended Fix |
| --- | --- | --- | --- | --- |
| UI/UX | Homepage, navigation, dropdowns, product cards and detail layouts | PARTIAL | Existing layouts render fixture content. Full navigation and visual coverage were outside the browser smoke checks. | Repeat responsive visual and navigation checks with live content. |
| UI/UX | Cart and checkout | PARTIAL | Existing visual flow is usable as a preview. Actual ordering is unavailable. | Retest totals, shipping, quote changes and error states with the intended API. |
| UI/UX | Customer, admin and vendor dashboards | PARTIAL | Account view and sign-in screens exist. Authenticated dashboard rendering with real data was unavailable. | Test all roles at desktop, tablet and mobile widths. |
| UI/UX | Loading, empty, error and success feedback; validation | PARTIAL | Account and application screens have async feedback. Checkout now shows unavailable state and validates preview shipping inputs. | Verify pending, retry, empty and validation states across live workflows. |
| UI/UX | All links, buttons, images and console coverage | NOT TESTED | Browser smoke checks cover selected paths only. | Run a complete route and interaction sweep with authenticated fixtures on a disposable database. |
| E2E | Customer registration to payment, tracking and return/cancel | NOT TESTED | Provider and matching backend unavailable. | Run with a disposable database and Razorpay test-mode credentials. |
| E2E | Vendor registration, documents, approval, products, assigned orders and earnings | NOT TESTED | Matching API, document storage and shared commerce records unavailable. | Run with admin, approved vendor, suspended vendor and customer test accounts. |
| E2E | Admin approvals, customer management, orders, payments, returns and reports | NOT TESTED | Matching API and test data unavailable. | Verify state and totals from the database across all three roles. |
| E2E | Database persistence and cross-dashboard consistency | NOT TESTED | No active database for this application is available in the workspace. | Run isolated migration, transaction and consistency tests against the intended database engine. |

## Implementation order

1. Identify the authoritative API source, database and deployment environment. Confirm whether to extend the existing Bandra Street API or explicitly adapt the neighboring Laravel service.
2. Verify authentication, session revocation, authorization and vendor approval in an isolated database. Complete document handling and account recovery.
3. Connect catalog, variant inventory, cart, addresses and checkout quotes. Implement atomic stock changes, idempotent order placement, COD controls and Razorpay verification.
4. Complete fulfillment, returns, refunds, invoices, notifications, commissions, payouts and reporting. Exercise all three workflows using provider test mode before enabling ordering.

## Changed files

- `src/storefront/BandraStreetStorefront.tsx` disables simulated checkout completion and card collection, removes fixture cart and wishlist selections, validates shipping preview inputs, enables search submission and mobile account access, and corrects preview feedback.
- `src/api/client.ts` reports missing production configuration, requires HTTPS API transport on HTTPS sites and applies JSON content type to requests with bodies.
- `src/api/useSession.ts` validates API session payloads and ignores stale session restoration responses.
- `MARKETPLACE_AUDIT.md` records findings, verification and implementation dependencies.
