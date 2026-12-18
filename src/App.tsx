import { useEffect, useState } from 'react';
import Storefront from './storefront/Storefront';
import VendorPortal from './portal/VendorPortal';
import AdminPortal from './portal/AdminPortal';
import { getRoute, navigate } from './routes';
import { SignIn } from './api/AccountForms';
import { useSession } from './api/useSession';
import './portal/panel.css';
import { Brand } from './storefront/nav';
import { COMPANY } from './company';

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
        <main className="panel-login min-h-screen p-4 text-brand-ink" style={{ background: 'linear-gradient(110deg,#0b2c24,#12372d) top/100% 220px no-repeat, #fffefc' }}>
          <div className="max-w-md mx-auto mt-12 rounded-2xl bg-white border border-[#eee9e2] shadow-[0_24px_50px_-12px_#0b2c2466] p-7 space-y-4">
            <div className="auth-brand"><Brand /></div>
            <h1 className="font-serif-ed text-4xl font-semibold text-[#12372d]">{panelTitle}</h1>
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
