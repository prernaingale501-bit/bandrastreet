import { Profile } from '../api/Profile';
import { FormEvent, useState } from 'react';
import { api, ApiError, updateMethod } from '../api/client';
import { dateText, list, money, Raw, statusLabel, toCategory, toProduct, toPage, unwrap, Category } from '../api/normalize';
import { Session } from '../api/useSession';
import VendorApplications from '../admin/VendorApplications';
import { Badge, btn, btnDanger, btnLine, Empty, ErrorNote, Field, input, Loading, openBlob, downloadBlob, Pager, Table, useAction, useAsync } from '../ui';
import PanelShell from './PanelShell';
import { Metrics, Panel, Welcome, RangePicker, rangeQuery, defaultRange, ReasonForm, StatusFilter } from './common';
import { FulfilmentActions } from './VendorPortal';

const TABS: [string, string][] = [['dashboard', 'Dashboard'], ['profile', 'Profile'], ['vendors', 'Vendors'], ['products', 'Products'], ['categories', 'Categories'], ['coupons', 'Coupons'], ['customers', 'Customers'], ['orders', 'Orders'], ['returns', 'Returns'], ['reviews', 'Reviews'], ['reports', 'Reports'], ['settings', 'Latest Arrivals']];
type S = { s: Session };

function Dashboard({ s }: S) {
  const [range, setRange] = useState(defaultRange);
  const ready = range.range !== 'custom' || (range.from && range.to);
  const r = useAsync(async (signal) => ready ? await s.request('/admin/dashboard', { query: rangeQuery(range), signal }) : null, [range]);
  return <>
    <Welcome name={s.user?.full_name}><RangePicker value={range} onChange={setRange} /></Welcome>
    {r.loading ? <Loading /> : <ErrorNote message={r.error} retry={r.reload} />}{!r.loading && <Metrics data={r.data} />}
  </>;
}

function Products({ s }: S) {
  const [selected, select] = useState<number>();
  const detail = useAsync(async signal => selected ? unwrap(await s.request('/admin/products/' + selected, { signal })) : null, [selected]);
  const [status, setStatus] = useState('pending'); const [page, setPage] = useState(1); const [rejecting, setRejecting] = useState<number | null>(null);
  const r = useAsync(async (signal) => toPage(await s.request('/admin/products', { query: { status, page }, signal })), [status, page]);
  const a = useAction();
  const approve = async (id: number) => { await a.run(() => s.request(`/admin/products/${id}/approve`, { method: 'PATCH' })); r.reload(); };
  const reject = async (id: number, reason: string) => { const x = await a.run(() => s.request(`/admin/products/${id}/reject`, { method: 'PATCH', body: { reason } })); if (x !== undefined) { setRejecting(null); r.reload(); } };
  return (
    <Panel title="Product moderation" actions={<StatusFilter value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={['pending', 'approved', 'rejected']} />}>
      {r.loading ? <Loading /> : r.error || !r.data ? <ErrorNote message={r.error} retry={r.reload} /> : <>
        <Table rows={r.data.items} empty="No products in this state." columns={[
          { label: 'Product', cell: (p) => <><button className="underline" onClick={() => select(p.id)}>{p.name}</button><br /><span className="text-xs text-brand-muted">{p.sku}</span></> }, { label: 'Vendor', cell: (p) => p.vendor?.business_name ?? p.vendor_name ?? '—' },
          { label: 'Price', cell: (p) => money(p.price) }, { label: 'Status', cell: (p) => <Badge>{String(p.status)}</Badge> },
          { label: '', cell: (p) => <span className="flex gap-3 whitespace-nowrap"><button className="underline" disabled={a.busy} onClick={() => void approve(p.id)}>Approve</button><button className="underline text-red-700" onClick={() => setRejecting(p.id)}>Reject</button></span> }]} />
        <Pager page={r.data} onPage={setPage} /></>}
      {selected && <div className="border p-4 rounded-xl space-y-2">
        <button onClick={() => select(undefined)} className="float-right underline">Close</button>
        {detail.loading ? <Loading/> : detail.error ? <ErrorNote message={detail.error} retry={detail.reload}/> :
          detail.data && <><strong>{detail.data.name}</strong><p>{detail.data.description}</p>
            <p>{detail.data.sku} · {money(detail.data.price)} · Stock {detail.data.stock}</p>
            <div className="flex gap-2 overflow-auto">{toProduct(detail.data).images.map(url => <img className="w-32 rounded-lg" key={url} src={url} alt=""/>)}</div></>}
      </div>}
      {rejecting && <ReasonForm label="Reason for rejection" busy={a.busy} error={a.error} onCancel={() => setRejecting(null)} onSubmit={(x) => void reject(rejecting, x)} cta="Reject product" />}
      {!rejecting && <ErrorNote message={a.error} />}
    </Panel>
  );
}

