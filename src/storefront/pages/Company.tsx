import { COMPANY, companyAddress } from '../../company';
import { card, eyebrow } from '../../ui';

export function CompanyDetails({ compact = false }: { compact?: boolean }) {
  return (
    <address className={`not-italic text-[12px] leading-relaxed text-brand-muted ${compact ? '' : 'space-y-1'}`}>
      <p className="text-brand-ink font-semibold">{COMPANY.legalName}</p>
      <p>{companyAddress()}</p>
      <p>GSTIN: <span className="text-brand-ink tracking-wider">{COMPANY.gstin}</span></p>
    </address>
  );
}

export default function Company() {
  const rows: [string, string][] = [
    ['Legal name', COMPANY.legalName],
    ['Constitution of business', COMPANY.constitution],
    ['GSTIN', COMPANY.gstin],
    ['Type of GST registration', COMPANY.registrationType],
    ['GST registration valid from', COMPANY.gstValidFrom],
    ['Principal place of business', companyAddress()],
  ];
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-8 py-10 space-y-6">
      <h1 className="font-serif-ed text-4xl font-light">Company & tax information</h1>
      <p className="text-sm text-brand-muted">{COMPANY.legalName} operates this marketplace. Independent sellers fulfil orders. Tax invoices include the details below.</p>
      <dl className={card + ' divide-y divide-brand-border'}>
        {rows.map(([k, v]) => (
          <div key={k} className="py-3 grid sm:grid-cols-3 gap-1 text-sm"><dt className={eyebrow}>{k}</dt><dd className="sm:col-span-2">{v}</dd></div>
        ))}
      </dl>
    </div>
  );
}
