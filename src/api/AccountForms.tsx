import { FormEvent, useState } from 'react';
import { api, ApiError, errorMessage } from './client';
import { Session } from './useSession';

import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, Phone, User } from 'lucide-react';
import { ErrorNote } from '../ui';
import { navigate } from '../routes';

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

function CustomerField({ field, login, error }: { field: Field; login: boolean; error?: string }) {
  const [visible, setVisible] = useState(false);
  const { label, name, required = true, ...props } = field;
  const secret = props.type === 'password';
  const Icon = secret ? LockKeyhole : name === 'email' ? Mail : name === 'phone' ? Phone : User;
  const placeholder = login ? 'Enter your ' + label.toLowerCase() : name === 'email' ? 'Email address' : label + (required ? '' : ' (optional)');
  return <div>
    <div className="auth-input">
      <Icon aria-hidden size={19} strokeWidth={1.7} />
      <input {...props} type={visible ? 'text' : props.type} name={name} aria-label={label} placeholder={placeholder} required={required} aria-invalid={!!error} />
      {secret && <button type="button" aria-label={(visible ? 'Hide ' : 'Show ') + label.toLowerCase()} onClick={() => setVisible(!visible)}>
        {visible ? <Eye size={17} /> : <EyeOff size={17} />}
      </button>}
    </div>
    {error && <p className="text-red-800 text-xs mt-1">{error}</p>}
  </div>;
}

function AccountForm({ fields, label, submit, mode }: {
  mode?: 'login' | 'register';
  fields: Field[];
  label: string;
  submit: (body: Record<string, string>, remember: boolean) => Promise<void>;
}) {
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [remember, setRemember] = useState(false);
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
      await submit(body, mode !== 'login' || remember);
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
        {mode ? fields.map(field => <CustomerField key={field.name} field={field} login={mode === "login"} error={fieldErrors[field.name]?.[0]} />) : fields.map(({ label, name, required = true, ...props }) => (
          <label key={name} className="block">
            {label}{required ? '' : ' (optional)'}
            <input {...props} name={name} required={required} className={fieldClass} aria-invalid={Boolean(fieldErrors[name])} />
            {name === 'password' && props.minLength && <small className="block text-brand-muted">Use at least {props.minLength} characters.</small>}
            {fieldErrors[name]?.[0] && <span className="block text-red-700">{fieldErrors[name][0]}</span>}
          </label>
        ))}
        {mode === 'login' && <div className="flex justify-between items-center text-[13px] py-2">
          <label className="flex items-center gap-2"><input type="checkbox" className="w-4 h-4" checked={remember} onChange={e => setRemember(e.target.checked)} />Remember me</label>
          <button type="button" onClick={() => navigate('/forgot-password')}>Forgot password?</button>
        </div>}
        {mode === 'register' && <p className="text-xs py-1">Use at least 8 characters for your password.</p>}
        {error && <p role="alert" className="text-red-700">{error}</p>}
        <button className={primaryButton + " w-full py-3"} type="submit">{busy ? 'Submitting…' : label}{mode && <ArrowRight size={18} />}</button>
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

export function SignIn({ session, customer = false, mode }: { session: Session; customer?: boolean; mode?: "login" | "register" }) {
  const [showRegistration, setRegister] = useState(false);
  const register = mode ? mode === "register" : showRegistration;

  if (session.checking) return <p role="status">Checking your session…</p>;
  return (
    <div className="space-y-4">
      {session.canRetry ? (
        <ErrorNote message="We couldn’t check your session. Try again or sign in below." retry={() => void session.restore()} />
      ) : <ErrorNote message={session.error} />}
      {customer && (
        <div className="flex gap-2">
          <button className={register ? secondaryButton : primaryButton} aria-pressed={!register} onClick={() => setRegister(false)}>Sign in</button>
          <button className={register ? primaryButton : secondaryButton} aria-pressed={register} onClick={() => setRegister(true)}>Register</button>
        </div>
      )}
      <AccountForm
        mode={mode}
        key={String(register)}
        fields={register ? registration : [email, password]}
        label={register ? 'Create Account' : 'Sign In'}
        submit={(body, remember) => session.authenticate(register ? '/auth/register' : '/auth/login', body, remember)}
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
