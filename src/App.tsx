import { useEffect, useState } from 'react';
import Storefront from './storefront/Storefront';
import VendorPortal from './portal/VendorPortal';
import AdminPortal from './portal/AdminPortal';
import { getRoute, navigate } from './routes';
import { SignIn, SignOut } from './api/AccountForms';
import { useSession } from './api/useSession';

type PortalMode = 'storefront' | 'vendor' | 'admin';

export default function App() {
  const [route, setRoute] = useState(getRoute);
  useEffect(() => {
    const update = () => setRoute(getRoute());
    const events = ['hashchange', 'popstate', 'routechange'];
    events.forEach(event => window.addEventListener(event, update));
    update();
    return () => events.forEach(event => window.removeEventListener(event, update));
  }, []);
  const [path] = route.split('?');
  const portal: PortalMode = path === '/vendor' ? 'vendor' : path === '/admin' ? 'admin' : 'storefront';

  const [openApplication, setOpenApplication] = useState(false);
  const website = useSession('website');
  const vendor = useSession('vendor');
  const admin = useSession('admin');
  const panelSession = portal === 'vendor' ? vendor : admin;
  const panelTitle = portal === 'vendor' ? 'Vendor Portal' : 'Admin Dashboard';

  return (
    <div>
      {portal === 'storefront' ? (
        <Storefront route={route} session={website} openApplication={openApplication} onCloseApplication={() => setOpenApplication(false)} />
      ) : panelSession.user ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-brand-surface border-b border-brand-border text-sm">
            <span>{panelSession.user.full_name} · {panelSession.user.email}</span>
            <SignOut session={panelSession} />
          </div>
          <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-5">
            <h1 className="font-serif text-3xl">{panelTitle}</h1>
            {portal === 'vendor' ? (
              <>
                <h2 className="font-serif text-xl">{vendor.user?.vendor_profile?.business_name}</h2>
                <VendorPortal session={vendor} />
              </>
            ) : (
              <AdminPortal session={admin} />
            )}
          </main>
        </>
      ) : (
        <main className="min-h-screen bg-brand-bg text-brand-ink p-4">
          <div className="max-w-md mx-auto mt-12 bg-brand-surface border border-brand-border p-6 space-y-4">
            <h1 className="font-serif text-2xl">{panelTitle}</h1>
            <button className="text-sm underline" onClick={() => navigate('/')}>Back to store</button>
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
