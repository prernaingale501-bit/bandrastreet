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
  ) {
    super(message);
  }
}

const baseUrl = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');

export async function api<T>(
  path: string,
  { method = 'GET', body, token, signal }: {
    method?: 'GET' | 'POST' | 'PATCH';
    body?: Record<string, string>;
    token?: string;
    signal?: AbortSignal;
  } = {},
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${baseUrl}/api/v1${path}`, {
      method,
      signal,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error('Could not reach the API. Check your connection and try again.');
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = data?.message || `Request failed (${response.status}).`;
    throw new ApiError(response.status, data?.reason ? `${message} ${data.reason}` : message, data?.errors);
  }
  if (!data) throw new Error('The API returned an invalid response.');
  return data;
}

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}
