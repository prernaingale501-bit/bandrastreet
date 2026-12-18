import { ReactNode, useState } from 'react';
import { Area, AreaChart } from 'recharts';
import { CircleDollarSign, Package, ShoppingCart, Store, Users, BarChart3 } from 'lucide-react';
import { CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Raw, money, num, statusLabel, unwrap } from '../api/normalize';
import { btnLine, card, eyebrow, input } from '../ui';

export interface Range { range: string; from: string; to: string }
export const defaultRange: Range = { range: '7d', from: '', to: '' };
export const rangeQuery = (r: Range) => r.range === 'custom' ? { range: 'custom', from: r.from, to: r.to } : { range: r.range };

export function RangePicker({ value, onChange, options = ['7d', '30d', '90d', 'custom'] }: { value: Range; onChange: (r: Range) => void; options?: string[] }) {
  return (
    <div className="flex flex-wrap items-end gap-3 text-sm">
      <label>Range<select className={input + ' !w-auto block'} value={value.range} onChange={(e) => onChange({ ...value, range: e.target.value })}>
        {options.map((o) => <option key={o} value={o}>{o === 'custom' ? 'Custom' : `Last ${o.replace('d', ' days')}`}</option>)}</select></label>
      {value.range === 'custom' && <>
        <label>From<input type="date" className={input + ' block'} value={value.from} onChange={(e) => onChange({ ...value, from: e.target.value })} /></label>
        <label>To<input type="date" className={input + ' block'} value={value.to} onChange={(e) => onChange({ ...value, to: e.target.value })} /></label>
        <span className="text-xs text-brand-muted">Up to 366 days.</span></>}
    </div>
  );
}

const MONEY_KEY = /subtotal|revenue|sales|refund|amount|total|value|payout|income/i;
const COUNT_KEY = /count|orders|products|customers|vendors|stock|pending|returns|reviews/i;

/** Renders scalar metrics as cards and any array of {date, number} rows as a bar chart. */
const metricIcon = (k: string) => {
  const key = k.toLowerCase();
  if (/sales|revenue|subtotal|refund|amount|income|payout|value/.test(key)) return [<CircleDollarSign size={22} />, ''] as const;
  if (/order|return/.test(key)) return [<ShoppingCart size={22} />, 'gold'] as const;
  if (/customer|user/.test(key)) return [<Users size={22} />, 'blue'] as const;
  if (/vendor/.test(key)) return [<Store size={22} />, 'rose'] as const;
  if (/product|stock/.test(key)) return [<Package size={22} />, 'gold'] as const;
  return [<BarChart3 size={22} />, ''] as const;
};

export function Welcome({ name, children }: { name?: string; children?: ReactNode }) {
  return (
    <div className="pd-welcome">
      <div><h1>Welcome back, {name?.split(' ')[0] || 'there'}! 👋</h1><p>Here's what's happening with your store today.</p></div>
      {children}
    </div>
  );
}

export function Metrics({ data }: { data: Raw | null }) {
  if (!data) return null;
  const d = unwrap(data) as Raw;
  const scalars: [string, unknown][] = [];
  const series: [string, Raw[]][] = [];
  const walk = (obj: Raw, prefix = '') => {
    for (const [k, v] of Object.entries(obj)) {
      if (v === null || v === undefined) continue;
      if (Array.isArray(v) && v.length && typeof v[0] === 'object' && ('date' in v[0] || 'label' in v[0])) series.push([prefix + k, v as Raw[]]);
      else if (typeof v === 'number' || (typeof v === 'string' && v !== '' && !Number.isNaN(Number(v)) && !/id$/i.test(k))) scalars.push([prefix + k, v]);
      else if (v && typeof v === 'object' && !Array.isArray(v) && prefix === '') walk(v as Raw, k + '.');
    }
  };
  walk(d);
  return (
    <div className="space-y-6">
      <div className="pd-stats">
        {scalars.map(([k, v]) => { const [icon, tone] = metricIcon(k); return (
          <div key={k} className="pd-stat"><div><p>{statusLabel(k.split('.').pop())}</p>
            <strong>{MONEY_KEY.test(k) && !COUNT_KEY.test(k.replace(MONEY_KEY, '')) && !/count|low_stock/i.test(k) ? money(v) : num(v).toLocaleString('en-IN')}</strong></div>
            <span className={`pd-icon ${tone}`}>{icon}</span></div>); })}
      </div>
      {series.map(([k, rows]) => {
        const valueKey = Object.keys(rows[0]).find((x) => x !== 'date' && x !== 'label' && Number.isFinite(num(rows[0][x], NaN))) ?? 'value';
        const data = rows.map((r) => ({ name: String(r.date ?? r.label), value: num(r[valueKey]) }));
        return (
          <div key={k} className="pd-chart"><h3>{statusLabel(k)}</h3>
            <div className="h-64"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data}>
              <defs><linearGradient id={'g-' + k} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1f8a5b" stopOpacity={0.35} /><stop offset="100%" stopColor="#1f8a5b" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#eadfce" vertical={false} /><XAxis dataKey="name" fontSize={11} tickLine={false} axisLine={false} /><YAxis fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: '#12372d', border: 0, borderRadius: 8, color: '#fff' }} itemStyle={{ color: '#fff' }} labelStyle={{ color: '#d9b76a' }} />
              <Area type="monotone" dataKey="value" stroke="#1f8a5b" strokeWidth={2.5} fill={'url(#g-' + k + ')'} />
            </AreaChart></ResponsiveContainer></div></div>);
      })}
      {scalars.length === 0 && series.length === 0 && <p className="text-sm text-brand-muted">No metrics returned for this range.</p>}
    </div>
  );
}

export function Tabs({ tabs, active, onChange }: { tabs: [string, string][]; active: string; onChange: (k: string) => void }) {
  return (
    <nav className="flex flex-wrap gap-2 border-b border-brand-border pb-3">
      {tabs.map(([k, l]) => <button key={k} onClick={() => onChange(k)} aria-current={active === k ? 'page' : undefined}
        className={`px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] ${active === k ? 'bg-brand-primary text-brand-white' : 'border border-brand-border'}`}>{l}</button>)}
    </nav>
  );
}

export function Panel({ title, children, actions }: { title: string; children: ReactNode; actions?: ReactNode }) {
  return <section className={card + ' space-y-4'}><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-serif-ed text-2xl">{title}</h2>{actions}</div>{children}</section>;
}

export function StatusFilter({ value, options, onChange }: { value: string; options: string[]; onChange: (v: string) => void }) {
  return <label className="text-sm">Status <select className={input + ' !w-auto'} value={value} onChange={(e) => onChange(e.target.value)}>
    <option value="">All</option>{options.map((o) => <option key={o} value={o}>{statusLabel(o)}</option>)}</select></label>;
}

export function ReasonForm({ label, onSubmit, onCancel, busy, error, cta = 'Confirm' }: { label: string; onSubmit: (reason: string) => void; onCancel: () => void; busy: boolean; error?: string; cta?: string }) {
  const [reason, setReason] = useState('');
  return (
    <form className="space-y-2 max-w-md" onSubmit={(e) => { e.preventDefault(); onSubmit(reason.trim()); }}>
      <label className="block text-sm">{label}<input className={input} required maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} /></label>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <div className="flex gap-2"><button className={btnLine} disabled={busy}>{cta}</button><button type="button" className={btnLine} onClick={onCancel}>Cancel</button></div>
    </form>
  );
}
