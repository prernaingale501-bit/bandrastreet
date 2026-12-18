/// <reference types="vite/client" />

export type Panel = 'website' | 'vendor' | 'admin';
export type VendorStatus = 'pending' | 'approved' | 'rejected';

export interface User {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  role: 'customer' | 'vendor' | 'super_admin';
  vendor_profile?: VendorProfile | null;
}

export interface VendorProfile {
  id: number;
  business_name: string;
  business_phone: string | null;
  tax_number: string | null;
  address_line: string;
  city: string;
  state: string;
  postal_code: string;
  status: VendorStatus;
  rejection_reason: string | null;
  approved_at: string | null;
}

export interface VendorApplication extends VendorProfile {
  user: User;
  approver?: User | null;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields: Record<string, string[]> = {},
    public retryAfter?: number,
  ) {
    super(message);
  }
}

const configuredOrigin = import.meta.env.VITE_API_URL?.trim();
const baseUrl = (configuredOrigin || (import.meta.env.DEV ? 'http://127.0.0.1:8000' : '')).replace(/\/+$/, '');

function getApiOrigin() {
  if (!baseUrl) throw new Error('The store is not connected to its API yet. Set VITE_API_URL and rebuild.');
  const url = new URL(baseUrl);
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password ||
      url.pathname !== '/' || url.search || url.hash ||
      (window.location.protocol === 'https:' && url.protocol !== 'https:')) {
    throw new Error('VITE_API_URL must be a plain https origin such as https://api.example.com');
  }
  return url.origin;
}

export type Query = Record<string, string | number | boolean | null | undefined>;

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: Record<string, unknown> | FormData;
  query?: Query;
  token?: string;
  signal?: AbortSignal;
  /** Return the response as a Blob (invoices, CSV exports). */
  blob?: boolean;
}

export function withQuery(path: string, query?: Query) {
  if (!query) return path;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') params.set(key, String(value));
  }
  const text = params.toString();
  return text ? `${path}${path.includes('?') ? '&' : '?'}${text}` : path;
}

export async function api<T = any>(
  path: string,
  { method = 'GET', body, query, token, signal, blob = false }: RequestOptions = {},
): Promise<T> {
  const origin = import.meta.env.DEV && import.meta.env.MODE !== 'test' ? '' : getApiOrigin();
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  const timeout = method === 'GET' ? AbortSignal.timeout?.(15000) : undefined;
  const requestSignal = timeout && signal ? (AbortSignal.any?.([signal, timeout]) ?? signal) : timeout ?? signal;
  let response: Response;
  try {
    response = await fetch(`${origin}/api/v1${withQuery(path, query)}`, {
      method,
      signal: requestSignal,
      headers: {
        Accept: blob ? '*/*' : 'application/json',
        // For FormData the browser must set the multipart boundary itself.
        ...(body && !isForm ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? (isForm ? (body as FormData) : JSON.stringify(body)) : undefined,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error('Could not reach the store. Please try again shortly.');
  }

  if (import.meta.env.DEV && response.status >= 500 && !response.headers.get('content-type')?.includes('json')) {
    throw new Error('Could not reach the store. Please try again shortly.');
  }
  if (response.ok && blob) return (await response.blob()) as T;
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const retry = Number(response.headers.get('Retry-After'));
    const message = response.status >= 500 || response.status === 404
      ? 'This content is temporarily unavailable. Please try again shortly.'
      : data?.message || 'We couldn’t complete your request. Please try again.';
    throw new ApiError(
      response.status,
      response.status === 429 && retry ? `${message} Try again in ${retry} seconds.` : data?.reason ? `${message} ${data.reason}` : message,
      data?.errors,
      retry || undefined,
    );
  }
  if (data === null) throw new Error('We couldn’t load this information. Please try again.');
  return data;
}

export function errorMessage(error: unknown) {
  if (error instanceof ApiError && Object.keys(error.fields).length) {
    const first = Object.values(error.fields)[0]?.[0];
    if (first) return first;
  }
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

// Single-field edits use the partial-update route. Laravel also accepts the
// full set of validated form fields on PATCH, as in the Postman examples.
export function updateMethod(before: Record<string, unknown>, fields: Record<string, unknown>) {
  const changed = Object.keys(fields).filter(key => String(before[key] ?? '') !== String(fields[key] ?? ''));
  return changed.length === 1 ? 'PATCH' : 'PUT';
}
