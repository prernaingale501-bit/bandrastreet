import { ArrowRight, ChevronDown } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Category } from '../api/normalize';
import { navigate } from '../routes';
import { COMPANY } from '../company';
import { Thumb } from './cards';

/** Gold "B" monogram used beside the company name in the header. */
export function LogoMark({ size = 44 }: { size?: number }) {
  return (
    <svg className="logo-mark" width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden>
      <path d="M13 6v36M13 7h12.5c6 0 9.5 3.2 9.5 8 0 4.2-3 7.2-8 7.6M13 22.5h14c6.2 0 10 3.3 10 8.2 0 5.2-4 8.8-11 8.8H13"
        stroke="#d9b76a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 12c5-4 9-5 13-4M8 40c5 3 9 4 13 3" stroke="#d9b76a" strokeWidth="1.6" strokeLinecap="round" opacity=".7" />
    </svg>
  );
}

const go = (slug: string) => navigate('/shop?category=' + encodeURIComponent(slug));

/** Desktop navigation row with the "All Categories" mega menu. */
export function CatalogNav({ categories }: { categories: Category[] }) {
  const [open, setOpen] = useState(false);
  const [featured, setFeatured] = useState(0);
  const top = categories.slice(0, 5);
  const columns = categories.filter(c => c.children.length > 0).slice(0, 4);
  const cols = columns.length ? columns : categories.slice(0, 4);
  const promo = cols[Math.min(featured, cols.length - 1)] ?? categories[0];

  useEffect(() => {
    const close = () => setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('routechange', close);
    window.addEventListener('keydown', esc);
    return () => { window.removeEventListener('routechange', close); window.removeEventListener('keydown', esc); };
  }, []);

  return (
    <div className="catalog-nav-wrap" onMouseLeave={() => setOpen(false)}>
      <nav className="catalog-nav" aria-label="Main">
        <button onClick={() => navigate('/latest-arrivals')} onMouseEnter={() => setOpen(false)}>Latest Arrivals</button>
        <button onClick={() => navigate('/shop')} onMouseEnter={() => setOpen(false)}>Shop All</button>
        {top.map(c => <button key={c.id} onMouseEnter={() => setOpen(false)} onClick={() => go(c.slug)}>{c.name}</button>)}
        <button className="all-cats" aria-expanded={open} aria-haspopup="true"
          onMouseEnter={() => setOpen(true)} onClick={() => setOpen(v => !v)}>
          All Categories <ChevronDown size={15} className={open ? 'rot' : ''} />
        </button>
      </nav>
      {open && cols.length > 0 && promo && (
        <div className="mega" role="menu">
          <div className="mega-promo">
            <div className="mega-photo"><Thumb src={promo.image ?? null} alt={promo.name} /></div>
            <div className="mega-promo-text">
              <h3 className="font-serif-ed">{promo.name}</h3>
              <p>Traditional Elegance</p>
              <button onClick={() => go(promo.slug)}>Explore All <ArrowRight size={16} /></button>
            </div>
          </div>
          <div className="mega-cols">
            {cols.map((c, i) => (
              <div key={c.id} className="mega-col" onMouseEnter={() => setFeatured(i)}>
                <button className="mega-head" onClick={() => go(c.slug)}>{c.name}</button>
                <ul>
                  {c.children.slice(0, 6).map(ch => <li key={ch.id}><button onClick={() => go(ch.slug)}>{ch.name}</button></li>)}
                </ul>
              </div>
            ))}
          </div>
          <button className="mega-all" onClick={() => navigate('/categories')}>View all categories <ArrowRight size={14} /></button>
        </div>
      )}
    </div>
  );
}

/** Logo mark + registered company name; the single source for branding across store, admin and vendor. */
export function Brand({ className = '' }: { className?: string }) {
  return (
    <span className={`brand-lockup ${className}`}>
      <LogoMark />
      <span className="company-wordmark font-serif-ed">{COMPANY.legalName}</span>
    </span>
  );
}
