import { FormEvent, useState } from 'react';
import { api, ApiError, errorMessage } from './client';
import { Session } from './useSession';

interface Field {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  maxLength?: number;
  minLength?: number;
  autoComplete?: string;
}

const email: Field = { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' };
const password: Field = { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' };
const phone: Field = { name: 'phone', label: 'Phone', type: 'tel', required: false, maxLength: 20 };
const registration: Field[] = [
  { name: 'first_name', label: 'First name', maxLength: 100, autoComplete: 'given-name' },
  { name: 'last_name', label: 'Last name', maxLength: 100, autoComplete: 'family-name' },
  email,
  phone,
  { ...password, minLength: 8, autoComplete: 'new-password' },
  { name: 'password_confirmation', label: 'Confirm password', type: 'password', minLength: 8, autoComplete: 'new-password' },
];
const vendorRegistration: Field[] = [
  ...registration.map((field) => field.name === 'phone' ? { ...field, required: true } : field),
  { name: 'business_name', label: 'Business name', maxLength: 255 },
  { name: 'business_phone', label: 'Business phone', type: 'tel', required: false, maxLength: 20 },
  { name: 'tax_number', label: 'Tax number', required: false, maxLength: 50 },
  { name: 'address_line', label: 'Address', maxLength: 255 },
  { name: 'city', label: 'City', maxLength: 100 },
  { name: 'state', label: 'State', maxLength: 100 },
  { name: 'postal_code', label: 'Postal code', maxLength: 20 },
];

export const primaryButton = 'px-4 py-2 bg-brand-primary text-brand-white disabled:opacity-50';
export const secondaryButton = 'px-4 py-2 border border-brand-border disabled:opacity-50';
export const fieldClass = 'w-full px-3 py-2 border border-brand-border bg-brand-surface';

function AccountForm({ fields, label, submit }: {
  fields: Field[];
  label: string;
  submit: (body: Record<string, string>) => Promise<void>;
}) {
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const body = Object.fromEntries(
      Array.from(new FormData(event.currentTarget), ([name, value]) => [
        name, name.startsWith('password') ? String(value) : String(value).trim(),
      ]),
    );
    setError('');
    setFieldErrors({});
    if (body.password_confirmation !== undefined && body.password !== body.password_confirmation) {
      setFieldErrors({ password_confirmation: ['Passwords must match.'] });
      return;
    }
    setBusy(true);
    try {
      await submit(body);
    } catch (error) {
      setError(errorMessage(error));
      if (error instanceof ApiError) setFieldErrors(error.fields);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <fieldset disabled={busy} className="space-y-3">
        {fields.map(({ label, name, required = true, ...props }) => (
          <label key={name} className="block">
            {label}{required ? '' : ' (optional)'}
            <input {...props} name={name} required={required} className={fieldClass} aria-invalid={Boolean(fieldErrors[name])} />
            {fieldErrors[name]?.[0] && <span className="block text-red-700">{fieldErrors[name][0]}</span>}
          </label>
        ))}
        {error && <p role="alert" className="text-red-700">{error}</p>}
        <button className={primaryButton} type="submit">{busy ? 'Submitting…' : label}</button>
      </fieldset>
    </form>
  );
}

export function VendorRegistration() {
  const [message, setMessage] = useState('');
  return message ? <p role="status">{message}</p> : (
    <AccountForm fields={vendorRegistration} label="Submit application" submit={async (body) => {
      const result = await api<{ message: string }>('/auth/vendor/register', { method: 'POST', body });
      setMessage(result.message);
    }} />
  );
}

export function SignIn({ session, customer = false }: { session: Session; customer?: boolean }) {
  const [register, setRegister] = useState(false);

  if (session.checking) return <p role="status">Checking your session…</p>;
  return (
    <div className="space-y-4">
      {session.error && <p role="alert" className="text-red-700">{session.error}</p>}
      {session.canRetry && <button className={secondaryButton} onClick={() => void session.restore()}>Retry session check</button>}
      {customer && (
        <div className="flex gap-2">
          <button className={register ? secondaryButton : primaryButton} aria-pressed={!register} onClick={() => setRegister(false)}>Sign in</button>
          <button className={register ? primaryButton : secondaryButton} aria-pressed={register} onClick={() => setRegister(true)}>Register</button>
        </div>
      )}
      <AccountForm
        key={String(register)}
        fields={register ? registration : [email, password]}
        label={register ? 'Create account' : 'Sign in'}
        submit={(body) => session.authenticate(register ? '/auth/register' : '/auth/login', body)}
      />
    </div>
  );
}

export function SignOut({ session }: { session: Session }) {
  return (
    <div>
      <button className={secondaryButton} disabled={session.loggingOut} onClick={() => void session.logout()}>
        {session.loggingOut ? 'Signing out…' : 'Sign out'}
      </button>
      {session.error && <p role="alert" className="text-red-700">{session.error}</p>}
    </div>
  );
}
