import { Award, MapPin, ShieldCheck, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PAKISTAN_CITIES, SERVICE_CATEGORIES } from '../data/servicesCatalog.js';
import api from '../services/api.js';

export default function VerifiedProvidersPage() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cityFilter, setCityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (cityFilter) params.city = cityFilter;
    if (categoryFilter && categoryFilter !== 'All') params.category = categoryFilter;

    api
      .get('/providers', { params })
      .then(({ data }) => setProviders(data.providers || []))
      .catch(() => setProviders([]))
      .finally(() => setLoading(false));
  }, [cityFilter, categoryFilter]);

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#3E2723]">
            Verified Service Professionals
          </h1>
          <p className="mt-1.5 text-sm text-stone-600">
            Every listed technician and healthcare specialist has passed CNIC and credential inspection by Sahulat Admin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter by city"
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="h-10 rounded-lg border border-stone-300 bg-white px-3 text-xs font-medium text-stone-800"
          >
            <option value="">All Cities</option>
            {Object.keys(PAKISTAN_CITIES).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-10 rounded-lg border border-stone-300 bg-white px-3 text-xs font-medium text-stone-800"
          >
            {SERVICE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-52 animate-pulse rounded-xl border border-stone-200 bg-white" />
          ))}
        </div>
      ) : providers.length === 0 ? (
        <div className="mt-10 rounded-xl border border-stone-200 bg-white p-12 text-center">
          <p className="text-sm font-semibold text-stone-800">
            No verified providers match this filter yet.
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Try switching city or category, or submit a provider application in Provider Hub.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {providers.map((pro) => (
            <article
              key={pro._id}
              className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-mauve-50 px-2.5 py-1 text-xs font-semibold text-stone-900">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Sahulat Verified
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-stone-800 tabular-nums">
                    <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                    {Number(pro.rating || 4.8).toFixed(1)}
                  </span>
                </div>

                <h2 className="mt-4 font-display text-lg font-bold text-[#3E2723]">
                  {pro.businessName}
                </h2>
                <p className="mt-1 text-xs text-stone-500">
                  Lead: {pro.user?.name || 'Verified Specialist'} · {pro.experienceYears} yrs experience
                </p>

                <p className="mt-3 text-xs leading-relaxed text-stone-600">{pro.bio}</p>

                <div className="mt-4 space-y-1.5 border-t border-stone-100 pt-3 text-xs text-stone-600">
                  <div className="flex items-center gap-2">
                    <Award className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                    <span>{pro.categories.join(' · ')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                    <span>
                      {pro.city}: {pro.serviceAreas.join(', ')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-4">
                <div>
                  <span className="block text-[11px] text-stone-500">Base Visit Rate</span>
                  <span className="font-mono text-sm font-semibold text-stone-900 tabular-nums">
                    PKR {Number(pro.hourlyRate).toLocaleString()}
                  </span>
                </div>
                <Link
                  to={`/book?provider=${pro._id}&city=${encodeURIComponent(pro.city)}`}
                  className="rounded-lg bg-mauve-200 px-4 py-2 text-xs font-semibold text-stone-900 hover:bg-mauve-300 whitespace-nowrap"
                >
                  Book Provider
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
