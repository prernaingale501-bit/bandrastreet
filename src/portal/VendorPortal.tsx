import { Profile } from '../api/Profile';
import { FormEvent, useRef, useState } from 'react';
import { ApiError, updateMethod } from '../api/client';
import { dateText, flattenCategories, toProduct, list, money, Raw, toCategory, toPage, unwrap } from '../api/normalize';
import { Session } from '../api/useSession';
import { Badge, btn, btnDanger, btnLine, Empty, ErrorNote, Field, input, Loading, Pager, Table, useAction, useAsync } from '../ui';
import PanelShell from './PanelShell';
import { Metrics, Panel, Welcome, RangePicker, rangeQuery, defaultRange, ReasonForm, StatusFilter } from './common';

const TABS: [string, string][] = [['dashboard', 'Dashboard'], ['profile', 'Profile'], ['products', 'Products'], ['orders', 'Orders'], ['reviews', 'Reviews']];

function Dashboard({ s }: { s: Session }) {
  const [range, setRange] = useState(defaultRange);
  const ready = range.range !== 'custom' || (range.from && range.to);
  const r = useAsync(async (signal) => ready ? await s.request('/vendor/dashboard', { query: rangeQuery(range), signal }) : null, [range]);
  return (
    <>
      <Welcome name={s.user?.full_name}><RangePicker value={range} onChange={setRange} /></Welcome>
      <p className="text-xs text-brand-muted mb-3">Delivered subtotals and customer refunds are shown separately. These figures are not payouts.</p>
      {r.loading ? <Loading /> : <ErrorNote message={r.error} retry={r.reload} />}
      {!r.loading && <Metrics data={r.data} />}
    </>
  );
}

const blank = { category_id: '', name: '', sku: '', description: '', price: '', compare_at_price: '', stock: '', variant_group: '', variant_size: '', variant_color: '', is_active: true };

function ProductForm({ s, initial, id, onDone, onCancel }: { s: Session; initial?: Raw; id?: number; onDone: () => void; onCancel: () => void }) {
  const cats = useAsync(async (signal) => flattenCategories(list(await s.request('/categories', { signal })).map(toCategory)), [s.request]);
  const [f, setF] = useState<Record<string, any>>(() => {
    if (!initial) return { ...blank };
    const out: Record<string, any> = { ...blank };
    for (const k of Object.keys(blank)) if (initial[k] !== undefined && initial[k] !== null) out[k] = initial[k];
    out.category_id = initial.category_id ?? initial.category?.id ?? '';
    return out;
  });
  const a = useAction(); const [fields, setFields] = useState<Record<string, string[]>>({});
  const set = (k: string) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setFields({});
    const body: Record<string, unknown> = { ...f, category_id: Number(f.category_id), price: Number(f.price), stock: Number(f.stock) };
    body.compare_at_price = f.compare_at_price === '' ? null : Number(f.compare_at_price);
    for (const k of ['variant_group', 'variant_size', 'variant_color', 'description']) if (f[k] === '') body[k] = null;
    const r = await a.run(async () => { try { return await s.request(id ? '/vendor/products/' + id : '/vendor/products', { method: id ? updateMethod(initial ?? {}, body) : 'POST', body }); } catch (err) { if (err instanceof ApiError) setFields(err.fields); throw err; } });
    if (r !== undefined) onDone();
  };
  const e1 = (k: string) => fields[k]?.[0];
  return (
    <form onSubmit={submit} className="grid sm:grid-cols-2 gap-3">
      <Field label="Category" error={e1('category_id')}><select className={input} required value={f.category_id} onChange={set('category_id')}><option value="">Select…</option>{cats.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
      <Field label="Name" error={e1('name')}><input className={input} required maxLength={255} value={f.name} onChange={set('name')} /></Field>
      <Field label="SKU (unique per option)" error={e1('sku')}><input className={input} required maxLength={100} value={f.sku} onChange={set('sku')} /></Field>
      <Field label="Price (₹)" error={e1('price')}><input className={input} required type="number" min="0" step="0.01" value={f.price} onChange={set('price')} /></Field>
      <Field label="Compare-at price (optional)" error={e1('compare_at_price')}><input className={input} type="number" min="0" step="0.01" value={f.compare_at_price ?? ''} onChange={set('compare_at_price')} /></Field>
      <Field label="Stock" error={e1('stock')}><input className={input} required type="number" min="0" step="1" value={f.stock} onChange={set('stock')} /></Field>
      <Field label="Variant group (same for every option)" error={e1('variant_group')}><input className={input} maxLength={100} value={f.variant_group ?? ''} onChange={set('variant_group')} /></Field>
      <div className="grid grid-cols-2 gap-3"><Field label="Size" error={e1('variant_size')}><input className={input} value={f.variant_size ?? ''} onChange={set('variant_size')} /></Field>
        <Field label="Colour" error={e1('variant_color')}><input className={input} value={f.variant_color ?? ''} onChange={set('variant_color')} /></Field></div>
      <div className="sm:col-span-2"><Field label="Description" error={e1('description')}><textarea className={input} rows={4} value={f.description ?? ''} onChange={set('description')} /></Field></div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(f.is_active)} onChange={(e) => setF({ ...f, is_active: e.target.checked })} /> Active</label>
      <div className="sm:col-span-2 flex items-center gap-3"><button className={btn} disabled={a.busy}>{a.busy ? 'Saving…' : id ? 'Save changes' : 'Create product'}</button><button type="button" className={btnLine} onClick={onCancel}>Cancel</button><ErrorNote message={a.error} />
        <p className="text-xs text-brand-muted">New listings need admin approval before they appear in the store.</p></div>
    </form>
  );
}

