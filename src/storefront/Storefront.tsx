import { catalogIndex } from './catalog';
import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import CustomerAuth from "./pages/CustomerAuth";
import './store.css';
import { Home as HomeIcon, LayoutGrid, ChevronRight, Headset, Heart, Menu, Minus, Plus, Search, ShieldCheck, ShoppingBag, Truck, User, RotateCcw } from 'lucide-react';
import { api } from '../api/client';
import { flattenCategories, Category, list, money, toCategory, totalRows } from '../api/normalize';
import { VendorRegistration } from '../api/AccountForms';
import { Session } from '../api/useSession';
import { COMPANY, companyAddress } from '../company';
import { navigate } from '../routes';
import { ErrorNote, Loading, btn, Modal, useAsync } from '../ui';
import { Thumb } from './cards';
import Account from './pages/Account';
import { EmailVerified, ForgotPassword, ResetPassword } from './pages/AuthPages';
import Checkout from './pages/Checkout';
import Company from './pages/Company';
import Home from './pages/Home';
import ProductPage from './pages/Product';
import Shop from './pages/Shop';
import { ShopProvider, useShop } from './shop';

function BagDrawer({ onClose }: { onClose: () => void }) {
  const { cart, cartCount, clearCart, setQuantity, removeLine, cartBusy, session, openAuth } = useShop();
  const rows = totalRows(cart.summary);
  return (
    <Modal title={`Your Bag (${cartCount})`} onClose={onClose} side>
      {cart.warnings.map((w) => <p key={w} role="alert" className="text-sm text-red-700 mb-2">{w}</p>)}
      {cart.lines.length === 0 ? <p className="text-sm text-brand-muted">Your bag is empty.</p> : (
        <ul className="divide-y divide-brand-border">
          {cart.lines.map((l) => (
            <li key={l.id} className="py-3 flex gap-3 text-sm">
              <div className="w-20 rounded-lg overflow-hidden aspect-[3/4] shrink-0 bg-brand-secondary"><Thumb src={l.image} alt={l.name} /></div>
              <div className="flex-1 space-y-1">
                <button className="text-left" onClick={() => { onClose(); if (l.slug) navigate('/product/' + encodeURIComponent(l.slug)); }}>{l.name}</button>
                {(l.size || l.color) && <p className="text-brand-muted">{[l.size, l.color].filter(Boolean).join(' · ')}</p>}
                {l.issue && <p className="text-red-700">{l.issue}</p>}
                <div className="flex items-center gap-2">
                  <button aria-label="Decrease quantity" disabled={cartBusy} onClick={() => void setQuantity(l.id, l.quantity - 1)} className="border border-brand-border p-1"><Minus className="w-3 h-3" /></button>
                  <span>{l.quantity}</span>
                  <button aria-label="Increase quantity" disabled={cartBusy} onClick={() => void setQuantity(l.id, l.quantity + 1)} className="border border-brand-border p-1"><Plus className="w-3 h-3" /></button>
                  <button className="underline ml-2 text-[11px] uppercase" disabled={cartBusy} onClick={() => void removeLine(l.id)}>Remove</button>
                </div>
              </div>
              <p>{money(l.lineTotal)}</p>
            </li>))}
        </ul>
      )}
      {cart.lines.length > 0 && (
        <div className="pt-4 space-y-3">
          <button className="text-sm underline" disabled={cartBusy} onClick={() => window.confirm('Remove all items from your bag?') && void clearCart()}>Clear bag</button>
          {rows.length > 0 && <dl className="text-sm space-y-1">{rows.map((r) => <div key={r.label} className="flex justify-between"><dt>{r.label}</dt><dd>{money(r.value)}</dd></div>)}</dl>}
          <p className="text-xs text-brand-muted">Shipping, tax and discounts are confirmed at checkout.</p>
          <button className={btn + ' w-full'} onClick={() => { onClose(); if (session.user) navigate('/checkout'); else openAuth('/checkout'); }}>
            {session.user ? 'Continue to checkout' : 'Sign in to check out'}</button>
        </div>
      )}
    </Modal>
  );
}

