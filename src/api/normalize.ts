// Every assumption about response field names lives in this file.
// FRONTEND.md fixes the envelope (data / links / meta) and the product-card fields
// (id, slug, name, image, price, in_stock); everything else is read defensively so a
// renamed field degrades to "missing" instead of crashing. Check against real responses.
/* eslint-disable @typescript-eslint/no-explicit-any */
export type Raw = Record<string, any>;

export const num = (v: unknown, fallback = 0) => {
  const n = typeof v === 'string' ? parseFloat(v) : (v as number);
  return Number.isFinite(n) ? n : fallback;
};

export const money = (v: unknown) =>
  '₹' + num(v).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });

export const dateText = (v: unknown) => {
  if (!v) return '';
  const d = new Date(String(v));
  return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const unwrap = <T = Raw>(raw: any): T => (raw && typeof raw === 'object' && 'data' in raw ? raw.data : raw);
export const list = (raw: any): Raw[] => {
  const d = unwrap(raw);
  return Array.isArray(d) ? d : [];
};

export interface Page<T> { items: T[]; page: number; lastPage: number; total?: number }
export function toPage<T = Raw>(raw: any, map: (r: Raw) => T = (r) => r as T): Page<T> {
  const items = (Array.isArray(raw?.data) ? raw.data : Array.isArray(raw) ? raw : []).map(map);
  return {
    items,
    page: num(raw?.meta?.current_page ?? raw?.current_page, 1),
    lastPage: Math.max(1, num(raw?.meta?.last_page ?? raw?.last_page, 1)),
    total: raw?.meta?.total ?? raw?.total,
  };
}

export interface Variant {
  id: number; slug: string; sku?: string; size?: string; color?: string;
  price: number; stock?: number; inStock: boolean; images: string[];
}
export interface Product {
  id: number; slug: string; name: string; image: string | null; images: string[];
  price: number; compareAt?: number; inStock: boolean; description: string;
  category?: string; brand?: string; vendor?: string; rating?: number; reviewCount?: number;
  size?: string; color?: string; variants: Variant[]; raw: Raw;
}

const imageUrls = (r: Raw): string[] => {
  const out: string[] = [];
  const push = (v: any) => {
    const url = typeof v === 'string' ? v : v?.url;
    if (typeof url !== 'string') return;
    const path = url.match(/^(?:https?:\/\/[^/]+)?(\/api\/v1\/images\/[a-zA-Z0-9-]+)(?:\?.*)?$/)?.[1];
    const u = path ? (import.meta.env.DEV ? '' : (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')) + path : url;
    if (u && !out.includes(u)) out.push(u);
  };
  if (r.image) push(r.image);
  if (r.primary_image) push(r.primary_image);
  (r.images ?? []).forEach(push);
  return out;
};

export function toVariant(r: Raw): Variant {
  return {
    id: r.id, slug: r.slug ?? String(r.id), sku: r.sku,
    size: r.variant_size ?? r.size ?? undefined, color: r.variant_color ?? r.color ?? undefined,
    price: num(r.price), stock: r.stock !== undefined ? num(r.stock) : undefined,
    inStock: r.in_stock ?? (r.stock !== undefined ? num(r.stock) > 0 : true),
    images: imageUrls(r),
  };
}

export function toProduct(r: Raw): Product {
  const images = imageUrls(r);
  const variants: Variant[] = (r.variants ?? []).map(toVariant);
  return {
    id: r.id, slug: r.slug ?? String(r.id), name: r.name ?? r.title ?? 'Untitled',
    image: images[0] ?? null, images, price: num(r.price),
    compareAt: r.compare_at_price ? num(r.compare_at_price) : r.original_price ? num(r.original_price) : undefined,
    inStock: r.in_stock ?? (r.stock !== undefined ? num(r.stock) > 0 : true),
    description: r.description ?? '', category: r.category?.name ?? r.category_name,
    brand: r.brand?.name ?? (typeof r.brand === 'string' ? r.brand : r.description?.match(/^Brand:\s*(.+)$/mi)?.[1]?.trim()),
    vendor: r.vendor?.business_name ?? r.vendor?.name ?? r.vendor_name,
    rating: r.rating_avg !== undefined ? num(r.rating_avg) : r.average_rating !== undefined ? num(r.average_rating) : r.rating !== undefined ? num(r.rating) : undefined,
    reviewCount: r.rating_count ?? r.reviews_count ?? r.review_count,
    size: r.variant_size ?? undefined, color: r.variant_color ?? undefined,
    variants, raw: r,
  };
}

export interface Category { image?: string; active?: boolean; id: number; name: string; slug: string; children: Category[] }
export const toCategory = (r: Raw): Category => ({
  image: imageUrls(r)[0], active: r.is_active, id: r.id, name: r.name, slug: r.slug ?? String(r.id), children: (r.children ?? []).map(toCategory),
});
export const flattenCategories = (c: Category[]): Category[] => c.flatMap((x) => [x, ...flattenCategories(x.children)]);

export interface CartLine {
  id: number; productId: number; name: string; image: string | null; price: number;
  quantity: number; lineTotal: number; size?: string; color?: string; issue?: string; slug?: string;
}
export function toCartLine(r: Raw): CartLine {
  const p = r.product ?? r;
  const price = num(r.unit_price ?? r.price ?? p.price);
  const quantity = num(r.quantity, 1);
  return {
    id: r.id, productId: num(r.product_id ?? p.id), name: p.name ?? r.name ?? 'Item',
    image: imageUrls(p)[0] ?? imageUrls(r)[0] ?? null, price, quantity,
    lineTotal: num(r.line_total ?? r.subtotal, price * quantity),
    size: p.variant_size ?? r.variant_size, color: p.variant_color ?? r.variant_color,
    issue: r.issue ?? r.warning ?? (r.available === false ? 'No longer available' : undefined), slug: p.slug,
  };
}
export interface Cart { lines: CartLine[]; summary: Raw; canCheckout: boolean; warnings: string[] }
export function toCart(raw: any): Cart {
  const d = unwrap(raw) ?? {};
  const warn = raw?.warnings ?? d?.warnings ?? raw?.warning ?? [];
  return {
    lines: (d.items ?? []).map(toCartLine),
    summary: d.summary ?? {},
    canCheckout: Boolean(d.summary?.can_checkout),
    warnings: (Array.isArray(warn) ? warn : [warn]).map((w: any) => (typeof w === 'string' ? w : w?.message)).filter(Boolean),
  };
}

export const TOTAL_ROWS: [string, string[]][] = [
  ['Subtotal', ['subtotal', 'items_total']],
  ['Discount', ['discount', 'discount_total', 'coupon_discount']],
  ['Shipping', ['shipping', 'shipping_total', 'shipping_fee', 'delivery_fee']],
  ['GST / Tax', ['tax', 'tax_total', 'gst']],
  ['Total', ['total', 'grand_total', 'payable']],
];
export function totalRows(src: Raw): { label: string; value: number; strong: boolean }[] {
  const rows: { label: string; value: number; strong: boolean }[] = [];
  for (const [label, keys] of TOTAL_ROWS) {
    const key = keys.find((k) => src?.[k] !== undefined && src?.[k] !== null) ;
    if (key) rows.push({ label, value: num(src[key]), strong: label === 'Total' });
  }
  return rows;
}

export const statusLabel = (s: unknown) => String(s ?? '').replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