function Categories({ s }: S) {
  const r = useAsync(async (signal) => list(await s.request('/admin/categories', { signal })).map(toCategory), []);
  const [original, setOriginal] = useState<Raw>({});
  const [edit, setEdit] = useState<{ id?: number; name: string; is_active: boolean; parent_id?: number | null } | null>(null);
  const a = useAction(); const [fields, setFields] = useState<Record<string, string[]>>({});
  const flat = (c: Category[], depth = 0): { c: Category; depth: number }[] => c.flatMap((x) => [{ c: x, depth }, ...flat(x.children, depth + 1)]);
  const save = async (e: FormEvent) => { e.preventDefault(); if (!edit) return; setFields({});
    const body: Record<string, unknown> = { name: edit.name, is_active: edit.is_active }; if (edit.parent_id) body.parent_id = edit.parent_id;
    const x = await a.run(async () => { try { return await s.request(edit.id ? '/admin/categories/' + edit.id : '/admin/categories', { method: edit.id ? updateMethod(original, body) : 'POST', body }); } catch (er) { if (er instanceof ApiError) setFields(er.fields); throw er; } });
    if (x !== undefined) { setEdit(null); r.reload(); } };
  const remove = async (id: number) => { if (!window.confirm('Delete this category?')) return; await a.run(() => s.request('/admin/categories/' + id, { method: 'DELETE' })); r.reload(); };
  return (
    <Panel title="Categories" actions={!edit && <button className={btn} onClick={() => setEdit({ name: '', is_active: true })}>New category</button>}>
      {edit && <form onSubmit={save} className="flex flex-wrap items-end gap-3"><Field label="Name" error={fields.name?.[0]}><input className={input} required value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
        {!edit.id && <Field label="Parent (optional)"><select className={input} value={edit.parent_id ?? ''} onChange={(e) => setEdit({ ...edit, parent_id: e.target.value ? Number(e.target.value) : null })}><option value="">None</option>{flat(r.data ?? []).map(({ c, depth }) => <option key={c.id} value={c.id}>{'— '.repeat(depth)}{c.name}</option>)}</select></Field>}
        <label className="text-sm flex items-center gap-2 pb-2"><input type="checkbox" checked={edit.is_active} onChange={(e) => setEdit({ ...edit, is_active: e.target.checked })} />Active</label>
        <button className={btn} disabled={a.busy}>Save</button><button type="button" className={btnLine} onClick={() => setEdit(null)}>Cancel</button></form>}
      <ErrorNote message={a.error || r.error} retry={r.reload} />
      {r.loading ? <Loading /> : <ul className="text-sm divide-y divide-brand-border">{flat(r.data ?? []).map(({ c, depth }) => (
        <li key={c.id} className="py-2 flex items-center justify-between" style={{ paddingLeft: depth * 20 }}><span>{c.name} <span className="text-xs text-brand-muted">/{c.slug}</span></span>
          <span className="flex gap-3 text-[11px] uppercase"><button className="underline" disabled={a.busy} onClick={async () => {
            const data = await a.run(async () => unwrap(await s.request('/admin/categories/' + c.id)));
            if (data) setOriginal(data);
            if (data) setEdit({ id:c.id, name:data.name, is_active:Boolean(data.is_active) });
          }}>Edit</button><button className="underline text-red-700" onClick={() => void remove(c.id)}>Delete</button></span></li>))}</ul>}
      {!r.loading && !r.data?.length && <Empty>No categories yet.</Empty>}
    </Panel>
  );
}

