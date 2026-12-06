import { Calendar, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import {
  PAKISTAN_CITIES,
  SERVICES_CATALOG,
  TIME_SLOTS,
} from '../data/servicesCatalog.js';
import api from '../services/api.js';

export default function BookServicePage() {
  const [searchParams] = useSearchParams();
  const initialServiceId = searchParams.get('service') || SERVICES_CATALOG[0].id;
  const initialCity = searchParams.get('city') || 'Lahore';
  const initialProviderId = searchParams.get('provider') || '';

  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [verifiedProviders, setVerifiedProviders] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const todayStr = new Date().toISOString().split('T')[0];

  const { register, handleSubmit, watch, setValue } = useForm({
    defaultValues: {
      serviceId: initialServiceId,
      providerProfileId: initialProviderId,
      city: PAKISTAN_CITIES[initialCity] ? initialCity : 'Lahore',
      area: PAKISTAN_CITIES[initialCity]?.[0] || 'DHA Phase 5',
      address: '',
      scheduledDate: todayStr,
      scheduledSlot: TIME_SLOTS[1],
      notes: '',
      paymentMethod: 'Sahulat Wallet',
    },
  });

  const selectedServiceId = watch('serviceId');
  const selectedCity = watch('city');
  const selectedService =
    SERVICES_CATALOG.find((s) => s.id === selectedServiceId) || SERVICES_CATALOG[0];

  useEffect(() => {
    const validAreas = PAKISTAN_CITIES[selectedCity] || [];
    if (validAreas.length > 0) {
      setValue('area', validAreas[0]);
    }
  }, [selectedCity, setValue]);

  useEffect(() => {
    api
      .get('/providers')
      .then(({ data }) => setVerifiedProviders(data.providers || []))
      .catch(() => setVerifiedProviders([]));
  }, []);

  const onSubmit = async (values) => {
    if (!isAuthenticated) {
      navigate('/auth', { state: { from: '/book' } });
      return;
    }

    setErrorMsg('');
    setSubmitting(true);
    try {
      const payload = {
        ...values,
        serviceTitle: selectedService.title,
        category: selectedService.category,
        amount: selectedService.pricePkr,
      };
      const { data } = await api.post('/bookings', payload);
      navigate(`/bookings?highlight=${encodeURIComponent(data.booking.trackingNumber)}`);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Could not create booking.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-[#3E2723]">
          Book a Verified Service
        </h1>
        <p className="mt-1.5 text-sm text-stone-600">
          Generate a live SH-2026 tracking ID and dispatch verified professionals to your home.
        </p>
      </div>

      {!isAuthenticated && (
        <div className="mb-6 flex flex-col justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center">
          <p className="text-xs font-medium text-amber-950">
            Please sign in as a Customer to submit a booking and track live updates.
          </p>
          <Link
            to="/auth"
            state={{ from: '/book' }}
            className="rounded-lg bg-mauve-200 px-4 py-2 text-xs font-semibold text-stone-900 whitespace-nowrap shrink-0"
          >
            Sign In / Register
          </Link>
        </div>
      )}

      {user && user.role === 'Provider' && (
        <div className="mb-6 rounded-xl border border-stone-200 bg-white p-4 text-xs text-stone-700">
          You are currently signed in as a Provider. Sign in with a Customer or Admin account to place service bookings.
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5 rounded-2xl border border-stone-200 bg-white p-6 lg:col-span-8"
        >
          {errorMsg && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">
              Select Service Package
            </label>
            <select
              {...register('serviceId', { required: true })}
              className="h-11 w-full rounded-lg border border-stone-300 bg-white px-3.5 text-sm focus:border-mauve-800 focus:outline-none"
            >
              {SERVICES_CATALOG.map((svc) => (
                <option key={svc.id} value={svc.id}>
                  {svc.title} — PKR {svc.pricePkr.toLocaleString()} ({svc.category})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">
              Choose Verified Professional (Optional)
            </label>
            <select
              {...register('providerProfileId')}
              className="h-11 w-full rounded-lg border border-stone-300 bg-white px-3.5 text-sm focus:border-mauve-800 focus:outline-none"
            >
              <option value="">
                Broadcast to all Verified Sahulat Pros (Fastest Response)
              </option>
              {verifiedProviders.map((pro) => (
                <option key={pro._id} value={pro._id}>
                  {pro.businessName} · {pro.city} (Verified · Rating {pro.rating})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                City
              </label>
              <select
                {...register('city', { required: true })}
                className="h-10 w-full rounded-lg border border-stone-300 bg-white px-3 text-sm focus:border-mauve-800 focus:outline-none"
              >
                {Object.keys(PAKISTAN_CITIES).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Area / Sector
              </label>
              <select
                {...register('area', { required: true })}
                className="h-10 w-full rounded-lg border border-stone-300 bg-white px-3 text-sm focus:border-mauve-800 focus:outline-none"
              >
                {(PAKISTAN_CITIES[selectedCity] || []).map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">
              Complete Street Address
            </label>
            <input
              type="text"
              {...register('address', { required: 'Street address is required' })}
              placeholder="House 18-A, Street 4, Sector K, DHA Phase 5"
              className="h-10 w-full rounded-lg border border-stone-300 px-3 text-sm focus:border-mauve-800 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Preferred Date
              </label>
              <input
                type="date"
                min={todayStr}
                {...register('scheduledDate', { required: true })}
                className="h-10 w-full rounded-lg border border-stone-300 px-3 text-sm focus:border-mauve-800 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Arrival Window
              </label>
              <select
                {...register('scheduledSlot', { required: true })}
                className="h-10 w-full rounded-lg border border-stone-300 bg-white px-3 text-sm focus:border-mauve-800 focus:outline-none"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">
              Payment Method
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {['Sahulat Wallet', 'Cash on Service'].map((method) => (
                <label
                  key={method}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-stone-200 px-3.5 py-2.5 text-xs font-semibold text-stone-800 hover:bg-stone-50"
                >
                  <input
                    type="radio"
                    value={method}
                    {...register('paymentMethod')}
                    className="accent-mauve-800"
                  />
                  <span>{method}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">
              Notes for Technician / Nurse (Optional)
            </label>
            <textarea
              rows={3}
              {...register('notes')}
              placeholder="Gate instructions, AC model, or specific symptoms..."
              className="w-full rounded-lg border border-stone-300 p-3 text-sm focus:border-mauve-800 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || user?.role === 'Provider'}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-mauve-200 text-sm font-semibold text-stone-900 transition-colors hover:bg-mauve-300 disabled:opacity-50"
          >
            <Calendar className="h-4 w-4" />
            <span>{submitting ? 'Confirming Booking...' : 'Confirm & Generate Tracking ID'}</span>
          </button>
        </form>

        {/* Contiguous Summary Panel */}
        <aside className="h-fit rounded-2xl border border-stone-200 bg-white p-6 lg:col-span-4">
          <p className="text-xs font-semibold text-stone-900">{selectedService.category}</p>
          <h2 className="mt-1 font-display text-xl font-bold text-[#3E2723]">
            {selectedService.title}
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-stone-600">
            {selectedService.summary}
          </p>

          <dl className="mt-5 space-y-3 border-t border-stone-200 pt-4 text-xs">
            <div className="flex justify-between">
              <dt className="text-stone-500">Estimated Duration</dt>
              <dd className="font-medium text-stone-900">{selectedService.duration}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-stone-500">Service Fee</dt>
              <dd className="font-mono text-base font-bold text-stone-900 tabular-nums">
                PKR {selectedService.pricePkr.toLocaleString()}
              </dd>
            </div>
          </dl>

          <div className="mt-5 space-y-2 border-t border-stone-200 pt-4 text-xs text-stone-600">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-stone-900 shrink-0" />
              <span>Verified professionals &amp; live Socket.IO updates</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-stone-900 shrink-0" />
              <span>Unique SH-2026 tracking ID issued instantly</span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
