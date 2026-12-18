import { ArrowRight, Mail } from 'lucide-react';
import { CustomerAuthLayout } from './CustomerAuth';
import { FormEvent, useState } from 'react';
import { api } from '../../api/client';
import { navigate } from '../../routes';
import { btn, card, ErrorNote, Field, input, useAction } from '../../ui';

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState('');
  const a = useAction();
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const r = await a.run(() => api<{ message?: string }>('/auth/forgot-password', { method: 'POST', body: { email: email.trim() } }));
    if (r) setSent(r.message ?? 'If that email has an account, a reset link is on its way.');
  };
  return (
    <CustomerAuthLayout mode="login">
      <h1>{sent ? 'Check Your Inbox' : 'Forgot Password?'}</h1>
      {sent ? <p role="status">{sent}</p> : (
        <form onSubmit={submit}>
          <p className="mb-5">Enter your account email to receive a password reset link.</p>
          <fieldset disabled={a.busy}>
            <div className="auth-input">
              <Mail aria-hidden size={19} strokeWidth={1.7} />
              <input type="email" name="email" aria-label="Email" placeholder="Enter your email"
                required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            <ErrorNote message={a.error} />
            <button type="submit" className="w-full py-3 disabled:opacity-50">
              {a.busy ? 'Sending…' : 'Send Reset Link'} <ArrowRight aria-hidden size={18} />
            </button>
          </fieldset>
        </form>
      )}
      <p className="text-center mt-6">
        <button onClick={() => navigate('/login')}>Back to sign in</button>
      </p>
    </CustomerAuthLayout>
  );
}

// The emailed link supplies ?email=…&token=… on this route. Keep these values out of logs.
export function ResetPassword({ params }: { params: URLSearchParams }) {
  const email = params.get('email') ?? ''; const token = params.get('token') ?? '';
  const [pw, setPw] = useState({ password: '', password_confirmation: '' });
  const [done, setDone] = useState('');
  const a = useAction();
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (pw.password !== pw.password_confirmation) { a.setError('Passwords must match.'); return; }
    const r = await a.run(() => api<{ message?: string }>('/auth/reset-password', { method: 'POST', body: { email, token, ...pw } }));
    if (r) setDone(r.message ?? 'Your password was reset. Sign in with the new password.');
  };
  if (!email || !token) return <div className="max-w-md mx-auto px-4 py-12"><p role="alert">This reset link is incomplete. Request a new one.</p><button className="underline" onClick={() => navigate('/forgot-password')}>Request a new link</button></div>;
  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <form onSubmit={submit} className={card + ' space-y-4'}>
        <h1 className="font-serif-ed text-3xl">Choose a new password</h1>
        {done ? <p role="status" className="text-sm">{done} <button type="button" className="underline" onClick={() => navigate('/login', true)}>Sign in</button></p> : <>
          <Field label="New password"><input className={input} type="password" minLength={8} required autoComplete="new-password" value={pw.password} onChange={(e) => setPw({ ...pw, password: e.target.value })} /></Field>
          <Field label="Confirm password"><input className={input} type="password" minLength={8} required autoComplete="new-password" value={pw.password_confirmation} onChange={(e) => setPw({ ...pw, password_confirmation: e.target.value })} /></Field>
          <ErrorNote message={a.error} /><button className={btn} disabled={a.busy}>{a.busy ? 'Saving…' : 'Reset password'}</button></>}
      </form>
    </div>
  );
}

export function EmailVerified({ params }: { params: URLSearchParams }) {
  const ok = params.get('status') === 'success';
  return (
    <div className="max-w-md mx-auto px-4 py-12 space-y-3">
      <h1 className="font-serif-ed text-3xl">{ok ? 'Email verified' : 'Verification link invalid'}</h1>
      <p className="text-sm text-brand-muted">{ok ? 'Thanks — your email address is confirmed.' : 'This link is invalid or has expired. Sign in and request a new verification email from your account.'}</p>
      <button className={btn} onClick={() => navigate('/')}>Continue shopping</button>
    </div>
  );
}