function Coupons({ s }: S) {
  const [page, setPage] = useState(1);
  const r = useAsync(async (signal) => toPage(await s.request('/admin/coupons', { query: { page }, signal })), [page]);
  const blank = { code: '', type: 'percent', value: '', is_active: true };
  const [original, setOriginal] = useState<Raw>({});
  const [edit, setEdit] = useState<(typeof blank & { id?: number }) | null>(null);
  const a = useAction(); const [fields, setFields] = useState<Record<string, string[]>>({});
  const save = async (e: FormEvent) => { e.preventDefault(); if (!edit) return; setFields({});
    const body = { code: edit.code.trim().toUpperCase(), type: edit.type, value: Number(edit.value), is_active: edit.is_active };
    const x = await a.run(async () => { try { return await s.request(edit.id ? '/admin/coupons/' + edit.id : '/admin/coupons', { method: edit.id ? updateMethod(original, body) : 'POST', body }); } catch (er) { if (er instanceof ApiError) setFields(er.fields); throw er; } });
    if (x !== undefined) { setEdit(null); r.reload(); } };
  const remove = async (id: number) => { if (!window.confirm('Delete this coupon?')) return; await a.run(() => s.request('/admin/coupons/' + id, { method: 'DELETE' })); r.reload(); };
  return (
    <Panel title="Coupons" actions={!edit && <button className={btn} onClick={() => setEdit({ ...blank })}>New coupon</button>}>
      {edit && <form onSubmit={save} className="flex flex-wrap items-end gap-3">
        <Field label="Code" error={fields.code?.[0]}><input className={input} required value={edit.code} onChange={(e) => setEdit({ ...edit, code: e.target.value })} /></Field>
        <Field label="Type"><select className={input} value={edit.type} onChange={(e) => setEdit({ ...edit, type: e.target.value })}><option value="percent">Percent</option><option value="fixed">Fixed amount</option></select></Field>
        <Field label="Value" error={fields.value?.[0]}><input className={input} required type="number" min="0" step="0.01" value={edit.value} onChange={(e) => setEdit({ ...edit, value: e.target.value })} /></Field>
        <label className="text-sm flex items-center gap-2 pb-2"><input type="checkbox" checked={edit.is_active} onChange={(e) => setEdit({ ...edit, is_active: e.target.checked })} />Active</label>
        <button className={btn} disabled={a.busy}>Save</button><button type="button" className={btnLine} onClick={() => setEdit(null)}>Cancel</button></form>}
      <ErrorNote message={a.error} />
      {r.loading ? <Loading /> : r.error || !r.data ? <ErrorNote message={r.error} retry={r.reload} /> : <>
        <Table rows={r.data.items} empty="No coupons." columns={[{ label: 'Code', cell: (c) => c.code }, { label: 'Discount', cell: (c) => c.type === 'percent' ? `${c.value}%` : money(c.value) }, { label: 'Used', cell: (c) => c.used_count ?? c.usage_count ?? '—' },
          { label: 'Active', cell: (c) => c.is_active ? 'Yes' : 'No' }, { label: '', cell: (c) => <span className="flex gap-3"><button className="underline" disabled={a.busy} onClick={async () => {
            const data = await a.run(async () => unwrap(await s.request('/admin/coupons/' + c.id)));
            if (data) setOriginal(data);
            if (data) setEdit({ id:c.id, code:data.code, type:data.type, value:String(data.value), is_active:Boolean(data.is_active) });
          }}>Edit</button><button className="underline text-red-700" onClick={() => void remove(c.id)}>Delete</button></span> }]} />
        <Pager page={r.data} onPage={setPage} /></>}
    </Panel>
  );
}

