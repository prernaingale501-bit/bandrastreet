# Marketplace API coverage

Checked 136 Postman examples covering 115 distinct method and URL combinations. Repeated login panels and status transitions share handlers. Paths use the configured API origin and /api/v1. The signed verification link goes directly to the backend from the customer’s email. The storefront handles the return page.

The table maps source code. It does not certify server responses. Public checks covered health, categories, category detail, products, product detail, images, reviews, related products and latest arrivals. Protected requests and writes were not exercised. The admin duration uses duration_days with a range of 1–365. Edit forms send PATCH for single-field changes and PUT for full updates.

Category artwork uses the supplied image or an image from a matching live product. Brand, size and colour filters appear when the complete matching result fits within five API pages of up to 50 items each. Larger catalogs use server pagination and standard filters.

| Method | Postman path | Implementation |
|---|---|---|
| GET | `/categories` | Storefront.tsx |
| GET | `/categories/{{categorySlug}}` | Shop.tsx and catalog.ts |
| GET | `/health` | AdminPortal.tsx |
| GET | `/products` | Shop.tsx and catalog.ts |
| GET | `/products/{{productSlug}}` | Product.tsx |
| GET | `/images/{{imageUuid}}` | normalize.ts and cards.tsx |
| GET | `/products/{{productSlug}}/reviews` | Product.tsx |
| GET | `/products/{{productSlug}}/recommendations` | Product.tsx |
| GET | `/latest-arrivals` | Home.tsx and Shop.tsx |
| POST | `/auth/login` | useSession.ts |
| POST | `/auth/email/resend` | Profile.tsx |
| POST | `/auth/logout` | useSession.ts |
| GET | `/auth/me` | useSession.ts |
| PUT | `/profile` | Profile.tsx |
| PUT | `/profile/password` | Profile.tsx |
| GET | `{{signedVerificationUrl}}` | Backend email link → AuthPages.tsx |
| POST | `/auth/forgot-password` | AuthPages.tsx |
| POST | `/auth/register` | useSession.ts |
| POST | `/auth/reset-password` | AuthPages.tsx |
| POST | `/auth/vendor/register` | AccountForms.tsx |
| GET | `/addresses` | Account.tsx |
| POST | `/addresses` | Account.tsx |
| GET | `/addresses/{{addressId}}` | Account.tsx |
| PUT | `/addresses/{{addressId}}` | Account.tsx |
| PATCH | `/addresses/{{addressId}}` | Account.tsx |
| DELETE | `/addresses/{{addressId}}` | Account.tsx |
| PATCH | `/addresses/{{addressId}}/default` | Account.tsx |
| GET | `/cart` | shop.tsx |
| DELETE | `/cart` | shop.tsx |
| POST | `/cart/items` | shop.tsx |
| PUT | `/cart/items/{{cartItemId}}` | shop.tsx |
| DELETE | `/cart/items/{{cartItemId}}` | shop.tsx |
| POST | `/cart/merge` | shop.tsx |
| GET | `/checkout` | Checkout.tsx |
| GET | `/orders/{{orderId}}/invoice` | Account.tsx |
| GET | `/orders` | Account.tsx |
| POST | `/orders` | Checkout.tsx |
| GET | `/orders/{{orderId}}` | Account.tsx |
| POST | `/orders/{{orderId}}/cancel` | Account.tsx |
| GET | `/returns` | Account.tsx |
| POST | `/returns` | Account.tsx |
| POST | `/reviews` | Product.tsx |
| GET | `/reviews/eligible` | Account.tsx |
| GET | `/reviews/mine` | Account.tsx |
| PUT | `/reviews/{{reviewId}}` | Account.tsx |
| DELETE | `/reviews/{{reviewId}}` | Account.tsx |
| GET | `/wishlist` | Account.tsx |
| POST | `/wishlist` | shop.tsx |
| GET | `/wishlist/ids` | shop.tsx |
| DELETE | `/wishlist/{{productId}}` | shop.tsx |
| POST | `/wishlist/{{productId}}/move-to-cart` | Account.tsx |
| POST | `/recently-viewed` | Product.tsx |
| GET | `/recently-viewed` | Account.tsx |
| DELETE | `/recently-viewed/{{productId}}` | Account.tsx |
| DELETE | `/recently-viewed` | Account.tsx |
| GET | `/recommendations` | Account.tsx |
| GET | `/vendor/dashboard` | VendorPortal.tsx |
| GET | `/vendor/orders` | VendorPortal.tsx |
| GET | `/vendor/orders/counts` | VendorPortal.tsx |
| GET | `/vendor/orders/{{vendorOrderId}}` | VendorPortal.tsx |
| PATCH | `/vendor/orders/{{vendorOrderId}}/status` | VendorPortal.tsx |
| POST | `/vendor/products/{{productId}}/images` | VendorPortal.tsx |
| DELETE | `/vendor/products/{{productId}}/images/{{imageId}}` | VendorPortal.tsx |
| PATCH | `/vendor/products/{{productId}}/images/{{imageId}}/primary` | VendorPortal.tsx |
| GET | `/vendor/products` | VendorPortal.tsx |
| POST | `/vendor/products` | VendorPortal.tsx |
| GET | `/vendor/products/{{productId}}` | VendorPortal.tsx |
| PUT | `/vendor/products/{{productId}}` | VendorPortal.tsx |
| PATCH | `/vendor/products/{{productId}}` | VendorPortal.tsx |
| DELETE | `/vendor/products/{{productId}}` | VendorPortal.tsx |
| GET | `/vendor/reviews` | VendorPortal.tsx |
| PUT | `/vendor/reviews/{{reviewId}}/reply` | VendorPortal.tsx |
| DELETE | `/vendor/reviews/{{reviewId}}/reply` | VendorPortal.tsx |
| GET | `/admin/categories` | AdminPortal.tsx |
| POST | `/admin/categories` | AdminPortal.tsx |
| GET | `/admin/categories/{{categoryId}}` | AdminPortal.tsx |
| PUT | `/admin/categories/{{categoryId}}` | AdminPortal.tsx |
| PATCH | `/admin/categories/{{categoryId}}` | AdminPortal.tsx |
| DELETE | `/admin/categories/{{categoryId}}` | AdminPortal.tsx |
| GET | `/admin/coupons` | AdminPortal.tsx |
| POST | `/admin/coupons` | AdminPortal.tsx |
| GET | `/admin/coupons/{{couponId}}` | AdminPortal.tsx |
| PUT | `/admin/coupons/{{couponId}}` | AdminPortal.tsx |
| PATCH | `/admin/coupons/{{couponId}}` | AdminPortal.tsx |
| DELETE | `/admin/coupons/{{couponId}}` | AdminPortal.tsx |
| GET | `/admin/customers` | AdminPortal.tsx |
| GET | `/admin/customers/{{customerId}}` | AdminPortal.tsx |
| PATCH | `/admin/customers/{{customerId}}/status` | AdminPortal.tsx |
| GET | `/admin/dashboard` | AdminPortal.tsx |
| GET | `/admin/orders/{{orderId}}/invoice` | AdminPortal.tsx |
| GET | `/admin/orders` | AdminPortal.tsx |
| GET | `/admin/orders/{{orderId}}` | AdminPortal.tsx |
| PATCH | `/admin/orders/{{orderId}}/payment` | AdminPortal.tsx |
| PATCH | `/admin/orders/{{orderId}}/vendor-orders/{{vendorOrderId}}/status` | AdminPortal.tsx |
| GET | `/admin/products` | AdminPortal.tsx |
| GET | `/admin/products/{{productId}}` | AdminPortal.tsx |
| PATCH | `/admin/products/{{productId}}/approve` | AdminPortal.tsx |
| PATCH | `/admin/products/{{productId}}/reject` | AdminPortal.tsx |
| GET | `/admin/reports/coupons` | AdminPortal.tsx |
| GET | `/admin/reports/customers` | AdminPortal.tsx |
| GET | `/admin/reports/inventory` | AdminPortal.tsx |
| GET | `/admin/reports/products` | AdminPortal.tsx |
| GET | `/admin/reports/sales` | AdminPortal.tsx |
| GET | `/admin/reports/vendors` | AdminPortal.tsx |
| GET | `/admin/returns` | AdminPortal.tsx |
| PATCH | `/admin/returns/{{returnId}}` | AdminPortal.tsx |
| GET | `/admin/reviews` | AdminPortal.tsx |
| DELETE | `/admin/reviews/{{reviewId}}` | AdminPortal.tsx |
| PATCH | `/admin/reviews/{{reviewId}}/status` | AdminPortal.tsx |
| GET | `/admin/vendors` | VendorApplications.tsx |
| GET | `/admin/vendors/{{vendorProfileId}}` | VendorApplications.tsx |
| PATCH | `/admin/vendors/{{vendorProfileId}}/approve` | VendorApplications.tsx |
| PATCH | `/admin/vendors/{{vendorProfileId}}/reject` | VendorApplications.tsx |
| GET | `/admin/settings/latest-arrivals` | AdminPortal.tsx |
| PUT | `/admin/settings/latest-arrivals` | AdminPortal.tsx |
