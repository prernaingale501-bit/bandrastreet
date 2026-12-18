import { Profile } from '../../api/Profile';
import { SignOut } from '../../api/AccountForms';
import { ShoppingBag, Heart, MapPin, RotateCcw, Star, History, User } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { updateMethod, ApiError, errorMessage } from '../../api/client';
import { dateText, list, money, Raw, toPage, toProduct, unwrap } from '../../api/normalize';
import { navigate } from '../../routes';
import { Badge, btn, btnDanger, btnLine, card, eyebrow, Empty, ErrorNote, Field, input, Loading, openBlob, Pager, Table, useAction, useAsync } from '../../ui';
import { ProductCard } from '../cards';
import { useShop } from '../shop';
import { AddressForm, emptyAddress } from './Checkout';

const TABS: [string, string][] = [['orders', 'Orders'], ['addresses', 'Addresses'], ['wishlist', 'Wishlist'], ['returns', 'Returns'], ['reviews', 'Reviews'], ['recent', 'Recently viewed'], ['profile', 'Profile']];

function Orders({ page, setPage }: { page: number; setPage: (n: number) => void }) {
  const { session } = useShop(); const request = session.request;
  const r = useAsync(async (signal) => toPage(await request('/orders', { query: { page }, signal })), [page, request]);
  if (r.loading) return <Loading />;
  if (r.error || !r.data) return <ErrorNote message={r.error} retry={r.reload} />;
  return (<>
    {!r.data.items.length && <Empty>You have not placed any orders yet.</Empty>}
    {r.data.items.map(o => <article key={o.id} className={card + ' space-y-4 text-sm'}>
      <div className="flex justify-between items-center"><strong>Order {o.order_number ?? '#' + o.id}</strong><Badge>{o.status}</Badge></div>
      <p>{dateText(o.created_at)} · {money(o.total ?? o.grand_total)} · {o.payment_status}</p>
      {o.items?.map((item: Raw) => <div key={item.id} className="flex items-center gap-3">
        {item.product?.image && <img className="w-14 h-16 object-cover" src={toProduct(item.product).image ?? undefined} alt=""/>}
        {item.product_name ?? item.product?.name} × {item.quantity}
      </div>)}
      <button className={btnLine + ' w-full'} onClick={() => navigate('/account/orders/' + o.id)}>View Order Details</button>
    </article>)}
    <Pager page={r.data} onPage={setPage} />
  </>);
}