function Customers({ s }: S) {
  const [search, setSearch] = useState(''); const [q, setQ] = useState(''); const [active, setActive] = useState(''); const [page, setPage] = useState(1); const [sel, setSel] = useState<number | null>(null);
  const r = useAsync(async (signal) => toPage(await s.request('/admin/customers', { query: { search: q, is_active: active, page }, signal })), [q, active, page]);
  const d = useAsync(async (signal) => sel ? await s.request('/admin/customers/' + sel, { signal }) : null, [sel]);
  const a = useAction();
  const toggle = async (c: Raw) => {
    const block = c.is_active !== false && c.is_active !== 0;
    if (block && !window.confirm(`Block ${c.full_name ?? c.email}? Their active sessions will be revoked.`)) return;
    await a.run(() => s.request(`/admin/customers/${c.id}/status`, { method: 'PATCH', body: { is_active: !block } })); r.reload(); d.reload();
  };
  const det = d.data ? unwrap(d.data) as Raw : null; const orders = d.data?.orders ?? det?.orders ?? [];
  return (
    <Panel title="Customers" actions={<form className="flex gap-2 items-end" onSubmit={(e) => { e.preventDefault(); setQ(search.trim()); setPage(1); }}>
      <input className={input} placeholder="Search name or email" aria-label="Search customers" value={search} onChange={(e) => setSearch(e.target.value)} /><button className={btnLine}>Search</button>
      <select aria-label="Account status" className={input + ' !w-auto'} value={active} onChange={(e) => { setActive(e.target.value); setPage(1); }}><option value="">All</option><option value="1">Active</option><option value="0">Blocked</option></select></form>}>
      <ErrorNote message={a.error} />
      {r.loading ? <Loading /> : r.error || !r.data ? <ErrorNote message={r.error} retry={r.reload} /> : <>
        <Table rows={r.data.items} empty="No customers match." onRow={(c) => setSel(c.id)} columns={[{ label: 'Name', cell: (c) => c.full_name }, { label: 'Email', cell: (c) => c.email }, { label: 'Joined', cell: (c) => dateText(c.created_at) },
          { label: 'Status', cell: (c) => <Badge>{c.is_active === false || c.is_active === 0 ? 'blocked' : 'active'}</Badge> },
          { label: '', cell: (c) => <button className="underline" onClick={(e) => { e.stopPropagation(); void toggle(c); }}>{c.is_active === false || c.is_active === 0 ? 'Reactivate' : 'Block'}</button> }]} />
        <Pager page={r.data} onPage={setPage} /></>}
      {sel && det && <div className="border border-brand-border p-4 text-sm space-y-2"><div className="flex justify-between"><b>{det.full_name} · {det.email}</b><button className="underline" onClick={() => setSel(null)}>Close</button></div>
        <p className="text-brand-muted">Reactivated customers must sign in again.</p>
        <Table rows={orders as Raw[]} empty="No orders." columns={[{ label: 'Order', cell: (o) => o.order_number ?? '#' + o.id }, { label: 'Status', cell: (o) => <Badge>{String(o.status)}</Badge> }, { label: 'Total', cell: (o) => money(o.total) }]} /></div>}
    </Panel>
  );
}

