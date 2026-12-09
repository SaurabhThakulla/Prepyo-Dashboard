export const PAYMENT_ACCOUNT = {
  name: 'Saurabh Thakulla',
  phone: '9744711464',
};

export const PAYMENT_QR_INCLUDE_AMOUNT = false;

export interface PaymentMethod {
  id: string;
  label: string;
  gateway: string;
  buildQrPayload?: (amount: number) => string;
  qrImage?: string;
}

// UPI, for the INR plans (CDS and NCC). The QR carries the order's exact
// amount: its paise tell the backend which learner paid (billing/upi.go).
export const UPI_ID = '9373532312-2@axl';

export const UPI_METHOD: PaymentMethod = {
  id: 'upi',
  label: 'UPI',
  gateway: 'UPI',
  // The @ stays unencoded: some UPI apps reject %40 in the payee address.
  buildQrPayload: amount => `upi://pay?pa=${UPI_ID}&pn=Prepyo&am=${amount.toFixed(2)}&cu=INR&tn=Prepyo`,
};

export const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 'esewa',
    label: 'eSewa',
    gateway: 'ESEWA',
    buildQrPayload: amountNPR =>
      JSON.stringify(
        PAYMENT_QR_INCLUDE_AMOUNT
          ? { eSewa_id: PAYMENT_ACCOUNT.phone, name: PAYMENT_ACCOUNT.name, amount: String(amountNPR) }
          : { eSewa_id: PAYMENT_ACCOUNT.phone, name: PAYMENT_ACCOUNT.name },
      ),
    qrImage: '/images/payment-qr-esewa.png',
  },
  {
    id: 'khalti',
    label: 'Khalti',
    gateway: 'KHALTI',
    qrImage: '/images/payment-qr-khalti.png',
  },
];
