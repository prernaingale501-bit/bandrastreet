import { Heart } from 'lucide-react';
import { Product, money } from '../api/normalize';
import { navigate } from '../routes';
import { useShop } from './shop';

export function Thumb({ src, alt, className = '' }: { src: string | null; alt: string; className?: string }) {
  return src
    ? <img src={src} alt={alt} loading="lazy" className={`w-full h-full object-cover ${className}`} />
    : <div className="w-full h-full flex items-center justify-center bg-brand-secondary font-serif-ed text-3xl text-brand-muted">{alt.slice(0, 1)}</div>;
}

export function ProductCard({ product, latest }: { product: Product; latest?: boolean }) {
  const { wishlistIds, toggleWishlist } = useShop();
  const saved = wishlistIds.has(product.id);
  return (
    <div className="group relative product-card">
      {(latest || product.raw.is_new === true) && <span className="absolute z-10 top-3 left-3 bg-brand-primary text-white px-2 py-1 rounded text-xs pointer-events-none">NEW</span> }
      <button onClick={() => navigate('/product/' + encodeURIComponent(product.slug))} className="block w-full text-left">
        <div className="aspect-[3/4] rounded-t-xl overflow-hidden bg-brand-secondary">
          <Thumb src={product.image} alt={product.name} className="group-hover:scale-105 transition-transform duration-500" />
        </div>
        <div className="pt-3 space-y-0.5">
          {(product.brand || product.vendor) && <p className="font-sans-ed text-xs font-semibold uppercase text-brand-primary">{product.brand || product.vendor}</p>}
          <p className="font-sans-ed text-sm">{product.name}</p>
          <p className="price-row">
            <span className="price">{money(product.price)}</span>
            {product.compareAt && product.compareAt > product.price && <>
              <s className="was">{money(product.compareAt)}</s>
              <span className="off-badge">{Math.round((1 - product.price / product.compareAt) * 100)}% OFF</span>
            </>}
            {!product.inStock && <span className="ml-2 text-red-700 text-xs">Out of stock</span>}
          </p>
        </div>
      </button>
      <button aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'} aria-pressed={saved}
        onClick={() => void toggleWishlist(product.id)}
        className="absolute top-3 right-3 p-2 bg-white/90 rounded-full shadow-sm">
        <Heart className={`w-4 h-4 ${saved ? 'fill-brand-primary text-brand-primary' : ''}`} />
      </button>
    </div>
  );
}

export function ProductGrid({ products, latest }: { products: Product[]; latest?: boolean }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
      {products.map((p) => <ProductCard key={p.id} product={p} latest={latest} />)}
    </div>
  );
}