function Orders({ s }: S) {
  const [status, setStatus] = useState(''); const [pay, setPay] = useState(''); const [search, setSearch] = useState(''); const [q, setQ] = useState(''); const [page, setPage] = useState(1); const [sel, setSel] = useState<number | null>(null);
  const r = useAsync(async (signal) => toPage(await s.request('/admin/orders', { query: { status, payment_status: pay, search: q, page }, signal })), [status, pay, q, page]);
  const d = useAsync(async (signal) => sel ? unwrap(await s.request('/admin/orders/' + sel, { signal })) as Raw : null, [sel]);
  const a = useAction();
  const paid = async () => { if (!window.confirm('Record this order as paid (cash collected)?')) return; const x = await a.run(() => s.request(`/admin/orders/${sel}/payment`, { method: 'PATCH', body: { payment_status: 'paid' } })); if (x !== undefined) { d.reload(); r.reload(); } };
  const part = async (vid: number, body: Record<string, unknown>) => { const x = await a.run(() => s.request(`/admin/orders/${sel}/vendor-orders/${vid}/status`, { method: 'PATCH', body })); if (x !== undefined) { d.reload(); r.reload(); } };
  const invoice = async () => { const b = await a.run(() => s.request<Blob>(`/admin/orders/${sel}/invoice`, { blob: true })); if (b) openBlob(b); };
  const o = d.data;
  return (
    <Panel title="Orders" actions={<form className="flex flex-wrap gap-2 items-end" onSubmit={(e) => { e.preventDefault(); setQ(search.trim()); setPage(1); }}>
      <input className={input} aria-label="Search orders" placeholder="Order no. or customer" value={search} onChange={(e) => setSearch(e.target.value)} /><button className={btnLine}>Search</button>
      <StatusFilter value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']} />
      <label className="text-sm">Payment <select className={input + ' !w-auto'} value={pay} onChange={(e) => { setPay(e.target.value); setPage(1); }}><option value="">All</option><option value="pending">Pending</option><option value="paid">Paid</option></select></label></form>}>
      {r.loading ? <Loading /> : r.error || !r.data ? <ErrorNote message={r.error} retry={r.reload} /> : <>
        <Table rows={r.data.items} empty="No orders." onRow={(x) => setSel(x.id)} columns={[{ label: 'Order', cell: (x) => x.order_number ?? '#' + x.id }, { label: 'Customer', cell: (x) => x.customer?.full_name ?? x.user?.full_name ?? '—' }, { label: 'Placed', cell: (x) => dateText(x.created_at) },
          { label: 'Status', cell: (x) => <Badge>{String(x.status)}</Badge> }, { label: 'Payment', cell: (x) => <Badge>{String(x.payment_status)}</Badge> }, { label: 'Total', cell: (x) => money(x.total) }]} />
        <Pager page={r.data} onPage={setPage} /></>}
      {sel && <div className="border border-brand-border p-4 space-y-4">
        <div className="flex justify-between"><h3 className="font-serif-ed text-xl">Order {o?.order_number ?? '#' + sel}</h3><button className="underline text-sm" onClick={() => setSel(null)}>Close</button></div>
        {d.loading ? <Loading /> : <ErrorNote message={d.error} />}
        {o && <>
          <div className="flex flex-wrap gap-3 items-center text-sm"><Badge>{String(o.status)}</Badge><Badge>{`Payment ${o.payment_status}`}</Badge><b>{money(o.total)}</b>
            {o.payment_status !== 'paid' && o.status !== 'cancelled' && <button className={btnLine} disabled={a.busy} onClick={() => void paid()}>Mark paid (COD collected)</button>}
            {o.status !== 'cancelled' && <button className={btnLine} disabled={a.busy} onClick={() => void invoice()}>Invoice</button>}</div>
          <ErrorNote message={a.error} />
          {(o.vendor_orders ?? []).map((v: Raw) => <div key={v.id} className="border border-brand-border p-3 space-y-2"><p className="text-sm"><b>{v.vendor?.business_name ?? 'Seller'}</b> <Badge>{String(v.status)}</Badge> {v.tracking_number && <span className="text-brand-muted">{v.carrier} · {v.tracking_number}</span>}</p>
            <ul className="text-sm">{(v.items ?? []).map((it: Raw) => <li key={it.id}>{it.name ?? it.product?.name} × {it.quantity}</li>)}</ul>
            <FulfilmentActions allowed={v.allowed_next_statuses ?? []} busy={a.busy} error="" onStatus={(b) => void part(v.id, b)} /></div>)}</>}
      </div>}
    </Panel>
  );
}