export function OrderDetail({ id }: { id: string }) {
  const { session, notify } = useShop(); const request = session.request;
  const r = useAsync(async (signal) => unwrap(await request('/orders/' + id, { signal })) as Raw, [id, request]);
  const cancel = useAction(); const inv = useAction(); const ret = useAction();
  const [reason, setReason] = useState(''); const [cancelOpen, setCancelOpen] = useState(false);
  const [returning, setReturning] = useState<Raw | null>(null); const [returnReason, setReturnReason] = useState('');
  if (r.loading) return <Loading />;
  if (r.error || !r.data) return <ErrorNote message={r.error} retry={r.reload} />;
  const o = r.data;
  const delivered = (o.vendor_orders ?? []).some((v: Raw) => v.status === 'delivered');

  const doCancel = async (e: FormEvent) => { e.preventDefault(); const x = await cancel.run(() => request('/orders/' + id + '/cancel', { method: 'POST', body: { reason: reason.trim() } })); if (x !== undefined) { notify('Order cancelled'); setCancelOpen(false); r.reload(); } };
  const invoice = async () => { const b = await inv.run(() => request<Blob>('/orders/' + id + '/invoice', { blob: true })); if (b) openBlob(b); };
  const doReturn = async (e: FormEvent) => { e.preventDefault(); if (!returning) return;
    const x = await ret.run(() => request('/returns', { method: 'POST', body: { order_item_id: returning.id, reason: returnReason.trim() } }));
    if (x !== undefined) { notify('Return requested'); setReturning(null); setReturnReason(''); r.reload(); } };

  return (
    <div className="space-y-6">
      <button className="underline text-sm" onClick={() => navigate('/account/orders')}>← All orders</button>
      <div className="flex flex-wrap items-center gap-3"><h2 className="font-serif-ed text-3xl">Order {o.order_number ?? '#' + o.id}</h2><Badge>{String(o.status ?? '')}</Badge><Badge>{`Payment ${o.payment_status ?? ''}`}</Badge></div>
      <p className="text-sm text-brand-muted">Placed {dateText(o.created_at)} · Total {money(o.total ?? o.grand_total)}</p>
      {o.address && <p className="text-sm">Deliver to: {[o.address.full_name, o.address.address_line1, o.address.city, o.address.state, o.address.postal_code].filter(Boolean).join(', ')}</p>}
      <div className="flex flex-wrap gap-3">
        {o.can_cancel && <button className={btnDanger} onClick={() => setCancelOpen(true)}>Cancel order</button>}
        {o.status !== 'cancelled' && <button className={btnLine} disabled={inv.busy} onClick={() => void invoice()}>{inv.busy ? 'Preparing…' : 'View invoice'}</button>}
      </div>
      <ErrorNote message={inv.error} />
      {cancelOpen && <form onSubmit={doCancel} className={card + ' space-y-3 max-w-md'}><Field label="Reason for cancelling"><input className={input} required maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} /></Field>
        <ErrorNote message={cancel.error} /><div className="flex gap-2"><button className={btnDanger} disabled={cancel.busy}>Confirm cancellation</button><button type="button" className={btnLine} onClick={() => setCancelOpen(false)}>Keep order</button></div></form>}

      {(o.vendor_orders ?? []).map((v: Raw) => (
        <section key={v.id} className={card + ' space-y-3'}>
          <div className="flex flex-wrap items-center gap-3"><p className={eyebrow}>{v.vendor?.business_name ?? v.vendor_name ?? 'Seller'}</p><Badge>{String(v.status ?? '')}</Badge>
            {v.tracking_number && <span className="text-sm text-brand-muted">{v.carrier} · Tracking {v.tracking_number}</span>}</div>
          <ul className="divide-y divide-brand-border">
            {(v.items ?? []).map((it: Raw) => (
              <li key={it.id} className="py-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                <span>{it.name ?? it.product?.name} × {it.quantity}</span><span>{money(it.line_total ?? it.total ?? num(it.price) * it.quantity)}</span>
                {v.status === 'delivered' && o.payment_status === 'paid' && <button className={btnLine} onClick={() => setReturning(it)}>Request return</button>}
              </li>))}
          </ul>
        </section>
      ))}
      {delivered && o.payment_status !== 'paid' && <p className="text-sm text-brand-muted">Returns open once payment for the order is recorded as paid.</p>}
      {returning && <form onSubmit={doReturn} className={card + ' space-y-3 max-w-md'}><p className="text-sm">Return: {returning.name ?? returning.product?.name} (full line)</p>
        <Field label="Reason"><input className={input} required maxLength={500} value={returnReason} onChange={(e) => setReturnReason(e.target.value)} /></Field>
        <ErrorNote message={ret.error} /><div className="flex gap-2"><button className={btn} disabled={ret.busy}>Submit request</button><button type="button" className={btnLine} onClick={() => setReturning(null)}>Cancel</button></div></form>}
    </div>
  );
}
const num = (v: unknown) => Number(v) || 0;

function Addresses() {
  const { session, notify } = useShop(); const request = session.request;
  const r = useAsync(async (signal) => list(await request('/addresses', { signal })), [request]);
  const [editing, setEditing] = useState<Raw | 'new' | null>(null);
  const act = useAction(); const [fields, setFields] = useState<Record<string, string[]>>({});
  const save = async (a: typeof emptyAddress) => {
    setFields({});
    const x = await act.run(async () => {
      const body = Object.fromEntries(Object.keys(emptyAddress).map(k => [k, (a as Raw)[k]]));
      try { return editing === 'new' ? await request('/addresses', { method: 'POST', body: a }) : await request('/addresses/' + (editing as Raw).id, { method: updateMethod(editing as Raw, body), body }); }
      catch (e) { if (e instanceof ApiError) setFields(e.fields); throw e; }
    });
    if (x !== undefined) { setEditing(null); r.reload(); notify('Address saved'); }
  };
  const remove = async (id: number) => { if (!window.confirm('Delete this address?')) return; await act.run(() => request('/addresses/' + id, { method: 'DELETE' })); r.reload(); };
  const makeDefault = async (id: number) => { await act.run(() => request('/addresses/' + id + '/default', { method: 'PATCH' })); r.reload(); };
  if (r.loading) return <Loading />;
  return (
    <div className="space-y-4">
      <ErrorNote message={r.error || act.error} retry={r.reload} />
      {r.data?.length === 0 && !editing && <Empty>No saved addresses.</Empty>}
      <div className="grid sm:grid-cols-2 gap-3">
        {r.data?.map((a) => (
          <div key={a.id} className={card + ' !p-4 text-sm space-y-2'}>
            <p><b>{a.full_name}</b> {a.is_default && <span className="ml-1 text-[10px] uppercase text-brand-primary">Default</span>}</p>
            <p className="text-brand-muted">{[a.address_line1, a.address_line2, a.city, a.state, a.postal_code].filter(Boolean).join(', ')}<br />{a.phone}</p>
            <div className="flex gap-3 text-[11px] uppercase tracking-[0.1em]"><button className="underline" disabled={act.busy} onClick={async () => {
                const data = await act.run(async () => unwrap(await request('/addresses/' + a.id)));
                if (data) setEditing(data);
              }}>Edit</button>
              {!a.is_default && <button className="underline" onClick={() => void makeDefault(a.id)}>Make default</button>}<button className="underline text-red-700" onClick={() => void remove(a.id)}>Delete</button></div>
          </div>))}
      </div>
      {editing ? <div className={card}><AddressForm key={editing === 'new' ? 'new' : (editing as Raw).id} initial={editing === 'new' ? emptyAddress : { ...emptyAddress, ...(editing as Raw) }} busy={act.busy} error="" fields={fields} onSave={save} onCancel={() => setEditing(null)} /></div>
        : <button className={btn} onClick={() => setEditing('new')}>Add address</button>}
    </div>
  );
}

