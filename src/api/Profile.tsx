import { FormEvent, useState } from 'react';
import { Session } from './useSession';
import { btn, card, eyebrow, ErrorNote, Field, input, useAction } from '../ui';

export function Profile({ session }: { session: Session }) {
  const u = session.user!;
  const [message, notify] = useState('');
  const [first, ...rest] = u.full_name.split(' ');
  const [f, setF] = useState({ first_name: first ?? '', last_name: rest.join(' ') });
  const [pw, setPw] = useState({ current_password: '', password: '', password_confirmation: '' });
  const a1 = useAction(); const a2 = useAction(); const a3 = useAction();
  const resend = async () => { const x = await a3.run(() => session.request('/auth/email/resend', { method: 'POST' })); if (x !== undefined) notify('Verification email sent. Open the link in the email to confirm.'); };
  const saveProfile = async (e: FormEvent) => { e.preventDefault(); const x = await a1.run(() => session.request('/profile', { method: 'PUT', body: f })); if (x !== undefined) { notify('Profile updated'); void session.restore(); } };
  const savePw = async (e: FormEvent) => { e.preventDefault(); if (pw.password !== pw.password_confirmation) { a2.setError('Passwords must match.'); return; }
    const x = await a2.run(() => session.request('/profile/password', { method: 'PUT', body: pw })); if (x !== undefined) { notify('Password changed. Other devices were signed out.'); setPw({ current_password: '', password: '', password_confirmation: '' }); } };
  return (
    <div className="grid md:grid-cols-2 gap-8">
      {message && <p role="status" className="md:col-span-2">{message}</p>}
      <form onSubmit={saveProfile} className={card + ' space-y-3'}><p className={eyebrow}>Your details</p><p className="text-sm text-brand-muted">{u.email} · <button type="button" className="underline" disabled={a3.busy} onClick={() => void resend()}>Resend verification email</button></p><ErrorNote message={a3.error} />
        <Field label="First name"><input className={input} required value={f.first_name} onChange={(e) => setF({ ...f, first_name: e.target.value })} /></Field>
        <Field label="Last name"><input className={input} required value={f.last_name} onChange={(e) => setF({ ...f, last_name: e.target.value })} /></Field>
        <ErrorNote message={a1.error} /><button className={btn} disabled={a1.busy}>Save</button></form>
      <form onSubmit={savePw} className={card + ' space-y-3'}><p className={eyebrow}>Change password</p>
        <Field label="Current password"><input className={input} type="password" required autoComplete="current-password" value={pw.current_password} onChange={(e) => setPw({ ...pw, current_password: e.target.value })} /></Field>
        <Field label="New password"><input className={input} type="password" minLength={8} required autoComplete="new-password" value={pw.password} onChange={(e) => setPw({ ...pw, password: e.target.value })} /></Field>
        <Field label="Confirm new password"><input className={input} type="password" minLength={8} required autoComplete="new-password" value={pw.password_confirmation} onChange={(e) => setPw({ ...pw, password_confirmation: e.target.value })} /></Field>
        <ErrorNote message={a2.error} /><button className={btn} disabled={a2.busy}>Change password</button></form>
    </div>
  );
}

