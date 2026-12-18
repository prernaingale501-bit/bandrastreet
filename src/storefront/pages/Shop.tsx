import { attributes, catalogIndex } from '../catalog';
import { FormEvent, useState } from 'react';
import { ChevronDown, LayoutGrid, List } from 'lucide-react';
import { api } from '../../api/client';
import { Category, flattenCategories, unwrap, toPage, toProduct } from '../../api/normalize';
import { navigate } from '../../routes';
import { btn, btnLine, ErrorNote, Loading, Pager, input, useAsync } from '../../ui';
import { ProductGrid } from '../cards';

const SWATCH: Record<string, string> = {
  black: '#1d1d1b', white: '#ffffff', red: '#e4413b', green: '#14583f', teal: '#5fc9c0', blue: '#8fa8ea', navy: '#1f2b5a',
  brown: '#9a7468', beige: '#f0d2ac', cream: '#f5ead3', pink: '#ec7f9b', yellow: '#efc231', mustard: '#d4a521',
  maroon: '#7a1f33', purple: '#6a3a86', orange: '#ec8a3a', grey: '#9a9a9a', gray: '#9a9a9a', gold: '#c9a24a', olive: '#6b6b2f',
};
const swatch = (name: string) => SWATCH[name.toLowerCase().trim()] ?? SWATCH[name.toLowerCase().split(/[\s/-]/)[0]] ?? '#d8d2c6';

const SORTS: [string, string][] = [['', 'Popular'], ['price_asc', 'Price: low to high'], ['price_desc', 'Price: high to low'], ['name', 'Name'], ['rating', 'Top rated']];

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
  const parent = flat.find((c) => c.children.some((ch) => ch.slug === q.category));
  const scope = active?.children.length ? active : parent;
  const catOptions = scope ? [scope, ...scope.children] : categories;

  const applyPrice = (e: FormEvent) => { e.preventDefault(); go({ min_price: price.min, max_price: price.max }); };

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-8 py-8 ">
      <div className="crumbs"><button onClick={() => navigate('/')}>Home</button><span>›</span><b>{latest ? 'Latest Arrivals' : active?.name ?? 'Shop'}</b></div>
      <div className={latest ? '' : 'catalog-layout'}>
      {!latest && <>
      <aside className="filter-panel self-start">
        <h2>Filter By</h2>
        <details open>
          <summary>Category <ChevronDown size={16} /></summary>
          <div className="filter-opts">
            {catOptions.map(c =>
              <label key={c.id} className="filter-check"><input type="checkbox" checked={q.category === c.slug}
                onChange={e => go({ category: e.target.checked ? c.slug : '', brand: '', size: '', colour: '' })} />{c.name}</label>)}
          </div>
        </details>
        {index.data?.complete && keys.map(k => {
          const counts = new Map<string,number>();
          for (const product of products) {
            const value = attributes(product)[k];
            if (value) counts.set(value, (counts.get(value) ?? 0)+1);
          }
          if (!counts.size && !facets[k]) return null;
          return <details key={k} open={k !== 'brand' || !!facets[k]}>
            <summary className="capitalize">{k === 'colour' ? 'Color' : k}<ChevronDown size={16} /></summary>
            {k === 'brand' && <input type="search" className={input+' my-2'} placeholder="Search brands" value={brandSearch} onChange={e=>setBrandSearch(e.target.value)}/>}
            {k === 'colour' ? (
              <div className="swatches">
                {[...counts.keys()].map(value =>
                  <button key={value} type="button" title={value} aria-label={value} aria-pressed={facets.colour === value}
                    className={facets.colour === value ? 'on' : ''} style={{ background: swatch(value) }}
                    onClick={() => go({ colour: facets.colour === value ? '' : value })} />)}
              </div>
            ) : (
              <div className="filter-opts">
                {[...counts].filter(([v])=> k !== 'brand' || v.toLowerCase().includes(brandSearch.toLowerCase())).map(([value,count])=>
                  <label key={value} className="filter-check"><input type="checkbox" checked={facets[k]===value} onChange={e=>go({[k]:e.target.checked ? value : ''})}/>{value}<em>({count})</em></label>)}
              </div>
            )}
          </details>;
        })}
        <details>
          <summary>Price (₹)<ChevronDown size={16} /></summary>
          <form onSubmit={applyPrice} className="space-y-2 mt-2">
            <div className="flex gap-2">
              <input className={input} inputMode="numeric" placeholder="Min" aria-label="Minimum price" value={price.min} onChange={(e) => setPrice({ ...price, min: e.target.value.replace(/\D/g, '') })} />
              <input className={input} inputMode="numeric" placeholder="Max" aria-label="Maximum price" value={price.max} onChange={(e) => setPrice({ ...price, max: e.target.value.replace(/\D/g, '') })} />
            </div>
            <button className={btnLine + ' w-full'} type="submit">Apply</button>
          </form>
        </details>
        <details>
          <summary>Rating<ChevronDown size={16} /></summary>
          <div className="filter-opts">
            {[4, 3, 2].map(n => <label key={n} className="filter-check"><input type="checkbox" checked={q.min_rating === String(n)} onChange={e => go({ min_rating: e.target.checked ? String(n) : '' })} />{n}★ & up</label>)}
          </div>
        </details>
        <button className="filter-reset" onClick={() => { setBrandSearch(''); setPrice({ min: '', max: '' }); navigate('/shop'); }}>Reset filters</button>
      </aside></>}

      <section className={rows ? "catalog-list" : ""}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="font-serif-ed shop-title">{latest ? 'Latest Arrivals' : active?.name ?? (q.search ? `Results for “${q.search}”` : 'All Products')}</h1>
            {result.data?.total !== undefined && <p className="text-sm text-brand-muted">{active?.name && !latest ? 'Traditional meets modern style · ' : ''}{result.data.total} products</p>}
          </div>
          <div className="flex gap-3 items-center">{!latest && <label className="sort-pill">Sort by:
            <select value={q.sort} onChange={(e) => go({ sort: e.target.value })}>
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
