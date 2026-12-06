import { Printer, ShieldCheck, X } from 'lucide-react';

export default function WalletReceiptModal({ receiptData, onClose }) {
  if (!receiptData || !receiptData.booking) return null;

  const { booking, transaction } = receiptData;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/40 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-lg rounded-xl border border-stone-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
          <div>
            <p className="font-display text-lg font-bold text-stone-900">
              Sahulat Payment Receipt
            </p>
            <p className="font-mono text-xs text-stone-500 tabular-nums">
              {booking.receiptNumber || transaction?.receiptNumber || 'Pending Settlement'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-stone-500 hover:bg-stone-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <div className="flex items-center justify-between rounded-lg border border-mauve-200 bg-mauve-50 px-4 py-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-stone-900">
              <ShieldCheck className="h-4 w-4" />
              <span>Paid via Sahulat Wallet</span>
            </div>
            <span className="font-mono text-base font-bold text-stone-900 tabular-nums">
              PKR {Number(booking.amount).toLocaleString()}
            </span>
          </div>

          <dl className="divide-y divide-stone-100 text-xs">
            <div className="flex justify-between py-2.5">
              <dt className="text-stone-500">Booking Tracking ID</dt>
              <dd className="font-mono font-semibold text-stone-900 tabular-nums">
                {booking.trackingNumber}
              </dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-stone-500">Service</dt>
              <dd className="font-medium text-stone-900 text-right">
                {booking.serviceTitle}
              </dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-stone-500">Service Location</dt>
              <dd className="text-stone-800 text-right">
                {booking.area}, {booking.city}
              </dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-stone-500">Assigned Professional</dt>
              <dd className="text-stone-800 text-right">
                {booking.providerProfile?.businessName || 'Sahulat Verified Partner'}
              </dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-stone-500">Paid At</dt>
              <dd className="font-mono text-stone-800 tabular-nums">
                {booking.paidAt
                  ? new Date(booking.paidAt).toLocaleString('en-PK', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })
                  : 'Just now'}
              </dd>
            </div>
            {transaction?.idempotencyKey && (
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-stone-500 shrink-0">Idempotency Key</dt>
                <dd className="font-mono text-[11px] text-stone-600 truncate">
                  {transaction.idempotencyKey}
                </dd>
              </div>
            )}
          </dl>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-stone-200 px-6 py-4">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 px-4 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print Receipt</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-mauve-200 px-4 py-2 text-xs font-semibold text-stone-900 hover:bg-mauve-300"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
