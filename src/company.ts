// Registered business details, taken from the GST Registration Certificate (Form GST REG-06)
// issued 12/12/2026. Update here and every page, footer and checkout notice follows.
export const COMPANY = {
  legalName: 'FAUIEX TECHNOLOGIES PRIVATE LIMITED',
  constitution: 'Private Limited Company',
  gstin: '27AAFCF7355P1ZX',
  registrationType: 'Regular',
  gstValidFrom: '12/12/2026',
  address: {
    line1: 'Office No. 303, Devavrata Premises CSL',
    city: 'Navi Mumbai',
    district: 'Thane',
    state: 'Maharashtra',
    pin: '400703',
  },
} as const;

export const companyAddress = () => {
  const a = COMPANY.address;
  return `${a.line1}, ${a.city}, ${a.district}, ${a.state} ${a.pin}`;
};
