import {
  CheckCircle2,
  ExternalLink,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { Fragment, useCallback, useEffect, useState } from 'react';
import BookingTimeline from '../components/BookingTimeline.jsx';
import { useRealtime } from '../context/RealtimeContext.jsx';
import { BOOKING_STATUSES } from '../utils/constants.js';
import api from '../services/api.js';

export default function AdminDashboardPage() {
  const { subscribeBookingUpdates } = useRealtime();
  const [activeTab, setActiveTab] = useState('bookings'); // 'bookings' | 'providers'

  const [bookings, setBookings] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [areaFilter, setAreaFilter] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [expandedBookingId, setExpandedBookingId] = useState(null);

  const [rejectTargetId, setRejectTargetId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [bookingsRes, providersRes] = await Promise.all([
        api.get('/bookings', {
          params: {
            search,
            status: statusFilter,
            category: categoryFilter,
            area: areaFilter,
            sortBy,
          },
        }),
        api.get('/providers/admin/all'),
      ]);
      setBookings(bookingsRes.data.bookings || []);
      setMetrics(bookingsRes.data.metrics || null);
      setProviders(providersRes.data.providers || []);
    } catch {
      setActionMsg('Failed to load Admin dashboard data.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, categoryFilter, areaFilter, sortBy]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  useEffect(() => {
    return subscribeBookingUpdates(() => {
      loadAdminData();
    });
  }, [subscribeBookingUpdates, loadAdminData]);

  const handleReviewProvider = async (providerId, action) => {
    setActionMsg('');
    try {
      const payload =
        action === 'reject'
          ? { action: 'reject', rejectionReason: rejectReason || 'Incomplete documentation' }
          : { action: 'verify' };

      await api.patch(`/providers/admin/${providerId}/verify`, payload);
      setRejectTargetId(null);
      setRejectReason('');
      setActionMsg(
        action === 'verify'
          ? 'Provider Verified badge activated.'
          : 'Provider application rejected.'
      );
      loadAdminData();
    } catch (err) {
      setActionMsg(err.response?.data?.error || 'Review action failed.');
    }
  };

  const uniqueCategories = Array.from(
    new Set(bookings.map((b) => b.category).filter(Boolean))
  );
  const uniqueAreas = Array.from(
    new Set(bookings.map((b) => b.area).filter(Boolean))
  );
  const pendingProvidersCount = providers.filter(
    (p) => p.verificationStatus === 'Pending'
  ).length;

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#3E2723]">
            Sahulat Admin Operations Console
          </h1>
          <p className="mt-1 text-xs text-stone-600">
            Monitor booking lifecycle analytics, simulated Sahulat Wallet revenue, and provider CNIC verifications.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-stone-200/70 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('bookings')}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'bookings'
                ? 'bg-white text-stone-900 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Bookings &amp; Revenue
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('providers')}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'providers'
                ? 'bg-white text-stone-900 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Provider Verifications ({pendingProvidersCount} pending)
          </button>
        </div>
      </div>

      {actionMsg && (
        <div className="mt-5 rounded-xl border border-mauve-200 bg-mauve-50 px-4 py-3 text-xs font-medium text-stone-900">
          {actionMsg}
        </div>
      )}

      {/* Simulated Revenue & Operations KPI Strip */}
      {metrics && (
        <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <p className="text-xs text-stone-500">Gross Booking Volume</p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-stone-900 tabular-nums">
              PKR {Number(metrics.grossVolume).toLocaleString()}
            </p>
            <p className="mt-1 text-[11px] text-stone-500">
              Across {metrics.totalBookings} total bookings
            </p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <p className="text-xs text-stone-500">Wallet Settled Revenue</p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-stone-900 tabular-nums">
              PKR {Number(metrics.settledRevenue).toLocaleString()}
            </p>
            <p className="mt-1 text-[11px] text-stone-500">
              Simulated platform fee (15%): PKR {Number(metrics.platformFeeSimulated).toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <p className="text-xs text-stone-500">Active &amp; Completed</p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-stone-900 tabular-nums">
              {metrics.activeCount} / {metrics.completedCount}
            </p>
            <p className="mt-1 text-[11px] text-stone-500">
              In-flight jobs vs completed
            </p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <p className="text-xs text-stone-500">Provider Queue</p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-stone-900 tabular-nums">
              {pendingProvidersCount} Pending
            </p>
            <p className="mt-1 text-[11px] text-stone-500">
              {providers.filter((p) => p.verified).length} verified pros active
            </p>
          </div>
        </section>
      )}

      {activeTab === 'bookings' ? (
        <section className="mt-8 space-y-5">
          {/* Search, Filter & Sort Toolbar */}
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-stone-200 bg-white p-4 md:grid-cols-5">
            <div className="relative md:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search SH-2026-XXXX, customer, area..."
                className="h-9 w-full rounded-lg border border-stone-300 pl-9 pr-3 text-xs focus:border-mauve-800 focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 rounded-lg border border-stone-300 bg-white px-2.5 text-xs"
            >
              <option value="">All Statuses</option>
              {BOOKING_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-9 rounded-lg border border-stone-300 bg-white px-2.5 text-xs"
            >
              <option value="">All Categories</option>
              {uniqueCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <div className="flex gap-2">
              <select
                aria-label="Filter by area"
                value={areaFilter}
                onChange={(e) => setAreaFilter(e.target.value)}
                className="h-9 flex-1 rounded-lg border border-stone-300 bg-white px-2 text-xs"
              >
                <option value="">All Areas</option>
                {uniqueAreas.map((ar) => (
                  <option key={ar} value={ar}>
                    {ar}
                  </option>
                ))}
              </select>
              <select
                aria-label="Sort bookings"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-9 flex-1 rounded-lg border border-stone-300 bg-white px-2 text-xs"
              >
                <option value="newest">Sort: Newest</option>
                <option value="status">Sort: Status</option>
                <option value="category">Sort: Category</option>
                <option value="area">Sort: Area</option>
                <option value="amount_desc">Sort: Amount</option>
              </select>
            </div>
          </div>

          {/* Bookings Data Table */}
          <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-stone-200 bg-[#FAF9F6] text-stone-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Tracking ID</th>
                    <th className="px-4 py-3 font-semibold">Service &amp; Category</th>
                    <th className="px-4 py-3 font-semibold">Area / City</th>
                    <th className="px-4 py-3 font-semibold">Customer</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold text-right">Amount</th>
                    <th className="px-4 py-3 font-semibold text-right">Log</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-stone-500">
                        Loading bookings...
                      </td>
                    </tr>
                  ) : bookings.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-stone-500">
                        No bookings match the current filters.
                      </td>
                    </tr>
                  ) : (
                    bookings.map((b) => {
                      const expanded = expandedBookingId === b._id;
                      return (
                        <Fragment key={b._id}>
                          <tr className="hover:bg-stone-50/70">
                            <td className="px-4 py-3 font-mono font-semibold text-stone-900 tabular-nums whitespace-nowrap">
                              {b.trackingNumber}
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-medium text-stone-900">{b.serviceTitle}</div>
                              <div className="text-[11px] text-stone-500">{b.category}</div>
                            </td>
                            <td className="px-4 py-3 text-stone-700 whitespace-nowrap">
                              {b.area} · {b.city}
                            </td>
                            <td className="px-4 py-3 text-stone-700">
                              {b.customer?.name || 'Customer'}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <span className="font-semibold text-stone-900">{b.status}</span>
                              <span className="block text-[11px] text-stone-500">
                                {b.paymentStatus}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right font-mono font-semibold text-stone-900 tabular-nums whitespace-nowrap">
                              PKR {Number(b.amount).toLocaleString()}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedBookingId(expanded ? null : b._id)
                                }
                                className="text-xs font-semibold text-stone-900 hover:underline"
                              >
                                {expanded ? 'Hide' : 'History'}
                              </button>
                            </td>
                          </tr>
                          {expanded && (
                            <tr className="bg-[#FAF9F6]">
                              <td colSpan={7} className="px-6 py-4">
                                <BookingTimeline
                                  status={b.status}
                                  statusHistory={b.statusHistory}
                                />
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ) : (
        <section className="mt-8 space-y-4">
          {providers.length === 0 ? (
            <div className="rounded-xl border border-stone-200 bg-white p-12 text-center text-sm text-stone-600">
              No provider applications submitted yet.
            </div>
          ) : (
            providers.map((pro) => (
              <article
                key={pro._id}
                className="rounded-xl border border-stone-200 bg-white p-6"
              >
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-stone-500">
                      <span className="font-semibold text-stone-900">
                        {pro.verificationStatus}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>CNIC: {pro.cnicNumber}</span>
                      <span aria-hidden="true">·</span>
                      <span>{pro.city}</span>
                    </div>
                    <h2 className="mt-1 font-display text-lg font-bold text-[#3E2723] flex items-center gap-2">
                      <span>{pro.businessName}</span>
                      {pro.verified && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-stone-900">
                          <ShieldCheck className="h-4 w-4" />
                          Verified
                        </span>
                      )}
                    </h2>
                    <p className="mt-1 text-xs text-stone-600">
                      Applicant: {pro.user?.name} ({pro.user?.email} · {pro.user?.phone})
                    </p>
                    <p className="mt-2 text-xs text-stone-700">{pro.bio}</p>
                    <p className="mt-2 text-xs text-stone-500">
                      Categories: {pro.categories.join(', ')} · Areas: {pro.serviceAreas.join(', ')}
                    </p>

                    {pro.documents?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {pro.documents.map((doc) => (
                          <span
                            key={doc.docId}
                            className="inline-flex items-center gap-1.5 rounded-md border border-stone-200 bg-[#FAF9F6] px-2.5 py-1 text-xs text-stone-700"
                          >
                            <span>
                              {doc.docType}: {doc.fileName}
                            </span>
                            {doc.url && (
                              <a
                                href={doc.url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-stone-900 hover:underline inline-flex items-center gap-0.5 font-semibold"
                              >
                                <ExternalLink className="h-3 w-3" />
                                Inspect
                              </a>
                            )}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {!pro.verified && (
                      <button
                        type="button"
                        onClick={() => handleReviewProvider(pro._id, 'verify')}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-mauve-200 px-4 py-2 text-xs font-semibold text-stone-900 hover:bg-mauve-300"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Approve &amp; Verify</span>
                      </button>
                    )}
                    {pro.verificationStatus !== 'Rejected' && (
                      <button
                        type="button"
                        onClick={() =>
                          setRejectTargetId(rejectTargetId === pro._id ? null : pro._id)
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Reject</span>
                      </button>
                    )}
                  </div>
                </div>

                {rejectTargetId === pro._id && (
                  <div className="mt-4 flex flex-col gap-2 border-t border-stone-100 pt-4 sm:flex-row">
                    <input
                      type="text"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Provide clear rejection reason (e.g., blurred CNIC photo)"
                      className="h-9 flex-1 rounded-lg border border-stone-300 px-3 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleReviewProvider(pro._id, 'reject')}
                      className="h-9 rounded-lg bg-red-700 px-4 text-xs font-semibold text-white hover:bg-red-800"
                    >
                      Confirm Rejection
                    </button>
                  </div>
                )}
              </article>
            ))
          )}
        </section>
      )}
    </main>
  );
}
