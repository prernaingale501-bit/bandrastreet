import { specs } from '../catalog';
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Heart, ShoppingBag, Expand, Star } from 'lucide-react';
import { api } from '../../api/client';
import { dateText, list, money, Product, toProduct, unwrap, Variant } from '../../api/normalize';
import { navigate } from '../../routes';
import { btn, btnLine, card, eyebrow, ErrorNote, Field, input, Loading, Modal, useAction, useAsync } from '../../ui';
import { ProductGrid, Thumb } from '../cards';
import { useShop } from '../shop';

const Stars = ({ n }: { n: number }) => (
  <span aria-label={`${n} out of 5`} className="inline-flex">
    {[1, 2, 3, 4, 5].map((i) => <Star key={i} className={`w-3.5 h-3.5 ${i <= Math.round(n) ? 'fill-brand-accent text-brand-accent' : 'text-brand-border'}`} />)}
  </span>
);

function Reviews({ slug, productId }: { slug: string; productId: number }) {
  const { session, notify } = useShop();
  const [sort, setSort] = useState('');
  const [rating, setRating] = useState('');
  const reviews = useAsync((signal) => api('/products/' + encodeURIComponent(slug) + '/reviews', { query: { sort, rating }, signal }), [slug, sort, rating]);
  const user = session.user?.id;
  const request = session.request;
  const eligible = useAsync(async (signal) => user ? list(await request('/reviews/eligible', { signal })) : [], [user, request]);
  const canReview = eligible.data?.some((e) => (e.product_id ?? e.product?.id ?? e.id) === productId);
  const [form, setForm] = useState({ rating: 5, comment: '' });
  const action = useAction();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const ok = await action.run(() => request('/reviews', { method: 'POST', body: { product_id: productId, rating: form.rating, comment: form.comment.trim() } }));
    if (ok !== undefined) { notify('Thanks — your review was submitted.'); setForm({ rating: 5, comment: '' }); reviews.reload(); eligible.reload(); }
  };
  const rows = list(reviews.data);
  const summary = (reviews.data as any)?.summary ?? (reviews.data as any)?.meta?.summary;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif-ed text-3xl font-light">Reviews{summary?.average ? ` · ${Number(summary.average).toFixed(1)}★` : ''}</h2>
        <div className="flex gap-2 text-sm">
          <select aria-label="Sort reviews" className={input + ' !w-auto'} value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="">Newest</option><option value="highest">Highest rated</option><option value="lowest">Lowest rated</option>
          </select>
          <select aria-label="Filter by rating" className={input + ' !w-auto'} value={rating} onChange={(e) => setRating(e.target.value)}>
            <option value="">All ratings</option>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}
          </select>
        </div>
      </div>
      {reviews.loading ? <Loading /> : reviews.error ? <ErrorNote message={reviews.error} retry={reviews.reload} />
        : rows.length === 0 ? <p className="text-sm text-brand-muted">No reviews yet.</p> : (
          <ul className="space-y-4">
            {rows.map((r) => (
              <li key={r.id} className="border-b border-brand-border pb-4 text-sm space-y-1">
                <div className="flex items-center gap-2"><Stars n={Number(r.rating)} /><span className="font-semibold">{r.user?.full_name ?? r.customer_name ?? r.author ?? 'Customer'}</span><span className="text-brand-muted">{dateText(r.created_at)}</span></div>
                {r.comment && <p>{r.comment}</p>}
                {r.vendor_reply && <p className="pl-3 border-l-2 border-brand-accent text-brand-muted">Seller reply: {r.vendor_reply?.reply ?? r.vendor_reply}</p>}
                {!r.vendor_reply && r.reply && <p className="pl-3 border-l-2 border-brand-accent text-brand-muted">Seller reply: {r.reply}</p>}
              </li>
            ))}
          </ul>
        )}
      {canReview && (
        <form onSubmit={submit} className={card + ' space-y-3 max-w-lg'}>
          <p className={eyebrow}>Review this delivered purchase</p>
          <Field label="Rating"><select className={input} value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}>{[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}</select></Field>
          <Field label="Comment (optional)"><textarea className={input} rows={3} maxLength={2000} value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} /></Field>
          <ErrorNote message={action.error} />
          <button className={btn} disabled={action.busy}>{action.busy ? 'Submitting…' : 'Submit review'}</button>
        </form>
      )}
    </section>
  );
}