function Images({ s, productId, onChanged }: { s: Session; productId: number; onChanged: () => void }) {
  const detail = useAsync(async (signal) => unwrap(await s.request('/vendor/products/' + productId, { signal })) as Raw, [productId]);
  const a = useAction(); const file = useRef<HTMLInputElement>(null);
  const upload = async (e: FormEvent) => {
    e.preventDefault(); const files = file.current?.files; if (!files?.length) return;
    const fd = new FormData(); Array.from(files).forEach((f) => fd.append('images[]', f));
    const r = await a.run(() => s.request('/vendor/products/' + productId + '/images', { method: 'POST', body: fd }));
    if (r !== undefined) { if (file.current) file.current.value = ''; detail.reload(); onChanged(); }
  };
  const act = async (fn: () => Promise<unknown>) => { await a.run(fn); detail.reload(); onChanged(); };
  const images: Raw[] = detail.data?.images ?? [];
  return (
    <div className="space-y-3">
      <p className="text-xs text-brand-muted">Up to 5 JPEG, PNG or WebP files per upload, 2 MB each, 12 megapixels and 10,000 px per side max; 8 images per product.</p>
      {detail.loading ? <Loading /> : <ErrorNote message={detail.error} />}
      <div className="flex flex-wrap gap-3">
        {images.map((im) => (
          <figure key={im.id} className="w-28 space-y-1 text-xs">
            <img src={toProduct({image:im.url}).image ?? undefined} alt="" className="w-28 aspect-[3/4] object-cover border border-brand-border" />
            {im.is_primary ? <Badge>Primary</Badge> : <button className="underline" onClick={() => void act(() => s.request(`/vendor/products/${productId}/images/${im.id}/primary`, { method: 'PATCH' }))}>Make primary</button>}
            <button className="underline text-red-700 block" onClick={() => window.confirm('Delete this image?') && void act(() => s.request(`/vendor/products/${productId}/images/${im.id}`, { method: 'DELETE' }))}>Delete</button>
          </figure>))}
      </div>
      <form onSubmit={upload} className="flex flex-wrap items-center gap-3"><input ref={file} type="file" multiple accept="image/jpeg,image/png,image/webp" aria-label="Choose images" /><button className={btnLine} disabled={a.busy}>{a.busy ? 'Uploading…' : 'Upload'}</button></form>
      <ErrorNote message={a.error} />
    </div>
  );
}

