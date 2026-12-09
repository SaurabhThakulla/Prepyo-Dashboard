export const PAYMENT_ACCOUNT = {
  name: 'Saurabh Thakulla',
  phone: '9744711464',
};

export const PAYMENT_QR_INCLUDE_AMOUNT = false;

export interface PaymentMethod {
  id: string;
  label: string;
  short: string;
  gateway: string;
  accent: string;
  hint: string;
  buildQrPayload?: (amount: number) => string;
  qrImage?: string;
  /** The account to pay by hand, shown under the QR with a copy button. */
  payTo?: { id: string; name: string };
}

// UPI, for the INR plans (CDS and NCC). The QR carries the order's exact
// amount: its paise tell the backend which learner paid (billing/upi.go).
export const UPI_ID = '9373532312-2@axl';

export const UPI_METHOD: PaymentMethod = {
  id: 'upi',
  label: 'UPI',
  short: 'UPI',
  gateway: 'UPI',
  accent: '#5F259F',
  hint: 'Scan with any UPI app and pay the exact amount, paise included: they tell us the payment is yours.',
  // The @ stays unencoded: some UPI apps reject %40 in the payee address.
  buildQrPayload: amount => `upi://pay?pa=${UPI_ID}&pn=Prepyo&am=${amount.toFixed(2)}&cu=INR&tn=Prepyo`,
  payTo: { id: UPI_ID, name: '' },
};

export const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 'esewa',
    label: 'eSewa',
    short: 'eS',
    gateway: 'ESEWA',
    accent: '#60BB46',
    hint: 'Open eSewa → Scan QR → confirm the amount.',
    buildQrPayload: amountNPR =>
      JSON.stringify(
        PAYMENT_QR_INCLUDE_AMOUNT
          ? { eSewa_id: PAYMENT_ACCOUNT.phone, name: PAYMENT_ACCOUNT.name, amount: String(amountNPR) }
          : { eSewa_id: PAYMENT_ACCOUNT.phone, name: PAYMENT_ACCOUNT.name },
      ),
    qrImage: '/images/payment-qr-esewa.png',
    payTo: { id: PAYMENT_ACCOUNT.phone, name: PAYMENT_ACCOUNT.name },
  },
  {
    id: 'khalti',
    label: 'Khalti',
    short: 'Kh',
    gateway: 'KHALTI',
    accent: '#E5233D',
    hint: 'Open Khalti → Scan QR → confirm the amount.',
    qrImage: '/images/payment-qr-khalti.png',
  },
];