export default function ProductPage({ slug }: { slug: string }) {
  const { addToCart, session, wishlistIds, toggleWishlist, cartBusy } = useShop();
  const detail = useAsync((signal) => api('/products/' + encodeURIComponent(slug), { signal }).then((r) => toProduct(unwrap(r))), [slug]);
  const product = detail.data;

  // Options: the grouped siblings (each a separate product) or the product itself.
  const options: Variant[] = useMemo(() => {
    if (!product) return [];
    if (product.variants.length) return product.variants;
    return [{ id: product.id, slug: product.slug, size: product.size, color: product.color, price: product.price, inStock: product.inStock, images: product.images }];
  }, [product]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [zoom, setZoom] = useState(false);
  const [showSpecs, setShowSpecs] = useState(false);
  const [imageIdx, setImageIdx] = useState(0);
  useEffect(() => { setSelectedId(product ? (options.find((o) => o.id === product.id) ?? options[0])?.id ?? product.id : null); setImageIdx(0); }, [product, options]);
  const selected = options.find((o) => o.id === selectedId) ?? options[0];

  const sizes = [...new Set(options.map((o) => o.size).filter(Boolean))] as string[];
  const colors = [...new Set(options.map((o) => o.color).filter(Boolean))] as string[];
  const pick = (patch: { size?: string; color?: string }) => {
    const want = { size: patch.size ?? selected?.size, color: patch.color ?? selected?.color };
    const hit = options.find((o) => o.size === want.size && o.color === want.color) ?? options.find((o) => (patch.size ? o.size === patch.size : o.color === patch.color));
    if (hit) { setSelectedId(hit.id); setImageIdx(0); }
  };

  const gallery = selected?.images.length ? selected.images : product?.images ?? [];

  // Record a recently-viewed entry once per intentional visit / option selection (customers only).
  const recorded = useRef('');
  const userId = session.user?.id; const request = session.request;
  useEffect(() => {
    if (!userId || !selected) return;
    const k = `${userId}:${selected.id}`;
    if (recorded.current === k) return;
    recorded.current = k;
    request('/recently-viewed', { method: 'POST', body: { product_id: selected.id } }).catch(() => undefined);
  }, [userId, selected, request]);

  const related = useAsync(async (signal) => list(await api('/products/' + encodeURIComponent(slug) + '/recommendations', { query: { limit: 6 }, signal })).map(toProduct), [slug]);

  if (detail.loading) return <div className="max-w-6xl mx-auto px-4 py-10"><Loading label="Loading product…" /></div>;
  if (detail.error || !product || !selected) return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-3"><ErrorNote message={detail.error || 'Product not found.'} retry={detail.reload} />
      <button className={btnLine} onClick={() => navigate('/shop')}>Back to shop</button></div>
  );

  const saved = wishlistIds.has(selected.id);
  const compare = product.compareAt && product.compareAt > selected.price ? product.compareAt : undefined;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-14">
      <nav className="text-xs !mb-4"><button onClick={() => navigate('/')}>Home</button> › <button onClick={() => navigate('/shop')}>Shop</button> › {product.name}</nav>
      <div className="grid md:grid-cols-2 gap-10 !mt-4">
        <div className="flex flex-col lg:flex-row-reverse gap-3 items-start min-w-0">
          <div className="relative aspect-[3/4] w-full min-w-0 bg-brand-secondary rounded-xl overflow-hidden">
            <Thumb src={gallery[imageIdx] ?? null} alt={product.name} />
            {gallery.length > 0 && <button aria-label="Enlarge product image" className="absolute bottom-4 right-4 bg-white p-3 rounded-full" onClick={()=>setZoom(true)}><Expand size={16}/></button>}
          </div>
          {zoom && <Modal title={product.name} onClose={() => setZoom(false)}><img src={gallery[imageIdx]} alt={product.name} className="w-full"/></Modal>}
          {gallery.length > 1 && (
            <div className="flex gap-2 max-w-full overflow-auto lg:flex-col lg:max-h-[600px] shrink-0">
              {gallery.map((g, i) => (
                <button key={g + i} onClick={() => setImageIdx(i)} aria-label={`Image ${i + 1}`} aria-current={i === imageIdx}
                  className={`w-16 aspect-[3/4] shrink-0 border rounded-xl ${i === imageIdx ? 'border-brand-primary' : 'border-brand-border'}`}><Thumb src={g} alt="" /></button>
              ))}
            </div>
          )}
        </div>
        <div className="space-y-5">
          {product.brand && <p className="font-semibold uppercase">{product.brand}</p>}
          {(product.vendor || product.category) && <p className={eyebrow}>{[product.vendor, product.category].filter(Boolean).join(' · ')}</p>}
          <h1 className="font-serif-ed text-4xl font-light">{product.name}</h1>
          {product.rating !== undefined && !!product.reviewCount && <div className="flex items-center gap-2 text-sm"><Stars n={product.rating} />{product.reviewCount !== undefined && <span className="text-brand-muted">({product.reviewCount})</span>}</div>}
          <p className="text-2xl">{money(selected.price)}{compare && <s className="ml-3 text-base text-brand-muted">{money(compare)}</s>}</p>

          {sizes.length > 0 && (
            <div><p className={eyebrow + ' mb-2'}>Size{selected.size ? ` — ${selected.size}` : ''}</p>
              <div className="flex flex-wrap gap-2">
                {sizes.map((s) => {
                  const any = options.some((o) => o.size === s && o.inStock);
                  return <button key={s} onClick={() => pick({ size: s })} aria-pressed={selected.size === s}
                    className={`px-3 py-1.5 border text-[11px] uppercase ${selected.size === s ? 'bg-brand-primary text-brand-white border-brand-primary' : 'border-brand-border'} ${any ? '' : 'opacity-50 line-through'}`}>{s}</button>;
                })}
              </div></div>
          )}
          {colors.length > 0 && (
            <div><p className={eyebrow + ' mb-2'}>Colour{selected.color ? ` — ${selected.color}` : ''}</p>
              <div className="flex flex-wrap gap-2">
                {colors.map((c) => <button key={c} onClick={() => pick({ color: c })} aria-pressed={selected.color === c}
                  className={`px-3 py-1.5 border text-[11px] uppercase ${selected.color === c ? 'bg-brand-primary text-brand-white border-brand-primary' : 'border-brand-border'}`}>{c}</button>)}
              </div></div>
          )}

          <p className={`text-sm ${selected.inStock ? 'text-brand-primary' : 'text-red-700'}`}>
            {selected.inStock ? (selected.stock !== undefined && selected.stock <= 5 ? `Only ${selected.stock} left` : 'In stock') : 'Out of stock'}
          </p>
          <div className="grid gap-3 max-w-md">
            <button className={btn + ' py-3 flex justify-center gap-3'} disabled={!selected.inStock || cartBusy}
              onClick={() => void addToCart({ id: selected.id, name: product.name, price: selected.price, image: gallery[0] ?? null, slug: product.slug })}><ShoppingBag size={18}/>Add to Bag</button>
            <button className={btnLine + ' flex justify-center gap-3 py-3 items-center'} aria-pressed={saved} aria-label="Wishlist" onClick={() => void toggleWishlist(selected.id)}>
              <Heart className={`w-4 h-4 ${saved ? 'fill-brand-primary' : ''}`} />{saved ? 'Remove from Wishlist' : 'Add to Wishlist'}</button>
          </div>
        </div>
      </div>
      <section>
        <div className="flex gap-6 border-b mb-5">
          <button className="p-3 aria-pressed:border-b-2 border-brand-primary" aria-pressed={!showSpecs} onClick={()=>setShowSpecs(false)}>Product Details</button>
          {specs(product).size > 0 && <button className="p-3 aria-pressed:border-b-2 border-brand-primary" aria-pressed={showSpecs} onClick={()=>setShowSpecs(true)}>Specifications</button>}
        </div>
        {showSpecs ? <dl>{[...specs(product)].map(([name,value])=><div className="flex gap-4 text-sm py-1" key={name}><dt className="w-44 font-semibold">{name}</dt><dd>{value}</dd></div>)}</dl>
          : <p className="text-sm whitespace-pre-line leading-7">{product.description || product.name}</p>}
      </section>
      <Reviews slug={product.slug} productId={selected.id} />

      {!!related.data?.length && <section><h2 className="font-serif-ed text-3xl font-light mb-6">You may also like</h2><ProductGrid products={related.data as Product[]} /></section>}
    </div>
  );
}
