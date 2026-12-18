import { FormEvent, useEffect, useState } from 'react';
import { ApiError, errorMessage } from '../../api/client';
import { list, money, Raw, totalRows, unwrap } from '../../api/normalize';
import { COMPANY } from '../../company';
import { navigate } from '../../routes';
import { btn, btnLine, card, eyebrow, ErrorNote, Field, input, Loading, useAction, useAsync } from '../../ui';
import { Thumb } from '../cards';
import { useShop } from '../shop';

export const emptyAddress = { full_name: '', phone: '', address_line1: '', address_line2: '', city: '', state: '', postal_code: '', country: 'IN', is_default: false };

export function AddressForm({ initial = emptyAddress, onSave, onCancel, busy, error, fields }: {
  initial?: typeof emptyAddress; onSave: (a: typeof emptyAddress) => void; onCancel?: () => void; busy: boolean; error: string; fields?: Record<string, string[]>;
}) {
  const [a, setA] = useState(initial);
  const set = (k: keyof typeof emptyAddress) => (e: { target: { value: string } }) => setA({ ...a, [k]: e.target.value });
  const submit = (e: FormEvent) => { e.preventDefault(); onSave(a); };
  const f = (k: string) => fields?.[k]?.[0];
  return (
    <form onSubmit={submit} className="grid sm:grid-cols-2 gap-3">
      <Field label="Full name" error={f('full_name')}><input className={input} required maxLength={150} value={a.full_name} onChange={set('full_name')} autoComplete="name" /></Field>
      <Field label="Phone" error={f('phone')}><input className={input} required type="tel" maxLength={20} value={a.phone} onChange={set('phone')} autoComplete="tel" /></Field>
      <div className="sm:col-span-2"><Field label="Address line 1" error={f('address_line1')}><input className={input} required maxLength={255} value={a.address_line1} onChange={set('address_line1')} autoComplete="address-line1" /></Field></div>
      <div className="sm:col-span-2"><Field label="Address line 2 (optional)" error={f('address_line2')}><input className={input} maxLength={255} value={a.address_line2 ?? ''} onChange={set('address_line2')} autoComplete="address-line2" /></Field></div>
      <Field label="City" error={f('city')}><input className={input} required value={a.city} onChange={set('city')} autoComplete="address-level2" /></Field>
      <Field label="State" error={f('state')}><input className={input} required value={a.state} onChange={set('state')} autoComplete="address-level1" /></Field>
      <Field label="Postal code" error={f('postal_code')}><input className={input} required maxLength={20} value={a.postal_code} onChange={set('postal_code')} autoComplete="postal-code" /></Field>
      <label className="flex items-center gap-2 text-sm self-end pb-2"><input type="checkbox" checked={a.is_default} onChange={(e) => setA({ ...a, is_default: e.target.checked })} /> Make default</label>
      <div className="sm:col-span-2 flex gap-3 items-center"><button className={btn} disabled={busy}>{busy ? 'Saving…' : 'Save address'}</button>
        {onCancel && <button type="button" className={btnLine} onClick={onCancel}>Cancel</button>}<ErrorNote message={error} /></div>
    </form>
  );
}

