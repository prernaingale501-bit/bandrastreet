import React, { useState } from 'react';
import BandraStreetStorefront from './storefront/BandraStreetStorefront';
import VendorDashboard from './vendor/VendorDashboard';
import AdminDashboard from './admin/AdminDashboard';
import { SignIn, SignOut } from './api/AccountForms';
import { useSession } from './api/useSession';

type PortalMode = 'storefront' | 'vendor' | 'admin';

export default function App() {
  const [portal, setPortal] = useState<PortalMode>('storefront');

  const [openApplication, setOpenApplication] = useState(false);
  const website = useSession('website');
  const vendor = useSession('vendor');
  const admin = useSession('admin');
  const panelSession = portal === 'vendor' ? vendor : admin;
  const panelTitle = portal === 'vendor' ? 'Vendor Portal' : 'Admin Dashboard';

  return (
    <div>
      {/* Unified Portal Switcher */}
      <div className="bg-brand-primary text-brand-white border-b border-brand-primary-hover px-4 py-1.5 flex items-center justify-between text-[10px] uppercase tracking-[0.14em]">
        <span className="text-brand-white font-semibold">Bandra Street Workspace</span>
        <div className="flex gap-2">
          {(['storefront', 'vendor', 'admin'] as PortalMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => {
                setOpenApplication(false);
                setPortal(mode);
              }}
              className={`px-3 py-1 border transition-colors ${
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
        <BandraStreetStorefront session={website} openApplication={openApplication} onCloseApplication={() => setOpenApplication(false)} />
      ) : panelSession.user ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-brand-surface border-b border-brand-border text-sm">
            <span>{panelSession.user.full_name} · {panelSession.user.email}</span>
            <SignOut session={panelSession} />
          </div>
          <p className="px-4 py-2 bg-brand-bg text-brand-muted text-xs">
            {portal === 'vendor' ? 'Catalog, orders, and payouts are frontend previews.' : 'Vendor approvals use live data. Commerce tools use demo data.'}
          </p>
          {portal === 'vendor' && vendor.user?.vendor_profile && <VendorDashboard key={vendor.user.id} profile={vendor.user.vendor_profile} email={vendor.user.email} />}
          {portal === 'admin' && <AdminDashboard key={admin.user?.id} request={admin.request} />}
        </>
      ) : (
        <main className="min-h-screen bg-brand-bg text-brand-ink p-4">
          <div className="max-w-md mx-auto mt-12 bg-brand-surface border border-brand-border p-6 space-y-4">
            <h1 className="font-serif text-2xl">{panelTitle}</h1>
            <SignIn key={portal} session={panelSession} />
            {portal === 'vendor' && (
              <button className="underline" onClick={() => {
                setOpenApplication(true);
                setPortal('storefront');
              }}>Apply to become a vendor</button>
            )}
          </div>
        </main>
      )}
    </div>
  );
}
