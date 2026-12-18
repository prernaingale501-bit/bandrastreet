import { attributes, catalogIndex } from '../catalog';
import { FormEvent, useState } from 'react';
import { LayoutGrid, List } from 'lucide-react';
import { api } from '../../api/client';
import { Category, flattenCategories, unwrap, toPage, toProduct } from '../../api/normalize';
import { navigate } from '../../routes';
import { btn, btnLine, eyebrow, ErrorNote, Loading, Pager, input, useAsync } from '../../ui';
import { ProductGrid } from '../cards';

const SORTS: [string, string][] = [['', 'Featured'], ['price_asc', 'Price: low to high'], ['price_desc', 'Price: high to low'], ['name', 'Name'], ['rating', 'Top rated']];

export default function Shop({ params, categories, latest = false }: { latest?: boolean; params: URLSearchParams; categories: Category[] }) {
  const get = (k: string) => params.get(k) ?? '';
  const q = { search: get('search'), category: get('category'), vendor_id: get('vendor_id'), min_price: get('min_price'),
    max_price: get('max_price'), min_rating: get('min_rating'), sort: get('sort'), page: get('page') || '1' };
  const facets = {brand:get('brand'), colour:get('colour'), size:get('size')};
  const [brandSearch, setBrandSearch] = useState('');
  const {page, ...filters} = q;
  const index = useAsync(async signal => latest ? null : catalogIndex(signal, filters), [latest, JSON.stringify(filters)]);
  const key = JSON.stringify([latest,q]);
  const [rows, setRows] = useState(false);
  const category = useAsync(async signal => q.category && !latest
    ? unwrap(await api('/categories/' + encodeURIComponent(q.category), { signal })) : null, [q.category, latest]);
  const remote = useAsync(async (signal) => {
    if (!latest && (index.loading || index.data?.complete)) return null;
    return api(latest ? '/latest-arrivals' : '/products', { query: latest ? {page:q.page, per_page:12} : { ...q, per_page: 12 }, signal }).then((r) => toPage(r, toProduct));
  }, [key, latest || index.loading, latest || index.data]);
  const keys = Object.keys(facets) as (keyof typeof facets)[];
  const products = index.data?.products ?? [];
  const matches = products.filter(p => {
    const values = attributes(p);
    return keys.every(k => !facets[k] || values[k] === facets[k]);
  });
  const lastPage = Math.max(1, Math.ceil(matches.length / 12));
  const current = Math.min(lastPage, Math.max(1, Number.parseInt(page) || 1));
  const result = !latest && index.data?.complete ? {
    loading: index.loading, error:index.error, reload:index.reload,
    data: {items:matches.slice((current-1)*12,current*12), total:matches.length, page:current, lastPage}
  } : { ...remote, loading: remote.loading || (!latest && index.loading) };
  const [price, setPrice] = useState({ min: q.min_price, max: q.max_price });

  const go = (patch: Record<string, string>) => {
    const next = new URLSearchParams();
    const merged = { ...q, ...facets, page: '1', ...patch };
    for (const [k, v] of Object.entries(merged)) if (v && !(k === 'page' && v === '1')) next.set(k, v);
    navigate((latest ? '/latest-arrivals' : '/shop') + (next.size ? '?' + next : ''));
  };
  const flat = flattenCategories(categories);
  const active = flat.find((c) => c.slug === q.category);

  const applyPrice = (e: FormEvent) => { e.preventDefault(); go({ min_price: price.min, max_price: price.max }); };

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-8 py-8 ">
      <div className="text-xs mb-5"><button onClick={() => navigate('/')}>Home</button> › {latest ? 'Latest Arrivals' : active?.name ?? 'Shop'}</div>
      <div className={latest ? '' : 'catalog-layout'}>
      {!latest && <>
      <aside className="space-y-6 rounded-xl border border-brand-border p-4 self-start">
        <h2 className="font-semibold text-lg">Filters</h2>
        <div>
          <p className={eyebrow + ' mb-3'}>Category</p>
          <select aria-label="Category" className={input} value={q.category} onChange={e => go({category:e.target.value,brand:'',size:'',colour:''})}>
            <option value="">All categories</option>
            {flat.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
        </div>
        {index.data?.complete && keys.map(k => {
          const counts = new Map<string,number>();
          for (const product of products) {
            const value = attributes(product)[k];
            if (value) counts.set(value, (counts.get(value) ?? 0)+1);
          }
          if (!counts.size && !facets[k]) return null;
          return <details key={k} open={k === 'brand' || !!facets[k]}>
            <summary className="cursor-pointer capitalize font-semibold text-sm">{k}</summary>
            {k === 'brand' && <input type="search" className={input+' my-2'} placeholder="Search brands" value={brandSearch} onChange={e=>setBrandSearch(e.target.value)}/>}
            <div className="max-h-44 overflow-auto space-y-2 mt-2">
              {[...counts].filter(([v])=> k !== 'brand' || v.toLowerCase().includes(brandSearch.toLowerCase())).map(([value,count])=>
                <label key={value} className="flex gap-2 items-center text-xs"><input type="checkbox" checked={facets[k]===value} onChange={e=>go({[k]:e.target.checked ? value : ''})}/>{value} ({count})</label>)}
            </div>
          </details>;
        })}
        <form onSubmit={applyPrice} className="space-y-2">
          <p className={eyebrow}>Price (₹)</p>
          <div className="flex gap-2">
            <input className={input} inputMode="numeric" placeholder="Min" aria-label="Minimum price" value={price.min} onChange={(e) => setPrice({ ...price, min: e.target.value.replace(/\D/g, '') })} />
            <input className={input} inputMode="numeric" placeholder="Max" aria-label="Maximum price" value={price.max} onChange={(e) => setPrice({ ...price, max: e.target.value.replace(/\D/g, '') })} />
          </div>
          <button className={btnLine + ' w-full'} type="submit">Apply</button>
        </form>
        <label className="block text-sm">
          <span className={eyebrow + ' block mb-2'}>Minimum rating</span>
          <select className={input} value={q.min_rating} onChange={(e) => go({ min_rating: e.target.value })}>
            <option value="">Any</option>{[4, 3, 2].map((n) => <option key={n} value={n}>{n}★ & up</option>)}
          </select>
        </label>
        <button className={btnLine + ' w-full'} onClick={() => { setBrandSearch(''); setPrice({ min: '', max: '' }); navigate('/shop'); }}>Reset filters</button>
      </aside></>}

      <section className={rows ? "catalog-list" : ""}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="font-serif-ed text-4xl font-light">{latest ? 'Latest Arrivals' : active?.name ?? (q.search ? `Results for “${q.search}”` : 'All Products')}</h1>
            {result.data?.total !== undefined && <p className="text-sm text-brand-muted">{result.data.total} products</p>}
          </div>
          <div className="flex gap-3 items-center">{!latest && <label className="text-sm flex items-center gap-2">Sort
            <select className={input + ' !w-auto'} value={q.sort} onChange={(e) => go({ sort: e.target.value })}>
              {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>}
          <button aria-label="Grid view" aria-pressed={!rows} onClick={() => setRows(false)}><LayoutGrid size={19}/></button>
          <button aria-label="List view" aria-pressed={rows} onClick={() => setRows(true)}><List size={20}/></button></div>
        </div>
        {category.data?.slug === q.category && category.data?.description && <p className="mb-4 text-sm">{category.data.description}</p>}
        {result.loading ? <Loading label="Loading products…" /> : result.error ? <ErrorNote message={result.error} retry={result.reload} />
          : result.data && result.data.items.length ? (
            <>
              <ProductGrid products={result.data.items} latest={latest} />
              <Pager page={result.data} onPage={(p) => go({ page: String(p) })} />
            </>
          ) : (
            <div className="py-10 space-y-3"><p className="text-brand-muted">{latest ? 'No new arrivals right now.' : 'No products match these filters.'}</p>
              <button className={btn} onClick={() => navigate('/shop')}>{latest ? 'Browse all products' : 'Clear filters'}</button></div>
          )}
      </section></div>
    </div>
  );
}
