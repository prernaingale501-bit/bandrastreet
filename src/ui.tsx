import { DependencyList, ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import { errorMessage } from './api/client';
import { Page, statusLabel } from './api/normalize';

export const btn = 'rounded-lg px-4 py-2 bg-brand-primary text-brand-white text-sm font-medium hover:bg-brand-primary-hover disabled:opacity-50 transition-colors';
export const btnLine = 'rounded-lg px-4 py-2 border border-brand-primary text-brand-ink text-sm font-medium hover:bg-brand-secondary disabled:opacity-50 transition-colors';
export const btnDanger = 'rounded-lg px-4 py-2 border border-red-700 text-red-700 text-sm font-medium hover:bg-red-50 disabled:opacity-50';
export const input = 'rounded-lg w-full px-3 py-2 border border-brand-border bg-brand-surface text-sm';
export const card = 'rounded-xl bg-brand-surface border border-brand-border p-4 sm:p-6';
export const eyebrow = 'font-sans-ed text-[11px] uppercase tracking-[0.12em] text-brand-muted';

export function useAsync<T>(fn: (signal: AbortSignal) => Promise<T>, deps: DependencyList) {
  const [state, setState] = useState<{ data: T | null; error: string; loading: boolean }>({ data: null, error: '', loading: true });
  const [tick, setTick] = useState(0);
  const fnRef = useRef(fn);
  fnRef.current = fn;
  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: '' }));
    fnRef.current(controller.signal)
      .then((data) => { if (!controller.signal.aborted) setState({ data, error: '', loading: false }); })
      .catch((e) => { if (!controller.signal.aborted) setState({ data: null, error: errorMessage(e), loading: false }); });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload };
}

export function Loading({ label = 'Loading…' }: { label?: string }) {
  return <p role="status" className="text-sm text-brand-muted py-6">{label}</p>;
}
export function ErrorNote({ message, retry }: { message: string; retry?: () => void }) {
  if (!message) return null;
  if (!retry) return <p role="alert" className="text-sm text-red-700 py-2">{message}</p>;
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-border bg-[#faf7f1] text-brand-ink p-4 text-sm">
      <span>{message}</span>
      <button type="button" className={btn + ' inline-flex items-center gap-2'} onClick={retry}>
        <RefreshCw size={15} aria-hidden />Try again
      </button>
    </div>
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return <p className="text-sm text-brand-muted py-6">{children}</p>;
}
export function Badge({ children }: { children: ReactNode }) {
  return <span className="inline-block px-2 py-0.5 border border-brand-border bg-brand-bg text-[10px] uppercase tracking-[0.1em]">{typeof children === 'string' ? statusLabel(children) : children}</span>;
}

export function Pager({ page, onPage }: { page: Page<unknown>; onPage: (p: number) => void }) {
  if (page.lastPage <= 1) return null;
  return (
    <div className="flex items-center gap-3 py-3 text-sm">
      <button className={btnLine} disabled={page.page <= 1} onClick={() => onPage(page.page - 1)}>Previous</button>
      <span>Page {page.page} of {page.lastPage}</span>
      <button className={btnLine} disabled={page.page >= page.lastPage} onClick={() => onPage(page.page + 1)}>Next</button>
    </div>
  );
}

export interface Column<T> { label: string; cell: (row: T) => ReactNode; className?: string }
export function Table<T>({ rows, columns, onRow, empty = 'Nothing to show.' }: {
  rows: T[]; columns: Column<T>[]; onRow?: (row: T) => void; empty?: string;
}) {
  if (!rows.length) return <Empty>{empty}</Empty>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead>
          <tr className="border-b border-brand-border">
            {columns.map((c) => <th key={c.label} className={`py-2 pr-4 font-normal ${eyebrow}`}>{c.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className={`border-b border-brand-border ${onRow ? 'hover:bg-brand-bg cursor-pointer' : ''}`}
              onClick={onRow ? () => onRow(row) : undefined}>
              {columns.map((c) => <td key={c.label} className={`py-2 pr-4 align-top ${c.className ?? ''}`}>{c.cell(row)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Modal({ title, onClose, children, side = false }: {
  title: string; onClose: () => void; children: ReactNode; side?: boolean;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = overflow; };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex bg-black/40" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title}
        className={`rounded-xl bg-brand-surface text-brand-ink overflow-y-auto p-5 sm:p-6 ${side ? 'ml-auto w-full max-w-md h-full' : 'm-auto w-full max-w-lg max-h-[90vh]'}`}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif-ed text-2xl">{title}</h2>
          <button aria-label="Close" onClick={onClose}><X className="w-5 h-5" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="block mb-1">{label}</span>
      {children}
      {error && <span className="block text-red-700 text-xs mt-1">{error}</span>}
    </label>
  );
}

/** Runs an async action with busy/error state; returns [run, busy, error]. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run = useCallback(async <T,>(fn: () => Promise<T>): Promise<T | undefined> => {
    setBusy(true); setError('');
    try { return await fn(); } catch (e) { setError(errorMessage(e)); return undefined; } finally { setBusy(false); }
  }, []);
  return { run, busy, error, setError };
}

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function openBlob(blob: Blob) {
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank', 'noopener');
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