function Returns({ s }: S) {
  const [status, setStatus] = useState(''); const [page, setPage] = useState(1); const [refund, setRefund] = useState<Raw | null>(null);
  const [ref, setRef] = useState(''); const [restock, setRestock] = useState(false);
  const r = useAsync(async (signal) => toPage(await s.request('/admin/returns', { query: { status, page }, signal })), [status, page]);
  const a = useAction();
  const set = async (id: number, body: Record<string, unknown>) => { const x = await a.run(() => s.request('/admin/returns/' + id, { method: 'PATCH', body })); if (x !== undefined) { setRefund(null); setRef(''); r.reload(); } };
  return (
    <Panel title="Returns & refunds" actions={<StatusFilter value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={['requested', 'approved', 'rejected', 'refunded']} />}>
      <p className="text-xs text-brand-muted">Recording “refunded” only logs the payment after you have repaid the customer outside this system. Rejection is final.</p>
      <ErrorNote message={a.error} />
      {r.loading ? <Loading /> : r.error || !r.data ? <ErrorNote message={r.error} retry={r.reload} /> : <>
        <Table rows={r.data.items} empty="No return requests." columns={[{ label: 'Item', cell: (x) => x.order_item?.name ?? '#' + x.order_item_id }, { label: 'Reason', cell: (x) => x.reason }, { label: 'Amount', cell: (x) => x.refund_amount !== undefined ? money(x.refund_amount) : '—' },
          { label: 'Status', cell: (x) => <Badge>{String(x.status)}</Badge> }, { label: '', cell: (x) => <span className="flex gap-3 whitespace-nowrap">
            {x.status === 'requested' && <><button className="underline" disabled={a.busy} onClick={() => void set(x.id, { status: 'approved' })}>Approve</button><button className="underline text-red-700" disabled={a.busy} onClick={() => window.confirm('Reject this return? This is final.') && void set(x.id, { status: 'rejected' })}>Reject</button></>}
            {x.status === 'approved' && <button className="underline" onClick={() => setRefund(x)}>Record refund</button>}</span> }]} />
        <Pager page={r.data} onPage={setPage} /></>}
      {refund && <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); void set(refund.id, { status: 'refunded', reference: ref.trim(), restock }); }}>
        <Field label="Unique refund reference"><input className={input} required value={ref} onChange={(e) => setRef(e.target.value)} /></Field>
        <label className="text-sm flex gap-2 items-center pb-2"><input type="checkbox" checked={restock} onChange={(e) => setRestock(e.target.checked)} />Restock item</label>
        <button className={btn} disabled={a.busy}>Record refund</button><button type="button" className={btnLine} onClick={() => setRefund(null)}>Cancel</button></form>}
    </Panel>
  );
}

function Reviews({ s }: S) {
  const [page, setPage] = useState(1);
  const r = useAsync(async (signal) => toPage(await s.request('/admin/reviews', { query: { page }, signal })), [page]);
  const a = useAction();
  const setStatus = async (id: number, status: string) => { await a.run(() => s.request(`/admin/reviews/${id}/status`, { method: 'PATCH', body: { status } })); r.reload(); };
  const remove = async (id: number) => { if (!window.confirm('Permanently delete this review?')) return; await a.run(() => s.request('/admin/reviews/' + id, { method: 'DELETE' })); r.reload(); };
  return (
    <Panel title="Review moderation"><ErrorNote message={a.error} />
      {r.loading ? <Loading /> : r.error || !r.data ? <ErrorNote message={r.error} retry={r.reload} /> : <>
        <Table rows={r.data.items} empty="No reviews." columns={[{ label: 'Product', cell: (x) => x.product?.name ?? '—' }, { label: 'Rating', cell: (x) => `${x.rating}★` }, { label: 'Comment', cell: (x) => x.comment }, { label: 'Status', cell: (x) => <Badge>{String(x.status)}</Badge> },
          { label: '', cell: (x) => <span className="flex gap-3 whitespace-nowrap"><button className="underline" disabled={a.busy} onClick={() => void setStatus(x.id, x.status === 'hidden' ? 'published' : 'hidden')}>{x.status === 'hidden' ? 'Publish' : 'Hide'}</button><button className="underline text-red-700" onClick={() => void remove(x.id)}>Delete</button></span> }]} />
        <Pager page={r.data} onPage={setPage} /></>}
    </Panel>
  );
}

