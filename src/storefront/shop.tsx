import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { errorMessage } from '../api/client';
import { Cart, Product, toCart, list } from '../api/normalize';
import { Session } from '../api/useSession';

interface GuestLine { product_id: number; quantity: number; name: string; price: number; image: string | null; slug: string }
const GUEST_KEY = 'bandra-street-guest-cart';

const readGuest = (): GuestLine[] => {
  try {
    const v = JSON.parse(localStorage.getItem(GUEST_KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((l) => Number.isSafeInteger(l?.product_id) && l.quantity > 0) : [];
  } catch { return []; }
};
const writeGuest = (lines: GuestLine[]) => {
  try { localStorage.setItem(GUEST_KEY, JSON.stringify(lines)); } catch { /* storage unavailable */ }
};
const guestCart = (lines: GuestLine[]): Cart => ({
  lines: lines.map((l) => ({
    id: l.product_id, productId: l.product_id, name: l.name, image: l.image, price: l.price,
    quantity: l.quantity, lineTotal: l.price * l.quantity, slug: l.slug,
  })),
  summary: { subtotal: lines.reduce((s, l) => s + l.price * l.quantity, 0) },
  canCheckout: false, warnings: [],
});
const emptyCart: Cart = { lines: [], summary: {}, canCheckout: false, warnings: [] };

type Addable = Pick<Product, 'id' | 'name' | 'price' | 'image' | 'slug'>;

interface Shop {
  session: Session;
  cart: Cart;
  cartCount: number;
  cartBusy: boolean;
  addToCart: (p: Addable, qty?: number) => Promise<void>;
  setQuantity: (lineId: number, qty: number) => Promise<void>;
  clearCart: () => Promise<void>;
  removeLine: (lineId: number) => Promise<void>;
  refreshCart: () => Promise<void>;
  wishlistIds: Set<number>;
  toggleWishlist: (productId: number) => Promise<void>;
  forgetWishlist: (productId: number) => void;
  requireLogin: () => boolean;
  openAuth: (destination?: string) => void;
  openBag: () => void;
  notify: (text: string) => void;
}

const Ctx = createContext<Shop | null>(null);
export const useShop = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useShop outside provider');
  return v;
};

export function ShopProvider({ session, children, onAuth, onBag, notify }: {
  session: Session; children: ReactNode; onAuth: (destination?: string) => void; onBag: () => void; notify: (t: string) => void;
}) {
  const userId = session.user?.id;
  const [cart, setCart] = useState<Cart>(() => guestCart(readGuest()));
  const [cartBusy, setCartBusy] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<Set<number>>(new Set());
  const request = session.request;
  const lastUser = useRef<number | undefined>(undefined);

  const refreshCart = useCallback(async () => {
    if (!userId) { setCart(guestCart(readGuest())); return; }
    setCart(toCart(await request('/cart')));
  }, [userId, request]);

  // On sign-in: merge guest items once, then load server state. On sign-out: drop private data.
  useEffect(() => {
    if (lastUser.current === userId) return;
    lastUser.current = userId;
    if (!userId) {
      setWishlistIds(new Set());
      setCart(guestCart(readGuest()));
      return;
    }
    (async () => {
      try {
        const guest = readGuest();
        let next: Cart;
        if (guest.length) {
          next = toCart(await request('/cart/merge', {
            method: 'POST', body: { items: guest.map(({ product_id, quantity }) => ({ product_id, quantity })) },
          }));
          writeGuest([]);
          if (next.warnings.length) notify(next.warnings.join(' '));
        } else {
          next = toCart(await request('/cart'));
        }
        setCart(next);
        const ids = await request('/wishlist/ids');
        const arr = Array.isArray(ids) ? ids : list(ids);
        setWishlistIds(new Set(arr.map((x: any) => Number(typeof x === 'object' ? x.product_id ?? x.id : x))));
      } catch (e) {
        notify(errorMessage(e));
      }
    })();
  }, [userId, request, notify]);

  const run = useCallback(async (fn: () => Promise<void>) => {
    setCartBusy(true);
    try { await fn(); } catch (e) { notify(errorMessage(e)); } finally { setCartBusy(false); }
  }, [notify]);

  // Mutations return the cart in `data` per FRONTEND.md ("replace local cart state with the returned data");
  // if a mutation returns nothing usable, re-read the cart.
  const applyOrReload = async (res: any) => {
    if (res && typeof res === 'object' && res.data?.items) setCart(toCart(res));
    else setCart(toCart(await request('/cart')));
  };

  const addToCart: Shop['addToCart'] = (p, qty = 1) => run(async () => {
    if (!userId) {
      const lines = readGuest();
      const found = lines.find((l) => l.product_id === p.id);
      if (found) found.quantity += qty;
      else lines.push({ product_id: p.id, quantity: qty, name: p.name, price: p.price, image: p.image, slug: p.slug });
      writeGuest(lines); setCart(guestCart(lines));
    } else {
      await applyOrReload(await request('/cart/items', { method: 'POST', body: { product_id: p.id, quantity: qty } }));
    }
    notify(`Added ${p.name} to your bag`);
    onBag();
  });

  const setQuantity: Shop['setQuantity'] = (id, qty) => run(async () => {
    if (qty < 1) return removeLineInner(id);
    if (!userId) {
      const lines = readGuest().map((l) => l.product_id === id ? { ...l, quantity: qty } : l);
      writeGuest(lines); setCart(guestCart(lines)); return;
    }
    await applyOrReload(await request(`/cart/items/${id}`, { method: 'PUT', body: { quantity: qty } }));
  });

  const removeLineInner = async (id: number) => {
    if (!userId) {
      const lines = readGuest().filter((l) => l.product_id !== id);
      writeGuest(lines); setCart(guestCart(lines)); return;
    }
    await applyOrReload(await request(`/cart/items/${id}`, { method: 'DELETE' }));
  };
  const removeLine: Shop['removeLine'] = (id) => run(() => removeLineInner(id));

  const toggleWishlist: Shop['toggleWishlist'] = async (productId) => {
    if (!userId) { notify('Sign in to save items to your wishlist.'); onAuth(); return; }
    const has = wishlistIds.has(productId);
    try {
      if (has) await request(`/wishlist/${productId}`, { method: 'DELETE' });
      else await request('/wishlist', { method: 'POST', body: { product_id: productId } });
      setWishlistIds((cur) => { const n = new Set(cur); if (has) n.delete(productId); else n.add(productId); return n; });
      notify(has ? 'Removed from wishlist' : 'Saved to wishlist');
    } catch (e) { notify(errorMessage(e)); }
  };

  const value = useMemo<Shop>(() => ({
    session, cart: userId || cart.lines.length ? cart : emptyCart,
    cartCount: cart.lines.reduce((s, l) => s + l.quantity, 0), cartBusy,
    clearCart: () => run(async () => {
      if (userId) await applyOrReload(await request('/cart', { method: 'DELETE' }));
      else { writeGuest([]); setCart(guestCart([])); }
    }),
    addToCart, setQuantity, removeLine, refreshCart, wishlistIds, toggleWishlist,
    forgetWishlist: (id: number) => setWishlistIds((cur) => { const n = new Set(cur); n.delete(id); return n; }),
    requireLogin: () => { if (userId) return true; onAuth(); return false; },
    openAuth: onAuth, openBag: onBag, notify,
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [session, cart, cartBusy, wishlistIds, userId, refreshCart, onAuth]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