function Wishlist() {
  const { session, forgetWishlist, notify, refreshCart } = useShop(); const request = session.request;
  const r = useAsync(async (signal) => list(await request('/wishlist', { signal })).map((x) => toProduct(x.product ?? x)), [request]);
  const move = async (p: { id: number }) => {
    try {
      await request(`/wishlist/${p.id}/move-to-cart`, { method: 'POST' });
      forgetWishlist(p.id); await refreshCart(); notify('Moved to your bag'); r.reload();
    } catch (e) { notify(errorMessage(e)); }
  };
  if (r.loading) return <Loading />;
  if (r.error) return <ErrorNote message={r.error} retry={r.reload} />;
  if (!r.data?.length) return <Empty>Your wishlist is empty.</Empty>;
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
      {r.data.map((p) => (
        <div key={p.id} className="space-y-2"><ProductCard product={p} />
          <button className={btnLine} disabled={!p.inStock} onClick={() => void move(p)}>{p.inStock ? 'Move to bag' : 'Out of stock'}</button></div>))}
    </div>
  );
}

function Returns() {
  const { session } = useShop(); const request = session.request;
  const r = useAsync(async (signal) => toPage(await request('/returns', { signal })), [request]);
  if (r.loading) return <Loading />;
  if (r.error || !r.data) return <ErrorNote message={r.error} retry={r.reload} />;
  return <Table rows={r.data.items} empty="No return requests." columns={[
    { label: 'Item', cell: (x) => x.order_item?.name ?? x.item_name ?? '#' + x.order_item_id }, { label: 'Reason', cell: (x) => x.reason },
    { label: 'Status', cell: (x) => <Badge>{String(x.status)}</Badge> }, { label: 'Refund', cell: (x) => x.refund_amount !== undefined ? money(x.refund_amount) : x.amount !== undefined ? money(x.amount) : '—' }, { label: 'Requested', cell: (x) => dateText(x.created_at) }]} />;
}

function Reviews() {
  const { session, notify } = useShop(); const request = session.request;
  const eligible = useAsync(async (signal) => list(await request('/reviews/eligible', { signal })), [request]);
  const mine = useAsync(async (signal) => list(await request('/reviews/mine', { signal })), [request]);
  const [edit, setEdit] = useState<Raw | null>(null); const [form, setForm] = useState({ rating: 5, comment: '' }); const act = useAction();
  const save = async (e: FormEvent) => { e.preventDefault(); if (!edit) return;
    const x = await act.run(() => request('/reviews/' + edit.id, { method: 'PUT', body: { rating: form.rating, comment: form.comment } })); if (x !== undefined) { setEdit(null); mine.reload(); notify('Review updated'); } };
  const del = async (id: number) => { if (!window.confirm('Delete this review?')) return; await act.run(() => request('/reviews/' + id, { method: 'DELETE' })); mine.reload(); eligible.reload(); };
  return (
    <div className="space-y-8">
      <section className="space-y-2"><p className={eyebrow}>Waiting for your review</p>
        {eligible.loading ? <Loading /> : eligible.data?.length ? <ul className="text-sm space-y-1">{eligible.data.map((e) => {
          const p = e.product ?? e; return <li key={e.id}><button className="underline" onClick={() => navigate('/product/' + (p.slug ?? p.id))}>{p.name ?? 'Product'}</button></li>; })}</ul> : <Empty>No delivered purchases are waiting for a review.</Empty>}</section>
      <section className="space-y-2"><p className={eyebrow}>Your reviews</p><ErrorNote message={mine.error || act.error} />
        {mine.data?.length === 0 && <Empty>You have not written any reviews.</Empty>}
        <ul className="space-y-3">{mine.data?.map((rv) => (
          <li key={rv.id} className={card + ' !p-4 text-sm space-y-1'}><p><b>{rv.product?.name ?? 'Product'}</b> · {rv.rating}★ <Badge>{String(rv.status ?? '')}</Badge></p><p>{rv.comment}</p>
            <div className="flex gap-3 text-[11px] uppercase"><button className="underline" onClick={() => { setEdit(rv); setForm({ rating: rv.rating, comment: rv.comment ?? '' }); }}>Edit</button><button className="underline text-red-700" onClick={() => void del(rv.id)}>Delete</button></div></li>))}</ul>
        {edit && <form onSubmit={save} className={card + ' space-y-3 max-w-md'}><Field label="Rating"><select className={input} value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}>{[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}</select></Field>
          <Field label="Comment"><textarea className={input} rows={3} value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} /></Field><div className="flex gap-2"><button className={btn} disabled={act.busy}>Save</button><button type="button" className={btnLine} onClick={() => setEdit(null)}>Cancel</button></div></form>}
      </section>
    </div>
  );
}

