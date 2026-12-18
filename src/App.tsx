import { useEffect, useState } from 'react';
import Storefront from './storefront/Storefront';
import VendorPortal from './portal/VendorPortal';
import AdminPortal from './portal/AdminPortal';
import { getRoute, navigate } from './routes';
import { SignIn } from './api/AccountForms';
import { useSession } from './api/useSession';
import { LogoMark } from './storefront/nav';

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
        portal === 'vendor' ? <VendorPortal session={vendor} /> : <AdminPortal session={admin} />
      ) : (
        <main className="min-h-screen p-4 text-brand-ink" style={{ background: 'linear-gradient(135deg,#0b2c24 0%,#12372d 38%,#f7f0e4 38%)' }}>
          <div className="max-w-md mx-auto mt-12 rounded-2xl bg-[#fffaf2] border border-[#eadfce] shadow-xl p-7 space-y-4">
            <div className="flex items-center gap-3"><LogoMark size={40} /><span className="font-serif-ed text-2xl font-semibold text-[#12372d]">BandraStreet</span></div>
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
