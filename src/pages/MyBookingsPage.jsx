import {
  CreditCard,
  PlusCircle,
  Receipt,
  RefreshCw,
  ShieldCheck,
  Wallet,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import BookingTimeline from '../components/BookingTimeline.jsx';
import WalletReceiptModal from '../components/WalletReceiptModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useRealtime } from '../context/RealtimeContext.jsx';
import api from '../services/api.js';

export default function MyBookingsPage() {
  const { user, updateWalletBalance } = useAuth();
  const { isPolling, subscribeBookingUpdates } = useRealtime();
  const [searchParams] = useSearchParams();
  const highlightedTracking = searchParams.get('highlight') || '';

  const [bookings, setBookings] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [walletBalance, setWalletBalance] = useState(user?.walletBalance ?? 0);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [payingId, setPayingId] = useState(null);
  const [topUpAmount, setTopUpAmount] = useState(5000);
  const [toppingUp, setToppingUp] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [receiptData, setReceiptData] = useState(null);

  // Store deterministic idempotency keys per booking payment attempt to protect retries
  const paymentKeysRef = useRef({});

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [bookingsRes, walletRes] = await Promise.all([
        api.get('/bookings'),
        api.get('/wallet'),
      ]);
      setBookings(bookingsRes.data.bookings || []);
      setWalletBalance(walletRes.data.walletBalance ?? 0);
      setTransactions(walletRes.data.transactions || []);
      updateWalletBalance(walletRes.data.walletBalance ?? 0);
    } catch {
      setFeedback('Could not load your bookings or wallet.');
    } finally {
      setLoading(false);
    }
  }, [updateWalletBalance]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Live booking status updates are delivered by adaptive polling.
  useEffect(() => {
    return subscribeBookingUpdates((updatedBooking) => {
      setBookings((prev) => {
        const idx = prev.findIndex((b) => b._id === updatedBooking._id);
        if (idx === -1) return [updatedBooking, ...prev];
        const next = [...prev];
        next[idx] = updatedBooking;
        return next;
      });
    });
  }, [subscribeBookingUpdates]);

  const handlePayWithWallet = async (booking) => {
    setFeedback('');
    setPayingId(booking._id);
    if (!paymentKeysRef.current[booking._id]) {
      paymentKeysRef.current[booking._id] = `pay_${booking.trackingNumber}_${Date.now()}`;
    }
    const idempotencyKey = paymentKeysRef.current[booking._id];

    try {
      const { data } = await api.post(
        `/wallet/pay/${booking._id}`,
        { idempotencyKey },
        { headers: { 'Idempotency-Key': idempotencyKey } }
      );
      setWalletBalance(data.walletBalance);
      updateWalletBalance(data.walletBalance);
      setBookings((prev) =>
        prev.map((b) => (b._id === booking._id ? data.booking : b))
      );
      const walletRes = await api.get('/wallet');
      setTransactions(walletRes.data.transactions || []);
      setReceiptData({ booking: data.booking, transaction: data.transaction });
    } catch (err) {
      setFeedback(err.response?.data?.error || 'Wallet payment failed.');
    } finally {
      setPayingId(null);
    }
  };

  const handleViewReceipt = async (bookingId) => {
    try {
      const { data } = await api.get(`/wallet/receipt/${bookingId}`);
      setReceiptData(data);
    } catch {
      setFeedback('Unable to load receipt.');
    }
  };

  const handleTopUp = async () => {
    setToppingUp(true);
    setFeedback('');
    const key = `topup_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    try {
      const { data } = await api.post(
        '/wallet/topup',
        { amount: Number(topUpAmount), idempotencyKey: key },
        { headers: { 'Idempotency-Key': key } }
      );
      setWalletBalance(data.walletBalance);
      updateWalletBalance(data.walletBalance);
      const walletRes = await api.get('/wallet');
      setTransactions(walletRes.data.transactions || []);
      setFeedback(`Added PKR ${Number(topUpAmount).toLocaleString()} to your Sahulat Wallet.`);
    } catch (err) {
      setFeedback(err.response?.data?.error || 'Top-up failed.');
    } finally {
      setToppingUp(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    setFeedback('');
    try {
      const { data } = await api.patch(`/bookings/${bookingId}/status`, {
        status: 'Cancelled',
        note: 'Cancelled by customer',
      });
      setBookings((prev) =>
        prev.map((b) => (b._id === bookingId ? data.booking : b))
      );
    } catch (err) {
      setFeedback(err.response?.data?.error || 'Unable to cancel booking.');
    }
  };

  const filteredBookings =
    statusFilter === 'All'
      ? bookings
      : bookings.filter((b) => b.status === statusFilter);

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#3E2723]">
            My Bookings &amp; Sahulat Wallet
          </h1>
          <p className="mt-1 text-xs text-stone-600 flex items-center gap-2">
            <span>Real-time tracking for your active home and health service requests</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5 font-medium text-stone-700">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isPolling ? 'bg-green-600' : 'bg-amber-600'
                }`}
              />
              {isPolling ? 'Polling active' : 'Reconnecting...'}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </button>
          <Link
            to="/book"
            className="rounded-lg bg-mauve-200 px-4 py-2 text-xs font-semibold text-stone-900 hover:bg-mauve-300 whitespace-nowrap"
          >
            New Booking
          </Link>
        </div>
      </div>

      {feedback && (
        <div className="mt-6 rounded-xl border border-stone-200 bg-white px-4 py-3 text-xs font-medium text-stone-800">
          {feedback}
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Bookings Feed */}
        <section className="space-y-5 lg:col-span-8">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-stone-200/70 p-1 w-fit">
            {['All', 'Requested', 'Accepted', 'On the way', 'In Progress', 'Completed', 'Cancelled'].map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    statusFilter === st
                      ? 'bg-white text-stone-900 shadow-sm'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {st}
                </button>
              )
            )}
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2].map((n) => (
                <div key={n} className="h-44 animate-pulse rounded-xl border border-stone-200 bg-white" />
              ))}
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="rounded-xl border border-stone-200 bg-white p-12 text-center">
              <p className="text-sm font-semibold text-stone-800">
                No bookings found in this view
              </p>
              <p className="mt-1 text-xs text-stone-500">
                Book an AC technician, electrician, cleaner, or nurse to see live tracking here.
              </p>
              <Link
                to="/book"
                className="mt-4 inline-block rounded-lg bg-mauve-200 px-4 py-2 text-xs font-semibold text-stone-900"
              >
                Book a Service
              </Link>
            </div>
          ) : (
            filteredBookings.map((booking) => {
              const canCancel = ['Requested', 'Accepted', 'On the way'].includes(booking.status);
              const isHighlighted = highlightedTracking === booking.trackingNumber;
              return (
                <article
                  key={booking._id}
                  className={`rounded-xl border bg-white p-6 ${
                    isHighlighted ? 'border-mauve-700 ring-1 ring-mauve-700' : 'border-stone-200'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-100 pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                        <span className="font-mono font-semibold text-stone-900 tabular-nums">
                          {booking.trackingNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{booking.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {booking.area}, {booking.city}
                        </span>
                      </div>
                      <h2 className="mt-1.5 font-display text-lg font-bold text-[#3E2723]">
                        {booking.serviceTitle}
                      </h2>
                      <p className="mt-1 text-xs text-stone-600">
                        Scheduled: {booking.scheduledDate} · {booking.scheduledSlot}
                      </p>
                      {booking.providerProfile && (
                        <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-stone-900">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          <span>
                            {booking.providerProfile.businessName}
                            {booking.providerProfile.verified ? ' (Verified)' : ''}
                          </span>
                        </p>
                      )}
                    </div>

                    <div className="text-right">
                      <span className="font-mono text-base font-bold text-stone-900 tabular-nums block">
                        PKR {Number(booking.amount).toLocaleString()}
                      </span>
                      <span
                        className={`mt-1 inline-block text-xs font-semibold ${
                          booking.paymentStatus === 'Paid'
                            ? 'text-stone-900'
                            : 'text-amber-800'
                        }`}
                      >
                        {booking.paymentStatus === 'Paid'
                          ? `Paid · ${booking.receiptNumber}`
                          : `${booking.paymentMethod} · Unpaid`}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <BookingTimeline
                      status={booking.status}
                      statusHistory={booking.statusHistory}
                    />
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-end gap-3 border-t border-stone-100 pt-4">
                    {booking.paymentStatus === 'Paid' ? (
                      <button
                        type="button"
                        onClick={() => handleViewReceipt(booking._id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-[#FAF9F6] px-3.5 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100"
                      >
                        <Receipt className="h-3.5 w-3.5" />
                        <span>View Receipt</span>
                      </button>
                    ) : (
                      booking.status !== 'Cancelled' && (
                        <button
                          type="button"
                          disabled={payingId === booking._id}
                          onClick={() => handlePayWithWallet(booking)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-mauve-200 px-4 py-2 text-xs font-semibold text-stone-900 hover:bg-mauve-300 disabled:opacity-60"
                        >
                          <CreditCard className="h-3.5 w-3.5" />
                          <span>
                            {payingId === booking._id
                              ? 'Processing...'
                              : 'Pay with Sahulat Wallet'}
                          </span>
                        </button>
                      )
                    )}

                    {canCancel && (
                      <button
                        type="button"
                        onClick={() => handleCancelBooking(booking._id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Cancel Booking</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </section>

        {/* Simulated Sahulat Wallet Sidebar */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-stone-900">
                <Wallet className="h-4 w-4" />
                <span>Sahulat Wallet</span>
              </div>
              <span className="text-[11px] text-stone-500">Idempotent Ledger</span>
            </div>

            <p className="mt-3 font-mono text-3xl font-bold text-stone-900 tabular-nums">
              PKR {Number(walletBalance).toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-stone-500">
              Protected against duplicate charges on network retries.
            </p>

            <div className="mt-5 flex items-center gap-2 border-t border-stone-100 pt-4">
              <select
                aria-label="Select top-up amount"
                value={topUpAmount}
                onChange={(e) => setTopUpAmount(Number(e.target.value))}
                className="h-9 flex-1 rounded-lg border border-stone-300 bg-white px-2.5 font-mono text-xs tabular-nums"
              >
                <option value={2000}>PKR 2,000</option>
                <option value={5000}>PKR 5,000</option>
                <option value={10000}>PKR 10,000</option>
              </select>
              <button
                type="button"
                disabled={toppingUp}
                onClick={handleTopUp}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-stone-900 px-3.5 text-xs font-semibold text-white hover:bg-stone-800 disabled:opacity-60 whitespace-nowrap"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                <span>{toppingUp ? 'Adding...' : 'Add Funds'}</span>
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="font-display text-sm font-bold text-[#3E2723]">
              Recent Wallet Activity
            </h2>
            {transactions.length === 0 ? (
              <p className="mt-3 text-xs text-stone-500">
                No wallet transactions yet. Pay for a booking or top up funds to generate receipts.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-stone-100">
                {transactions.slice(0, 6).map((tx) => (
                  <div key={tx._id} className="py-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-stone-900 truncate">
                        {tx.description}
                      </span>
                      <span
                        className={`font-mono font-semibold tabular-nums shrink-0 ${
                          tx.type === 'TopUp' ? 'text-stone-900' : 'text-stone-900'
                        }`}
                      >
                        {tx.type === 'TopUp' ? '+' : '-'}PKR {Number(tx.amount).toLocaleString()}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between font-mono text-[11px] text-stone-400 tabular-nums">
                      <span>{tx.receiptNumber}</span>
                      <span>Bal: PKR {Number(tx.balanceAfter).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>

      <WalletReceiptModal
        receiptData={receiptData}
        onClose={() => setReceiptData(null)}
      />
    </main>
  );
}
