import { useEffect, useState } from 'react';
import BandraStreetStorefront from './storefront/BandraStreetStorefront';
import VendorApplications from './admin/VendorApplications';
import { getRoute, navigate } from './routes';
import { SignIn, SignOut } from './api/AccountForms';
import { useSession } from './api/useSession';

type PortalMode = 'storefront' | 'vendor' | 'admin';

export default function App() {
  const [route, setRoute] = useState(getRoute);
  useEffect(() => {
    const update = () => setRoute(getRoute());
    window.addEventListener('hashchange', update);
    update();
    return () => window.removeEventListener('hashchange', update);
  }, []);
  const portal: PortalMode = route === '/vendor' ? 'vendor' : route === '/admin' ? 'admin' : 'storefront';

  const [openApplication, setOpenApplication] = useState(false);
  const website = useSession('website');
  const vendor = useSession('vendor');
  const admin = useSession('admin');
  const panelSession = portal === 'vendor' ? vendor : admin;
  const panelTitle = portal === 'vendor' ? 'Vendor Portal' : 'Admin Dashboard';

  return (
    <div>
      {/* Unified Portal Switcher */}
      <div className="bg-brand-primary text-brand-white border-b border-brand-primary-hover px-4 py-1.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[10px] uppercase tracking-[0.14em]">
        <span className="text-brand-white font-semibold">Bandra Street Workspace</span>
        <div className="flex flex-wrap gap-1 sm:gap-2">
          {(['storefront', 'vendor', 'admin'] as PortalMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => {
                setOpenApplication(false);
                navigate(mode === 'storefront' ? '/' : '/' + mode);
              }}
              aria-current={portal === mode ? 'page' : undefined}
              className={`px-2 sm:px-3 py-1 border transition-colors ${
                portal === mode
                  ? 'bg-brand-primary text-brand-white border-brand-primary'
                  : 'border-brand-primary-hover text-brand-secondary hover:bg-brand-primary-hover hover:border-brand-primary-hover'
              }`}
            >
              {mode === 'storefront'
                ? 'Customer Storefront'
                : mode === 'vendor'
                ? 'Vendor Portal'
                : 'Admin Dashboard'}
            </button>
          ))}
        </div>
      </div>

      {portal === 'storefront' ? (
        <BandraStreetStorefront route={route} session={website} openApplication={openApplication} onCloseApplication={() => setOpenApplication(false)} />
      ) : panelSession.user ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-brand-surface border-b border-brand-border text-sm">
            <span>{panelSession.user.full_name} · {panelSession.user.email}</span>
            <SignOut session={panelSession} />
          </div>
          <main className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-5">
            <h1 className="font-serif text-3xl">{panelTitle}</h1>
            {portal === 'vendor' ? (
              <>
                <h2 className="font-serif text-xl">{vendor.user?.vendor_profile?.business_name}</h2>
                <p className="text-sm text-brand-primary">Application approved</p>
                <p className="text-sm text-brand-muted">Listings, inventory, fulfillment and payouts are currently unavailable.</p>
              </>
            ) : (
              <>
                <VendorApplications request={admin.request} initialStatus="pending" />
                <p className="text-sm text-brand-muted">Commerce management and sales reports are currently unavailable.</p>
              </>
            )}
          </main>
        </>
      ) : (
        <main className="min-h-screen bg-brand-bg text-brand-ink p-4">
          <div className="max-w-md mx-auto mt-12 bg-brand-surface border border-brand-border p-6 space-y-4">
            <h1 className="font-serif text-2xl">{panelTitle}</h1>
            <SignIn key={portal} session={panelSession} />
            {portal === 'vendor' && (
              <button className="underline" onClick={() => {
                setOpenApplication(true);
                navigate('/');
              }}>Apply to become a vendor</button>
            )}
          </div>
        </main>
      )}
    </div>
  );
}