function Products({ s }: { s: Session }) {
  const [status, setStatus] = useState(''); const [page, setPage] = useState(1);
  const [mode, setMode] = useState<{ kind: 'new' } | { kind: 'edit'; row: Raw } | null>(null);
  const r = useAsync(async (signal) => toPage(await s.request('/vendor/products', { query: { status, page }, signal })), [status, page]);
  const del = useAction();
  const remove = async (row: Raw) => { if (!window.confirm(`Delete “${row.name}”?`)) return; await del.run(() => s.request('/vendor/products/' + row.id, { method: 'DELETE' })); r.reload(); };
  return (
    <Panel title="Products & variants" actions={<><StatusFilter value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={['pending', 'approved', 'rejected']} />{!mode && <button className={btn} onClick={() => setMode({ kind: 'new' })}>New product</button>}</>}>
      <p className="text-xs text-brand-muted">Each size/colour option is its own product: share one variant group, give every option a unique SKU and a distinct size or colour.</p>
      {mode && <div className="border border-brand-border p-4 space-y-5"><ProductForm key={mode.kind === 'edit' ? mode.row.id : 'new'} s={s} id={mode.kind === 'edit' ? mode.row.id : undefined} initial={mode.kind === 'edit' ? mode.row : undefined} onCancel={() => setMode(null)} onDone={() => { setMode(null); r.reload(); }} />
        {mode.kind === 'edit' && <Images s={s} productId={mode.row.id} onChanged={r.reload} />}</div>}
      <ErrorNote message={del.error} />
      {r.loading ? <Loading /> : r.error || !r.data ? <ErrorNote message={r.error} retry={r.reload} /> : <>
        <Table rows={r.data.items} empty="No products yet." columns={[
          { label: 'Name', cell: (p) => p.name }, { label: 'SKU', cell: (p) => p.sku }, { label: 'Option', cell: (p) => [p.variant_size, p.variant_color].filter(Boolean).join(' / ') || '—' },
          { label: 'Price', cell: (p) => money(p.price) }, { label: 'Stock', cell: (p) => p.stock }, { label: 'Status', cell: (p) => <Badge>{String(p.status ?? (p.is_active ? 'active' : 'inactive'))}</Badge> },
          { label: '', cell: (p) => <span className="flex gap-3 whitespace-nowrap"><button className="underline" disabled={del.busy} onClick={async () => {
            const row = await del.run(async () => unwrap(await s.request('/vendor/products/' + p.id)));
            if (row) setMode({kind:'edit',row});
          }}>Edit</button><button className="underline text-red-700" onClick={() => void remove(p)}>Delete</button></span> }]} />
        <Pager page={r.data} onPage={setPage} /></>}
    </Panel>
  );
}

const NEXT_LABEL: Record<string, string> = { confirmed: 'Confirm', shipped: 'Mark shipped', delivered: 'Mark delivered', cancelled: 'Cancel part' };

export function FulfilmentActions({ allowed, busy, error, onStatus }: { allowed: string[]; busy: boolean; error: string; onStatus: (body: Record<string, unknown>) => void }) {
  const [open, setOpen] = useState<'' | 'shipped' | 'cancelled'>(''); const [ship, setShip] = useState({ carrier: '', tracking_number: '' });
  if (!allowed.length) return <p className="text-sm text-brand-muted">No further actions available.</p>;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">{allowed.map((st) => (
        <button key={st} className={st === 'cancelled' ? btnDanger : btnLine} disabled={busy}
          onClick={() => st === 'shipped' || st === 'cancelled' ? setOpen(st) : onStatus({ status: st })}>{NEXT_LABEL[st] ?? st}</button>))}</div>
      {open === 'shipped' && <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); onStatus({ status: 'shipped', ...ship }); setOpen(''); }}>
        <Field label="Carrier"><input className={input} required value={ship.carrier} onChange={(e) => setShip({ ...ship, carrier: e.target.value })} /></Field>
        <Field label="Tracking number"><input className={input} required value={ship.tracking_number} onChange={(e) => setShip({ ...ship, tracking_number: e.target.value })} /></Field>
        <button className={btn} disabled={busy}>Save shipment</button></form>}
      {open === 'cancelled' && <ReasonForm label="Reason for cancelling (required)" busy={busy} cta="Cancel this part" onCancel={() => setOpen('')} onSubmit={(reason) => { onStatus({ status: 'cancelled', reason }); setOpen(''); }} />}
      <ErrorNote message={error} />
    </div>
  );
}