const REPORTS = ['sales', 'products', 'vendors', 'customers', 'coupons', 'inventory'];
function Reports({ s }: S) {
  const [type, setType] = useState('sales'); const [range, setRange] = useState({ ...defaultRange, range: '30d' }); const [groupBy, setGroupBy] = useState('');
  const ready = type === 'inventory' || range.range !== 'custom' || (range.from && range.to);
  const query = type === 'inventory' ? {} : { ...rangeQuery(range), ...(type === 'sales' && groupBy ? { group_by: groupBy } : {}) };
  const r = useAsync(async (signal) => ready ? await s.request('/admin/reports/' + type, { query, signal }) : null, [type, JSON.stringify(query), ready]);
  const a = useAction();
  const csv = async () => { const b = await a.run(() => s.request<Blob>('/admin/reports/' + type, { query: { ...query, format: 'csv' }, blob: true })); if (b) downloadBlob(b, `${type}-report.csv`); };
  const rows: Raw[] = Array.isArray(r.data?.data) ? r.data.data : [];
  const cols = rows.length ? Object.keys(rows[0]).filter((k) => typeof rows[0][k] !== 'object') : [];
  return (
    <Panel title="Reports & exports" actions={<button className={btnLine} disabled={a.busy || !ready} onClick={() => void csv()}>Export CSV</button>}>
      <div className="flex flex-wrap items-end gap-4"><label className="text-sm">Report<select className={input + ' !w-auto block'} value={type} onChange={(e) => setType(e.target.value)}>{REPORTS.map((x) => <option key={x} value={x}>{statusLabel(x)}</option>)}</select></label>
        {type !== 'inventory' && <RangePicker value={range} onChange={setRange} />}
        {type === 'sales' && <label className="text-sm">Group by<select className={input + ' !w-auto block'} value={groupBy} onChange={(e) => setGroupBy(e.target.value)}><option value="">Default</option><option value="day">Day</option><option value="week">Week</option><option value="month">Month</option></select></label>}</div>
      {type === 'inventory' && <p className="text-xs text-brand-muted">Inventory reflects current stock, not a date range.</p>}
      <ErrorNote message={a.error || r.error} retry={r.reload} />
      {r.loading ? <Loading /> : r.data && <>
        {r.data.summary && <Metrics data={r.data.summary} />}
        <Table rows={rows} empty="No rows for this report." columns={cols.map((k) => ({ label: statusLabel(k), cell: (row: Raw) => String(row[k] ?? '') }))} /></>}
    </Panel>
  );
}

function ArrivalSettings({ s }: S) {
  const path = '/admin/settings/latest-arrivals';
  const r = useAsync(async signal => {
    const config = unwrap(await s.request(path, { signal }));
    if (!config?.duration_days) throw new Error('The API did not return a duration.');
    return Number(config.duration_days);
  }, [s.request]);
  const health = useAsync(signal => api('/health', { signal }), []);
  const action = useAction();
  const [saved, setSaved] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaved(false);
    const days = Number(new FormData(event.currentTarget).get('days'));
    const ok = await action.run(async () => {
      await s.request(path, { method: 'PUT', body: { duration_days: days } });
      return true;
    });
    if (ok) { setSaved(true); r.reload(); }
  };
  return <Panel title="Latest Arrivals">
    <p>Choose how long new products appear in Latest Arrivals.</p>
    {r.loading ? <Loading/> : r.error ? <ErrorNote message={r.error} retry={r.reload}/> :
      <form onSubmit={submit} className="max-w-sm space-y-4">
        <Field label="Duration in days"><input name="days" type="number" className={input} min={1} max={365} required defaultValue={r.data ?? ''} onChange={() => setSaved(false)} /></Field>
        <button disabled={action.busy} className={btn}>Save duration</button>
        {saved && <p role="status">Duration saved.</p>}
        <ErrorNote message={action.error}/>
      </form>}
    {health.data && <p className="text-sm">API {health.data.status} · Database {health.data.database}</p>}
    <ErrorNote message={health.error} retry={health.reload}/>
  </Panel>;
}

export default function AdminPortal({ session }: { session: Session }) {
  const [tab, setTab] = useState('dashboard');
  return (
    <PanelShell session={session} tabs={TABS} active={tab} onChange={setTab} role="Admin">
      <div className="space-y-5">
        {tab === 'profile' && <Profile session={session}/>}
        {tab === 'dashboard' && <Dashboard s={session} />}
        {tab === 'settings' && <ArrivalSettings s={session}/>}
        {tab === 'vendors' && <VendorApplications request={session.request} initialStatus="pending" />}
        {tab === 'products' && <Products s={session} />}{tab === 'categories' && <Categories s={session} />}{tab === 'coupons' && <Coupons s={session} />}
        {tab === 'customers' && <Customers s={session} />}{tab === 'orders' && <Orders s={session} />}{tab === 'returns' && <Returns s={session} />}
        {tab === 'reviews' && <Reviews s={session} />}{tab === 'reports' && <Reports s={session} />}
      </div>
    </PanelShell>
  );
}
