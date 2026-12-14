import { FormEvent, useEffect, useState } from 'react';
import { fieldClass, primaryButton, secondaryButton } from '../api/AccountForms';
import { ApiError, errorMessage, VendorApplication, VendorStatus } from '../api/client';
import { Session } from '../api/useSession';

interface VendorPage {
  data: VendorApplication[];
  current_page: number;
  last_page: number;
}

export default function VendorApplications({ request, initialStatus }: {
  request: Session['request'];
  initialStatus: VendorStatus | '';
}) {
  const [status, setStatus] = useState<VendorStatus | ''>(initialStatus);
  const [page, setPage] = useState(1);
  const [list, setList] = useState<VendorPage | null>(null);
  const [listError, setListError] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const [detail, setDetail] = useState<VendorApplication | null>(null);
  const [detailError, setDetailError] = useState('');
  const [reason, setReason] = useState('');
  const [rejecting, setRejecting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [actionError, setActionError] = useState('');
  const [revision, setRevision] = useState(0);
  const [detailRevision, setDetailRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const query = new URLSearchParams({ page: String(page) });
    if (status) query.set('status', status);
    setList(null);
    setListError('');
    request<VendorPage>(`/admin/vendors?${query}`, { signal: controller.signal })
      .then((result) => {
        if (controller.signal.aborted) return;
        if (!Array.isArray(result?.data) || !Number.isSafeInteger(result.last_page) || result.last_page < 1 ||
            result.data.some((vendor) => !vendor?.user)) {
          throw new Error('The API returned an invalid vendor list.');
        }
        if (page > result.last_page) setPage(result.last_page);
        else setList(result);
      })
      .catch((error) => {
        if (!controller.signal.aborted) setListError(errorMessage(error));
      });
    return () => controller.abort();
  }, [request, page, status, revision]);

  useEffect(() => {
    if (selected === null) return;
    const controller = new AbortController();
    request<VendorApplication>(`/admin/vendors/${selected}`, { signal: controller.signal })
      .then((result) => {
        if (!controller.signal.aborted) setDetail(result);
      })
      .catch((error) => {
        if (!controller.signal.aborted) setDetailError(errorMessage(error));
      });
    return () => controller.abort();
  }, [request, selected, detailRevision]);

  function select(id: number | null) {
    setSelected(id);
    setDetail(null);
    setDetailError('');
    setRejecting(false);
    setReason('');
    setActionError('');
    setMessage('');
  }

  async function decide(action: 'approve' | 'reject') {
    if (!detail || busy) return;
    if (action === 'reject' && !reason.trim()) {
      setActionError('Enter a rejection reason.');
      return;
    }
    setBusy(true);
    setActionError('');
    setMessage('');
    try {
      const result = await request<{ message: string; vendor: VendorApplication }>(
        `/admin/vendors/${detail.id}/${action}`, {
          method: 'PATCH',
          body: action === 'reject' ? { reason: reason.trim() } : undefined,
        },
      );
      setDetail({ ...detail, ...result.vendor, approver: undefined });
      setMessage(result.message);
      setRejecting(false);
      setReason('');
      setRevision((value) => value + 1);
      setDetailRevision((value) => value + 1);
    } catch (error) {
      setActionError(error instanceof ApiError ? error.fields.reason?.[0] || error.message : errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  function reject(event: FormEvent) {
    event.preventDefault();
    void decide('reject');
  }

  return (
    <section className="bg-brand-surface border border-brand-border p-4 sm:p-6 space-y-4 text-sm">
      <h2 className="font-serif text-2xl">Vendor applications</h2>
      <label className="block max-w-xs">
        Application status
        <select className={fieldClass} value={status} disabled={busy} onChange={(event) => {
          setStatus(event.target.value as VendorStatus | '');
          setPage(1);
          select(null);
        }}>
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </label>
      {listError && (
        <div>
          <p role="alert" className="text-red-700">{listError}</p>
          <button className={secondaryButton} onClick={() => setRevision((value) => value + 1)}>Retry list</button>
        </div>
      )}
      {!list && !listError && <p role="status">Loading vendors…</p>}
      {list && (
        <>
          {list.data.length === 0 ? <p>No vendors match this status.</p> : (
            <ul className="divide-y divide-brand-border">
              {list.data.map((vendor) => (
                <li key={vendor.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="font-semibold">{vendor.business_name}</p>
                    <p>{vendor.user.full_name} · {vendor.user.email} · {vendor.status}</p>
                  </div>
                  <button className={secondaryButton} disabled={busy} onClick={() => {
                    if (selected !== vendor.id) select(vendor.id);
                  }}>View {vendor.business_name}</button>
                </li>
              ))}
            </ul>
          )}
          {list.last_page > 1 && (
            <div className="flex items-center gap-3">
              <button className={secondaryButton} disabled={busy || page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
              <span>Page {list.current_page} of {list.last_page}</span>
              <button className={secondaryButton} disabled={busy || page >= list.last_page} onClick={() => setPage(page + 1)}>Next</button>
            </div>
          )}
        </>
      )}

      {selected !== null && (
        <section className="border border-brand-border p-4 space-y-3">
          <button className={secondaryButton} disabled={busy} onClick={() => select(null)}>Close details</button>
          {message && <p role="status">{message}</p>}
          {detailError && (
            <div>
              <p role="alert" className="text-red-700">{detailError}</p>
              <button className={secondaryButton} onClick={() => {
                setDetailError('');
                setDetailRevision((value) => value + 1);
              }}>Retry details</button>
            </div>
          )}
          {!detail && !detailError && <p role="status">Loading vendor details…</p>}
          {detail && (
            <>
              <h2 className="font-serif text-2xl">{detail.business_name}</h2>
              <dl className="grid grid-cols-2 gap-2">
                <dt>Status</dt><dd className="capitalize">{detail.status}</dd>
                <dt>Contact</dt><dd>{detail.user.full_name} · {detail.user.email}{detail.user.phone && ` · ${detail.user.phone}`}</dd>
                {detail.business_phone && <><dt>Business phone</dt><dd>{detail.business_phone}</dd></>}
                {detail.tax_number && <><dt>Tax number</dt><dd>{detail.tax_number}</dd></>}
                <dt>Address</dt><dd>{detail.address_line}, {detail.city}, {detail.state} {detail.postal_code}</dd>
                {detail.rejection_reason && <><dt>Rejection reason</dt><dd>{detail.rejection_reason}</dd></>}
                {detail.approved_at && <><dt>Approved</dt><dd>{new Date(detail.approved_at).toLocaleString()}{detail.approver && ` · ${detail.approver.full_name}`}</dd></>}
              </dl>
              {actionError && <p role="alert" className="text-red-700">{actionError}</p>}
              <div className="flex flex-wrap gap-2">
                {detail.status !== 'approved' && <button className={primaryButton} disabled={busy || rejecting} onClick={() => void decide('approve')}>Approve vendor</button>}
                {detail.status !== 'rejected' && !rejecting && <button className={secondaryButton} disabled={busy} onClick={() => {
                  setActionError('');
                  setRejecting(true);
                }}>Reject vendor</button>}
              </div>
              {rejecting && (
                <form className="space-y-2" onSubmit={reject}>
                  <label className="block">
                    Rejection reason
                    <textarea className={fieldClass} required maxLength={1000} disabled={busy} value={reason} onChange={(event) => setReason(event.target.value)} />
                  </label>
                  <div className="flex gap-2">
                    <button className={primaryButton} type="submit" disabled={busy}>Confirm rejection</button>
                    <button className={secondaryButton} type="button" disabled={busy} onClick={() => {
                      setRejecting(false);
                      setReason('');
                      setActionError('');
                    }}>Cancel</button>
                  </div>
                </form>
              )}
            </>
          )}
        </section>
      )}
    </section>
  );
}