function Recent() {
  const { session } = useShop(); const request = session.request;
  const r = useAsync(async (signal) => list(await request('/recently-viewed', { query: { limit: 12 }, signal })).map(toProduct), [request]);
  const rec = useAsync(async (signal) => list(await request('/recommendations', { query: { limit: 8 }, signal })).map(toProduct), [request]);
  const act = useAction();
  const clear = async () => { if (!window.confirm('Clear your entire viewing history?')) return; await act.run(() => request('/recently-viewed', { method: 'DELETE' })); r.reload(); rec.reload(); };
  const remove = async (id: number) => { await act.run(() => request('/recently-viewed/' + id, { method: 'DELETE' })); r.reload(); rec.reload(); };
  return (
    <div className="space-y-8"><ErrorNote message={r.error || act.error} />
      <section className="space-y-3"><div className="flex justify-between"><p className={eyebrow}>Recently viewed</p>{!!r.data?.length && <button className="underline text-sm" onClick={() => void clear()}>Clear history</button>}</div>
        {r.loading ? <Loading /> : !r.data?.length ? <Empty>Nothing viewed yet.</Empty> : <div className="grid grid-cols-2 md:grid-cols-4 gap-5">{r.data.map((p) => <div key={p.id} className="space-y-1"><ProductCard product={p} /><button className="underline text-[11px] uppercase" onClick={() => void remove(p.id)}>Remove</button></div>)}</div>}</section>
      {!!rec.data?.length && <section className="space-y-3"><p className={eyebrow}>Suggested for you</p><div className="grid grid-cols-2 md:grid-cols-4 gap-5">{rec.data.map((p) => <ProductCard key={p.id} product={p} />)}</div></section>}
    </div>
  );
}

export default function Account({ sub }: { sub: string[] }) {
  const { session, openAuth } = useShop();
  const [orderPage, setOrderPage] = useState(1);
  if (!session.user) return <div className="max-w-3xl mx-auto px-4 py-12 space-y-3"><h1 className="font-serif-ed text-4xl font-light">My account</h1><button className="underline" onClick={() => openAuth()}>Sign in to view your account</button></div>;
  const tab = sub[0] || 'orders';
  const icons = [ShoppingBag, MapPin, Heart, RotateCcw, Star, History, User];
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 grid md:grid-cols-[240px_minmax(0,1fr)] gap-8">
      <aside className="space-y-5 md:border-r md:pr-5">
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-brand-primary text-white p-3">{session.user.full_name.slice(0,1)}</span>
          <div className="min-w-0"><b>{session.user.full_name}</b><p className="text-xs break-all">{session.user.email}</p></div>
        </div>
        <nav className="flex overflow-auto gap-1 md:flex-col">
          {TABS.map(([k,l],i) => {
            const Icon = icons[i];
            return <button key={k} onClick={() => navigate('/account/' + k)} aria-current={tab === k ? 'page' : undefined}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm whitespace-nowrap aria-[current=page]:bg-[#eeeee2] hover:bg-brand-secondary">
              <Icon size={17}/>{l}</button>;
          })}
        </nav>
        <SignOut session={session}/>
      </aside>
      <section className="min-w-0 space-y-5">
        <h1 className="font-serif-ed text-4xl">{tab === 'orders' ? 'My Orders' : tab === 'wishlist' ? 'My Wishlist' : TABS.find(([key]) => key === tab)?.[1]}</h1>
      {tab === 'orders' && (sub[1] ? <OrderDetail id={sub[1]} /> : <Orders page={orderPage} setPage={setOrderPage} />)}
      {tab === 'addresses' && <Addresses />}{tab === 'wishlist' && <Wishlist />}{tab === 'returns' && <Returns />}
      {tab === 'reviews' && <Reviews />}{tab === 'recent' && <Recent />}{tab === 'profile' && <Profile session={session} />}
      </section>
    </div>
  );
}
