import {
  Bell, ChevronDown, FileSpreadsheet, FolderTree, LayoutDashboard, LogOut, Menu, Package, RotateCcw, Search,
  Settings, ShoppingCart, Sparkles, Star, Store, Ticket, User, Users, X,
} from 'lucide-react';
import { ReactNode, useEffect, useState } from 'react';
import { Session } from '../api/useSession';
import { navigate } from '../routes';
import { COMPANY } from '../company';
import { Brand } from '../storefront/nav';
import './panel.css';

const ICONS: Record<string, ReactNode> = {
  dashboard: <LayoutDashboard />, profile: <User />, vendors: <Store />, products: <Package />, categories: <FolderTree />,
  coupons: <Ticket />, customers: <Users />, orders: <ShoppingCart />, returns: <RotateCcw />, reviews: <Star />,
  reports: <FileSpreadsheet />, settings: <Sparkles />,
};

export function initials(name?: string) {
  return (name ?? 'A').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]?.toUpperCase()).join('') || 'A';
}

/** Sidebar + top bar used by both the admin and vendor panels. */
export default function PanelShell({ session, tabs, active, onChange, role, subtitle, children }: {
  session: Session; tabs: [string, string][]; active: string; onChange: (k: string) => void;
  role: 'Admin' | 'Vendor'; subtitle?: string; children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [term, setTerm] = useState('');
  const name = session.user?.full_name ?? role;
  const current = tabs.find(([k]) => k === active)?.[1] ?? '';

  useEffect(() => { document.title = `${role} · ${COMPANY.legalName}`; }, [role]);

  const pick = (k: string) => { onChange(k); setOpen(false); window.scrollTo({ top: 0 }); };
  const search = (e: React.FormEvent) => {
    e.preventDefault();
    const t = term.trim().toLowerCase();
    if (!t) return;
    const hit = tabs.find(([k, l]) => l.toLowerCase().includes(t) || k.includes(t));
    if (hit) { pick(hit[0]); setTerm(''); }
  };

  const links = (
    <>
      {tabs.map(([k, l]) => (
        <button key={k} aria-current={active === k ? 'page' : undefined} className={active === k ? 'on' : ''} onClick={() => pick(k)}>
          {ICONS[k] ?? <Settings />}<span>{l}</span>
        </button>
      ))}
      <button onClick={() => navigate('/')}><Store /><span>View store</span></button>
      <button disabled={session.loggingOut} onClick={() => void session.logout()}><LogOut /><span>{session.loggingOut ? 'Signing out…' : 'Logout'}</span></button>
    </>
  );

  return (
    <div className="panel-shell">
      <header className="ps-head">
        <div className="ps-head-row">
          <button className="ps-burger" aria-label="Open menu" onClick={() => setOpen(true)}><Menu size={22} /></button>
          <button className="ps-brand" aria-label="Go to store" onClick={() => navigate('/')}><Brand /></button>
          <form onSubmit={search} className="ps-search">
            <Search size={17} />
            <input aria-label="Jump to section" placeholder={`Search ${role.toLowerCase()} sections…`} value={term} onChange={e => setTerm(e.target.value)} />
          </form>
          <div className="ps-actions">
            <button className="ps-icon" aria-label="Notifications" onClick={() => tabs.some(([k]) => k === 'returns') ? pick('returns') : pick('orders')}><Bell size={20} /></button>
            <div className="ps-user">
              <button onClick={() => setMenu(v => !v)} aria-expanded={menu} aria-haspopup="menu">
                <span className="ps-avatar">{initials(name)}</span>
                <span className="ps-uname">{role}</span><ChevronDown size={15} />
              </button>
              {menu && <div className="ps-pop" role="menu" onMouseLeave={() => setMenu(false)}>
                <p><b>{name}</b><br />{session.user?.email}</p>
                <button role="menuitem" onClick={() => { setMenu(false); pick('profile'); }}>Profile</button>
                <button role="menuitem" onClick={() => navigate('/')}>View store</button>
                <button role="menuitem" disabled={session.loggingOut} onClick={() => void session.logout()}>Sign out</button>
              </div>}
            </div>
          </div>
        </div>
        <nav className="ps-nav" aria-label={`${role} sections`}>
          <div className="ps-nav-in">
            {tabs.map(([k, l]) => (
              <button key={k} aria-current={active === k ? 'page' : undefined} className={active === k ? 'on' : ''} onClick={() => pick(k)}>{l}</button>
            ))}
            <button className="ps-store" onClick={() => navigate('/')}><Store size={15} />View store</button>
          </div>
        </nav>
      </header>

      {open && <div className="ps-drawer" onClick={() => setOpen(false)}>
        <aside className="ps-sheet" onClick={e => e.stopPropagation()}>
          <button className="ps-close" aria-label="Close menu" onClick={() => setOpen(false)}><X size={20} /></button>
          <div className="ps-brand"><Brand /></div>
          <div className="menu-links">{links}</div>
        </aside>
      </div>}

      <main className="ps-content">
        <div className="ps-crumb">{role} <span>›</span> <b>{current}</b>{subtitle ? <em> · {subtitle}</em> : null}</div>
        {session.error && <p role="alert" className="text-red-700 text-sm mb-3">{session.error}</p>}
        {children}
      </main>
    </div>
  );
}