function Shell({ route, categories, session, apply, onCloseApply, categoryStatus }: {
  categoryStatus: React.ReactNode;
  route: string; categories: Category[]; session: Session; apply: boolean; onCloseApply: () => void;
}) {
  const { cartCount, wishlistIds, openAuth } = useShop();
  const [path, query] = route.split('?'); const params = new URLSearchParams(query);
  const parts = path.split('/').filter(Boolean);
  const [menu, setMenu] = useState(false); const [searchOpen, setSearchOpen] = useState(false); const [term, setTerm] = useState('');
  useEffect(() => { document.title = COMPANY.legalName; }, []);

  const doSearch = (e: FormEvent) => { e.preventDefault(); setSearchOpen(false); navigate('/shop?search=' + encodeURIComponent(term.trim())); };
  const top = categories.slice(0, 8);

  const signInPage = parts[0] === 'login' || parts[0] === 'register';
  const authPage = signInPage || parts[0] === 'forgot-password';


  let page;
  switch (parts[0]) {
    case undefined: page = <Home categories={categories} categoryStatus={categoryStatus} />; break;
    case 'categories': page = <div className="max-w-3xl mx-auto p-5">
      <h1 className="font-serif-ed text-3xl mb-5">Categories</h1>{categoryStatus}
      {flattenCategories(categories).map(c => <button key={c.id} className="w-full flex items-center gap-4 py-2 text-sm border-b border-brand-border" onClick={() => navigate('/shop?category=' + encodeURIComponent(c.slug))}>
        <span className="w-12 h-12 rounded-lg overflow-hidden"><Thumb src={c.image ?? null} alt={c.name}/></span>{c.name}<ChevronRight size={18} className="ml-auto"/>
      </button>)}
    </div>; break;
    case 'latest-arrivals': page = <Shop key="latest" latest params={params} categories={categories} />; break;
    case 'shop': page = <Shop params={params} categories={categories} />; break;
    case 'product': page = parts[1] ? <ProductPage key={parts[1]} slug={decodeURIComponent(parts[1])} /> : null; break;
    case 'login':
    case 'register': page = <CustomerAuth mode={parts[0]} session={session} />; break;
    case 'checkout': page = <Checkout />; break;
    case 'account': page = <Account sub={parts.slice(1)} />; break;
    case 'about': page = <Company />; break;
    case 'forgot-password': page = <ForgotPassword />; break;
    case 'reset-password': page = <ResetPassword params={params} />; break;
    case 'email-verified': page = <EmailVerified params={params} />; break;
    default: page = <div className="max-w-3xl mx-auto px-4 py-16 space-y-3"><h1 className="font-serif-ed text-4xl">Page not found</h1><button className={btn} onClick={() => navigate('/')}>Back to home</button></div>;
  }

  return (
    <div className={authPage ? 'auth-shell' : 'store-shell min-h-screen flex flex-col bg-brand-bg text-brand-ink'}>
      {authPage && <div className="auth-banner">
        <span><Truck />Free Shipping on orders above ₹1,999</span>
        <span><RotateCcw />Easy Returns (7 Days)</span>
        <button onClick={() => navigate('/about')}><Headset />Help &amp; Support</button>
      </div>}
      <header className="sticky top-0 z-40 bg-brand-primary text-brand-white border-b border-brand-primary-hover">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-8 min-h-16 flex items-center justify-between gap-2">
          <button className="lg:hidden p-2 -ml-2" aria-label="Open menu" onClick={() => setMenu(true)}><Menu className="w-5 h-5" /></button>
          <button onClick={() => navigate('/')} className="company-wordmark font-serif-ed">{COMPANY.legalName}</button>
          {!authPage && <form className="nav-search" onSubmit={doSearch}>
            <button aria-label="Submit search"><Search size={18}/></button>
            <input aria-label="Search catalogue" placeholder="Search products and collections" value={term} onChange={e => setTerm(e.target.value)} />
          </form>}
          <div className="flex items-center gap-4 sm:gap-6">
            <button aria-label="Search" onClick={() => setSearchOpen((v) => !v)}><Search className="w-[18px] h-[18px]" /></button>
            <button aria-label="Account" onClick={() => navigate(session.user ? '/account' : '/login')}><User className="w-[18px] h-[18px]" /></button>
            <button aria-label="Wishlist" className="relative" onClick={() => session.user ? navigate('/account/wishlist') : openAuth('/account/wishlist')}>
              <Heart className="w-[18px] h-[18px]" />{wishlistIds.size > 0 && <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 bg-brand-accent text-[9px] flex items-center justify-center">{wishlistIds.size}</span>}</button>
            <button aria-label="Shopping bag" className="flex items-center gap-1.5" onClick={() => window.dispatchEvent(new Event('open-bag'))}>
              <ShoppingBag className="w-[18px] h-[18px]" /><span className="hidden sm:inline font-sans-ed text-[11px] uppercase tracking-[0.12em]">Bag ({cartCount})</span></button>
          </div>
        </div>
        {!authPage && <nav className="catalog-nav">
          <button onClick={() => navigate('/latest-arrivals')}>Latest Arrivals</button>
          <button onClick={() => navigate('/shop')}>Shop All</button>
          {top.map(c => <button key={c.id} onClick={() => navigate('/shop?category=' + encodeURIComponent(c.slug))}>{c.name}</button>)}
          <button onClick={() => navigate('/categories')}>All Categories</button>
        </nav>}
        {searchOpen && (
          <form onSubmit={doSearch} className="bg-brand-surface text-brand-ink border-b border-brand-border px-4 sm:px-8 py-3 flex gap-2 max-w-[1600px] mx-auto">
            <input autoFocus aria-label="Search products" placeholder="Search products" className="flex-1 px-3 py-2 border border-brand-border" value={term} onChange={(e) => setTerm(e.target.value)} />
            <button className={btn}>Search</button></form>
        )}
      </header>

      <main className="flex-1">{page}</main>

      {!authPage && <nav className="mobile-tabs">
        <button onClick={() => navigate('/')}><HomeIcon/>Home</button>
        <button onClick={() => navigate('/categories')}><LayoutGrid/>Categories</button>
        <button onClick={() => session.user ? navigate('/account/wishlist') : openAuth('/account/wishlist')}><Heart/>Wishlist</button>
        <button onClick={() => navigate(session.user ? '/account' : '/login')}><User/>Account</button>
      </nav>}
      {!authPage && <footer className="border-t border-brand-border bg-brand-bg">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-8 pt-14 pb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-3">
            <p className="font-serif-ed text-xl tracking-[0.06em] font-semibold">{COMPANY.legalName}</p>
            <p className="text-[13px] text-brand-muted max-w-sm">Distinctive apparel, accessories and fashion labels from independent sellers, in one marketplace.</p>
            <div className="flex gap-4 pt-2 text-brand-muted"><ShieldCheck className="w-4 h-4" /><Truck className="w-4 h-4" /><RotateCcw className="w-4 h-4" /></div>
          </div>
          <div className="lg:col-span-2">
            <p className="font-sans-ed text-[11px] uppercase tracking-[0.12em] mb-4">Shop</p>
            <ul className="space-y-2.5 text-[12px] text-brand-muted">
              <li><button onClick={() => navigate('/shop')} className="hover:text-brand-primary">All products</button></li>
              {top.map((c) => <li key={c.id}><button onClick={() => navigate('/shop?category=' + encodeURIComponent(c.slug))} className="hover:text-brand-primary">{c.name}</button></li>)}
            </ul>
          </div>
          <div className="lg:col-span-2">
            <p className="font-sans-ed text-[11px] uppercase tracking-[0.12em] mb-4">Marketplace</p>
            <ul className="space-y-2.5 text-[12px] text-brand-muted">
              <li><button onClick={() => navigate('/account/orders')} className="hover:text-brand-primary">Track orders</button></li>
              <li><button onClick={() => navigate('/vendor')} className="hover:text-brand-primary">Seller sign in</button></li>
              <li><button onClick={() => navigate('/about')} className="hover:text-brand-primary">Company & tax information</button></li>
            </ul>
          </div>
          <div className="lg:col-span-4">
            <p className="font-sans-ed text-[11px] uppercase tracking-[0.12em] mb-4">Registered office</p>
            <address className="not-italic text-[12px] leading-relaxed text-brand-muted space-y-1">
              <p className="text-brand-ink font-semibold">{COMPANY.legalName}</p>
              <p>{companyAddress()}</p>
              <p>GSTIN: <span className="text-brand-ink tracking-wider">{COMPANY.gstin}</span></p>
            </address>
          </div>
        </div>
        <div className="border-t border-brand-border py-4 px-4 sm:px-8 max-w-[1600px] mx-auto text-[11px] text-brand-muted">
          <p className="font-sans-ed uppercase tracking-[0.12em]">© 2026 {COMPANY.legalName}. GSTIN {COMPANY.gstin}</p>
        </div>
      </footer>}

      {menu && (
        <Modal title="Menu" onClose={() => setMenu(false)} side>
          {categoryStatus}
          <ul className="menu-links">
            <li><button onClick={() => { setMenu(false); navigate('/'); }}>Home</button></li>
            <li><button onClick={() => { setMenu(false); navigate('/latest-arrivals'); }}>Latest Arrivals</button></li>
            <li><button onClick={() => { setMenu(false); navigate('/shop'); }}>All products</button></li>
            <li><button onClick={() => { setMenu(false); navigate('/categories'); }}>All Categories</button></li>
            {categories.map((c) => <li key={c.id}><button onClick={() => { setMenu(false); navigate('/shop?category=' + encodeURIComponent(c.slug)); }}>{c.name}</button></li>)}
            <li><button onClick={() => { setMenu(false); navigate('/about'); }}>Company</button></li>
          </ul>
        </Modal>
      )}
      {apply && <Modal title={`Apply to sell on ${COMPANY.legalName}`} onClose={onCloseApply}><VendorRegistration /></Modal>}
    </div>
  );
}

export default function Storefront({ route, session, openApplication, onCloseApplication }: {
  route: string; session: Session; openApplication: boolean; onCloseApplication: () => void;
}) {
  const [bagOpen, setBagOpen] = useState(false);
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([]);
  const cats = useAsync(async (signal) => list(await api('/categories', { signal })).map(toCategory), []);

  const showCategories = route === '/' || route === '/categories';
  const photos = useAsync(async signal => {
    const byId = new Map<number,string>();
    if (showCategories && cats.data?.some(c => !c.image)) {
      for (const p of (await catalogIndex(signal)).products) {
        const id = p.raw.category?.id;
        if (p.image && id && !byId.has(id)) byId.set(id, p.image);
      }
    }
    return byId;
  }, [showCategories, cats.data]);
  const withPhoto = (c: Category): Category => ({
    ...c, image: c.image || photos.data?.get(c.id), children: c.children.map(withPhoto),
  });

  const notify = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);
  const returnTo = useRef('/account');
  const openAuth = useCallback((destination?: string) => {
    setBagOpen(false);
    returnTo.current = typeof destination === 'string' ? destination :
      /^\/(account|product|checkout)(\/|\?|$)/.test(route) ? route : '/account';
    navigate('/login');
  }, [route]);
  const openBag = useCallback(() => setBagOpen(true), []);
  useEffect(() => {
    const auth = /^\/(login|register)(\?|$)/.test(route);
    if (!auth) returnTo.current = '/account';
    else if (session.user) navigate(returnTo.current, true);
  }, [route, session.user]);
  const categoryStatus = cats.loading ? <Loading label="Loading categories…" /> :
    cats.error ? <ErrorNote message="Categories are temporarily unavailable." retry={cats.reload}/> : null;
  useEffect(() => { const h = () => setBagOpen(true); window.addEventListener('open-bag', h); return () => window.removeEventListener('open-bag', h); }, []);

  return (
    <ShopProvider session={session} onAuth={openAuth} onBag={openBag} notify={notify}>
      <Shell categoryStatus={categoryStatus} route={route} categories={cats.data?.map(withPhoto) ?? []} session={session} apply={openApplication} onCloseApply={onCloseApplication} />
      {bagOpen && <BagDrawer onClose={() => setBagOpen(false)} />}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[60] space-y-2" aria-live="polite">
        {toasts.map((t) => <div key={t.id} className="bg-brand-primary text-brand-white text-sm px-4 py-2 shadow">{t.text}</div>)}
      </div>
    </ShopProvider>
  );
}
