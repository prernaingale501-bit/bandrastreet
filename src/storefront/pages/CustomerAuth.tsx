import { COMPANY } from '../../company';
import type { ReactNode } from 'react';
import { Check, Gem, RefreshCcw, ShieldCheck, Truck } from 'lucide-react';
import { SignIn } from '../../api/AccountForms';
import { Session } from '../../api/useSession';
import { navigate } from '../../routes';
import './customer-auth.css';

const services = [
  [Truck, 'Free Shipping', 'Above ₹1,999'],
  [RefreshCcw, 'Easy Returns', '7-Day Policy'],
  [ShieldCheck, 'Secure Payments', 'Protected checkout'],
  [Gem, 'Authentic Brands', 'Curated Collections'],
] as const;

export default function CustomerAuth({ mode, session }: { mode: 'login' | 'register'; session: Session }) {
  const join = mode === 'register';
  return (
    <CustomerAuthLayout mode={mode}>
      <h1>{join ? 'Create Your Account' : 'Welcome Back'}</h1>
      <p className="mb-5">{join ? 'Create an account to save favourites and track orders.' : 'Sign in to your account'}</p>
      <SignIn key={mode} session={session} mode={mode} />
      <p className="text-center mt-6">
        {join ? 'Already have an account? ' : 'New here? '}
        <button onClick={() => navigate(join ? '/login' : '/register')}>{join ? 'Sign in' : 'Create an account'}</button>
      </p>
    </CustomerAuthLayout>
  );
}

export function CustomerAuthLayout({ mode, children }: { mode: 'login' | 'register'; children: ReactNode }) {
  const join = mode === 'register';
  return (
    <div className={'customer-auth ' + mode}>
      <div className="auth-stage">
        <div className="auth-copy">
          <p className="max-w-[215px] text-xs leading-relaxed tracking-[.16em] text-[#ffe1aa]">{COMPANY.legalName}</p>
          <h2>{join ? <>Join Our<br />Community</> : <>Luxury<br />Fashion<br />Everyday</>}</h2>
          {join ? <ul className="space-y-4">
            {['Exclusive collections', 'Faster checkout', 'Order tracking', 'Personalized offers'].map(item =>
              <li key={item} className="flex items-center gap-3"><Check size={18} className="rounded-full bg-[#d4a358] text-black p-0.5" />{item}</li>)}
          </ul> : <><hr className="w-12 border-[#efbe70] mb-5" /><p className="max-w-[185px] leading-relaxed">Sign in to shop the latest collections, track orders and more.</p></>}
        </div>
        <section className="auth-card">
          {children}
        </section>
      </div>
      <div className="auth-services">
        {services.map(([Icon, name, detail]) => <div key={name}>
          <Icon size={38} strokeWidth={1.35} className="mx-auto mb-2" />
          <strong className="block font-semibold">{name}</strong>
          <span className="text-white">{detail}</span>
        </div>)}
      </div>
    </div>
  );
}