export default function Checkout() {
  const { session, cart, refreshCart, openAuth, notify } = useShop();
  const request = session.request; const userId = session.user?.id;
  const addresses = useAsync(async (signal) => userId ? list(await request('/addresses', { signal })) : [], [userId, request]);
  const [addressId, setAddressId] = useState<number | null>(null);
  const [step, setStep] = useState(0);
  const [adding, setAdding] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState('');
  const [couponError, setCouponError] = useState('');
  const addAction = useAction(); const placeAction = useAction();
  const [addrFields, setAddrFields] = useState<Record<string, string[]>>({});
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => { if (userId) void refreshCart().catch(() => undefined); }, [userId, refreshCart]);
  useEffect(() => {
    if (addressId || !addresses.data?.length) return;
    setAddressId((addresses.data.find((a) => a.is_default) ?? addresses.data[0]).id);
  }, [addresses.data, addressId]);

  // Preview again whenever address, cart or coupon changes.
  const cartSig = cart.lines.map((l) => `${l.id}:${l.quantity}`).join(',');
  const quote = useAsync(async (signal) => {
    if (!userId || !addressId || !cart.lines.length) return null;
    try {
      return unwrap(await request('/checkout', { query: { address_id: addressId, coupon_code: coupon }, signal })) as Raw;
    } catch (e) {
      if (coupon && e instanceof ApiError && e.status === 422) { setCouponError(errorMessage(e)); setCoupon(''); return null; }
      throw e;
    }
  }, [userId, addressId, coupon, cartSig, request]);

  if (!userId) return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-3"><h1 className="font-serif-ed text-4xl font-light">Checkout</h1>
      <button className="underline" onClick={() => openAuth()}>Sign in to continue to checkout</button></div>
  );

  const saveAddress = async (a: typeof emptyAddress) => {
    setAddrFields({});
    const r = await addAction.run(async () => {
      try { return await request('/addresses', { method: 'POST', body: { ...a, address_line2: a.address_line2 || undefined } }); }
      catch (e) { if (e instanceof ApiError) setAddrFields(e.fields); throw e; }
    });
    if (r) { const created = unwrap(r); setAdding(false); addresses.reload(); if (created?.id) setAddressId(created.id); }
  };

  const applyCoupon = (e: FormEvent) => { e.preventDefault(); setCouponError(''); setCoupon(couponInput.trim()); };

  const place = async () => {
    if (quote.loading || timedOut || !quote.data?.can_place_order) return;
    setTimedOut(false);
    try {
      const order = await placeAction.run(async () => unwrap(await request('/orders', { method: 'POST', body: {
        address_id: quote.data!.address?.id ?? addressId, payment_method: 'cod', ...(quote.data!.coupon?.code ? { coupon_code: quote.data!.coupon.code } : {}),
      } })));
      if (order?.id) { await refreshCart().catch(() => undefined); notify('Order placed'); navigate('/account/orders/' + order.id); }
    } catch { /* handled below */ }
  };
  // Network failure / timeout: the order may have been created, so never retry automatically.
  useEffect(() => { if (placeAction.error.startsWith('Could not reach')) setTimedOut(true); }, [placeAction.error]);

  const q = quote.data;
  const rows = q ? totalRows(q.totals ?? q) : [];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-10 grid lg:grid-cols-[1fr_380px] gap-10">
      <nav aria-label="Checkout steps" className="flex justify-center gap-6 lg:col-span-2">
        {['Address','Payment','Review'].map((name,i) => <button key={name} className="text-sm" disabled={i>step || placeAction.busy} aria-current={step===i ? 'step' : undefined} onClick={()=>setStep(i)}>
          <span className={`block rounded-full w-8 h-8 leading-8 mx-auto mb-2 border ${i<=step?'bg-brand-primary text-white':''}`}>{i+1}</span>{name}
        </button>)}
      </nav>
      <div className="space-y-8">
        <h1 className="font-serif-ed text-4xl">{['Delivery Address','Payment','Review Order'][step]}</h1>
        {step === 0 ? <section className="space-y-3">

          {addresses.loading ? <Loading /> : <ErrorNote message={addresses.error} retry={addresses.reload} />}
          <div className="grid sm:grid-cols-2 gap-3">
            {addresses.data?.map((a) => (
              <label key={a.id} className={`${card} !p-4 text-sm cursor-pointer ${addressId === a.id ? 'border-brand-primary' : ''}`}>
                <input type="radio" name="address" className="mr-2" checked={addressId === a.id} onChange={() => setAddressId(a.id)} />
                <b>{a.full_name}</b>{a.is_default && <span className="ml-2 text-[10px] uppercase text-brand-primary">Default</span>}
                <span className="block mt-1 text-brand-muted">{[a.address_line1, a.address_line2, a.city, a.state, a.postal_code].filter(Boolean).join(', ')}</span>
                <span className="block text-brand-muted">{a.phone}</span>
              </label>
            ))}
          </div>
          {adding ? <div className={card}><AddressForm busy={addAction.busy} error={addAction.error} fields={addrFields} onSave={saveAddress} onCancel={() => setAdding(false)} /></div>
            : <button className={btnLine} onClick={() => setAdding(true)}>Add a new address</button>}
        </section> : <>
        {addresses.data?.filter(a=>a.id===addressId).map(a=><div className={card} key={a.id}>
          <b>{a.full_name}</b><p>{[a.address_line1,a.address_line2,a.city,a.state,a.postal_code].filter(Boolean).join(', ')}</p>
        </div>)}
        <section className={card}>
          <p className={eyebrow}>Payment</p>
          <p className="text-sm">Cash on delivery. Pay the delivery partner when each part of your order arrives.</p>
        </section>
        <section className="space-y-2 text-sm text-brand-muted">
          <p className={eyebrow}>Seller & tax information</p>
          <p>Marketplace operated by {COMPANY.legalName} · GSTIN {COMPANY.gstin}. Your tax invoice is available from your order page once placed.</p>
        </section>
        </>}
      </div>

      <aside className={card + ' h-fit space-y-4'}>
        <p className={eyebrow}>Order summary</p>
        {cart.lines.length === 0 ? <p className="text-sm text-brand-muted">Your bag is empty.</p> : (
          <ul className="space-y-3">
            {cart.lines.map((l) => (
              <li key={l.id} className="flex gap-3 text-sm">
                <div className="w-14 aspect-[3/4] shrink-0 bg-brand-secondary"><Thumb src={l.image} alt={l.name} /></div>
                <div className="flex-1"><p>{l.name}</p><p className="text-brand-muted">{[l.size, l.color].filter(Boolean).join(' · ')} Qty {l.quantity}</p>
                  {l.issue && <p className="text-red-700">{l.issue}</p>}</div>
                <p>{money(l.lineTotal)}</p>
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={applyCoupon} className="flex gap-2"><input className={input} placeholder="Coupon code" aria-label="Coupon code" value={couponInput} onChange={(e) => setCouponInput(e.target.value)} />
          <button className={btnLine}>Apply</button></form>
        <ErrorNote message={couponError} />
        {quote.loading ? <Loading label="Updating totals…" /> : <ErrorNote message={quote.error} retry={quote.reload} />}
        {rows.length > 0 && <dl className="space-y-1.5 text-sm">{rows.map((r) => (
          <div key={r.label} className={`flex justify-between ${r.strong ? 'border-t border-brand-border pt-2 font-semibold' : ''}`}><dt>{r.label}</dt><dd>{r.label === 'Discount' ? '− ' : ''}{money(r.value)}</dd></div>))}</dl>}
        {q && !q.can_place_order && <p role="alert" className="text-sm text-red-700">{q.message ?? 'Check the items in your bag and your address before placing the order.'}</p>}
        <ErrorNote message={placeAction.error} />
        {timedOut && <p className="text-sm">The request did not finish. Before trying again, <button className="underline" onClick={() => navigate('/account/orders')}>check your order history</button> to avoid a duplicate order.</p>}
        {step < 2 ? <button className={btn + ' w-full'} disabled={adding || !addressId || quote.loading || !q?.can_place_order} onClick={()=>{setStep(step+1);window.scrollTo(0,0)}}>
          {step===0?'Continue to Payment':'Review Order'}
        </button> : <button className={btn + ' w-full'} disabled={placeAction.busy || timedOut || quote.loading || !q?.can_place_order} onClick={() => void place()}>{placeAction.busy ? 'Placing order…' : 'Place order (cash on delivery)'}</button>}
      </aside>
    </div>
  );
}