function Orders({ s }: { s: Session }) {
  const [status, setStatus] = useState(''); const [page, setPage] = useState(1); const [sel, setSel] = useState<number | null>(null);
  const counts = useAsync(async (signal) => unwrap(await s.request('/vendor/orders/counts', { signal })) as Raw, [s.request]);
  const r = useAsync(async (signal) => toPage(await s.request('/vendor/orders', { query: { status, page }, signal })), [status, page]);
  const detail = useAsync(async (signal) => sel ? unwrap(await s.request('/vendor/orders/' + sel, { signal })) as Raw : null, [sel]);
  const a = useAction();
  const change = async (body: Record<string, unknown>) => { const x = await a.run(() => s.request(`/vendor/orders/${sel}/status`, { method: 'PATCH', body })); if (x !== undefined) { detail.reload(); r.reload(); counts.reload(); } };
  const d = detail.data;
  return (
    <Panel title="Orders" actions={<StatusFilter value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']} />}>
      {counts.data && <div className="flex flex-wrap gap-2">{Object.entries(counts.data).filter(([, v]) => typeof v === 'number').map(([k, v]) => <span key={k} className="text-xs border border-brand-border px-2 py-1">{k.replace(/_/g, ' ')}: {String(v)}</span>)}</div>}
      {r.loading ? <Loading /> : r.error || !r.data ? <ErrorNote message={r.error} retry={r.reload} /> : <>
        <Table rows={r.data.items} empty="No orders." onRow={(o) => setSel(o.id)} columns={[
          { label: 'Order', cell: (o) => o.order_number ?? o.order?.order_number ?? '#' + o.id }, { label: 'Placed', cell: (o) => dateText(o.created_at) },
          { label: 'Status', cell: (o) => <Badge>{String(o.status)}</Badge> }, { label: 'Subtotal', cell: (o) => money(o.subtotal ?? o.total) }]} />
        <Pager page={r.data} onPage={setPage} /></>}
      {sel && <div className="border border-brand-border p-4 space-y-3">
        <div className="flex justify-between"><h3 className="font-serif-ed text-xl">Order part #{sel}</h3><button className="underline text-sm" onClick={() => setSel(null)}>Close</button></div>
        {detail.loading ? <Loading /> : <ErrorNote message={detail.error} />}
        {d && <>
          <p className="text-sm"><Badge>{String(d.status)}</Badge> {d.tracking_number && <span className="ml-2 text-brand-muted">{d.carrier} · {d.tracking_number}</span>}</p>
          {d.address || d.shipping_address ? <p className="text-sm text-brand-muted">Ship to: {Object.values((d.address ?? d.shipping_address) as Raw).filter((v) => typeof v === 'string').join(', ')}</p> : null}
          <ul className="text-sm divide-y divide-brand-border">{(d.items ?? []).map((it: Raw) => <li key={it.id} className="py-1.5 flex justify-between"><span>{it.name ?? it.product?.name} × {it.quantity}</span><span>{money(it.line_total ?? it.total ?? it.price)}</span></li>)}</ul>
          <FulfilmentActions allowed={d.allowed_next_statuses ?? []} busy={a.busy} error={a.error} onStatus={(b) => void change(b)} /></>}
      </div>}
    </Panel>
  );
}

function Reviews({ s }: { s: Session }) {
  const [page, setPage] = useState(1); const [editing, setEditing] = useState<number | null>(null); const [text, setText] = useState('');
  const r = useAsync(async (signal) => toPage(await s.request('/vendor/reviews', { query: { page }, signal })), [page]);
  const a = useAction();
  const save = async (id: number) => { const x = await a.run(() => s.request(`/vendor/reviews/${id}/reply`, { method: 'PUT', body: { reply: text.trim() } })); if (x !== undefined) { setEditing(null); r.reload(); } };
  const remove = async (id: number) => { await a.run(() => s.request(`/vendor/reviews/${id}/reply`, { method: 'DELETE' })); r.reload(); };
  if (r.loading) return <Loading />;
  if (r.error || !r.data) return <ErrorNote message={r.error} retry={r.reload} />;
  return (
    <Panel title="Customer reviews">
      {r.data.items.length === 0 && <Empty>No reviews yet.</Empty>}
      <ul className="space-y-4">{r.data.items.map((rv) => {
        const reply = rv.vendor_reply?.reply ?? rv.reply ?? rv.vendor_reply;
        return <li key={rv.id} className="border-b border-brand-border pb-3 text-sm space-y-1"><p><b>{rv.product?.name ?? 'Product'}</b> · {rv.rating}★ · {dateText(rv.created_at)}</p><p>{rv.comment}</p>
          {reply && editing !== rv.id && <p className="pl-3 border-l-2 border-brand-accent text-brand-muted">Your reply: {String(reply)}</p>}
          {editing === rv.id ? <div className="space-y-2"><textarea className={input} rows={3} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} /><div className="flex gap-2"><button className={btn} disabled={a.busy || !text.trim()} onClick={() => void save(rv.id)}>Save reply</button><button className={btnLine} onClick={() => setEditing(null)}>Cancel</button></div></div>
            : <div className="flex gap-3 text-[11px] uppercase"><button className="underline" onClick={() => { setEditing(rv.id); setText(reply ? String(reply) : ''); }}>{reply ? 'Edit reply' : 'Reply'}</button>{reply && <button className="underline text-red-700" onClick={() => void remove(rv.id)}>Remove reply</button>}</div>}</li>; })}</ul>
      <ErrorNote message={a.error} /><Pager page={r.data} onPage={setPage} />
    </Panel>
  );
}

export default function VendorPortal({ session }: { session: Session }) {
  const [tab, setTab] = useState('dashboard');
  return (
    <PanelShell session={session} tabs={TABS} active={tab} onChange={setTab} role="Vendor" subtitle={session.user?.vendor_profile?.business_name}>
      <div className="space-y-5">
        {tab === 'profile' && <Profile session={session}/>}
        {tab === 'dashboard' && <Dashboard s={session} />}{tab === 'products' && <Products s={session} />}
        {tab === 'orders' && <Orders s={session} />}{tab === 'reviews' && <Reviews s={session} />}
      </div>
    </PanelShell>
  );
}
