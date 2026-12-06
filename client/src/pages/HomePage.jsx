import { ArrowRight, CheckCircle2, MapPin, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ServiceImage from '../components/ServiceImage.jsx';
import {
  HERO_IMAGE,
  PAKISTAN_CITIES,
  SERVICE_CATEGORIES,
  SERVICES_CATALOG,
} from '../data/servicesCatalog.js';
import api from '../services/api.js';

export default function HomePage() {
  const [selectedCity, setSelectedCity] = useState('Lahore');
  const [activeCategory, setActiveCategory] = useState('All');
  const [verifiedPros, setVerifiedPros] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get('/providers')
      .then(({ data }) => setVerifiedPros((data.providers || []).slice(0, 3)))
      .catch(() => setVerifiedPros([]));
  }, []);

  const filteredServices =
    activeCategory === 'All'
      ? SERVICES_CATALOG
      : SERVICES_CATALOG.filter((s) => s.category === activeCategory);

  const handleBookService = (serviceId) => {
    navigate(`/book?service=${encodeURIComponent(serviceId)}&city=${encodeURIComponent(selectedCity)}`);
  };

  return (
    <main className="mx-auto max-w-7xl px-6 pb-20">
      {/* Hero Section: 2-Column Balanced Split */}
      <section className="grid grid-cols-1 items-stretch gap-8 py-10 lg:grid-cols-12 lg:py-14">
        <div className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-8 lg:col-span-6 lg:p-10">
          <div>
            <p className="text-xs font-semibold tracking-wide text-stone-900">
              Lahore · Karachi · Islamabad · Rawalpindi
            </p>
            <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-[#3E2723] text-balance lg:text-5xl lg:leading-[1.1]">
              Trusted home &amp; health care at your doorstep.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-stone-600">
              Book CNIC-verified HVAC technicians, electricians, plumbers, deep cleaners, and registered home nurses with live status tracking and instant Sahulat Wallet receipts.
            </p>
          </div>

          <div className="mt-8 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <select
                  aria-label="Select city"
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="h-11 w-full rounded-lg border border-stone-300 bg-[#FAF9F6] pl-10 pr-4 text-sm font-medium text-stone-900 focus:border-mauve-800 focus:outline-none"
                >
                  {Object.keys(PAKISTAN_CITIES).map((city) => (
                    <option key={city} value={city}>
                      {city} ({PAKISTAN_CITIES[city].slice(0, 2).join(', ')})
                    </option>
                  ))}
                </select>
              </div>
              <Link
                to={`/book?city=${encodeURIComponent(selectedCity)}`}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-mauve-200 px-6 text-sm font-semibold text-stone-900 transition-colors hover:bg-mauve-300 whitespace-nowrap shrink-0"
              >
                <span>Book a Service</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <p className="text-xs text-stone-500">
              Transparent upfront PKR rates · Live SH-2026 tracking ID · Sahulat Wallet &amp; Cash accepted
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-stone-100 lg:col-span-6">
          <ServiceImage
            src={HERO_IMAGE}
            alt="Modern Pakistani home living space serviced by Sahulat professionals"
            className="h-72 w-full object-cover lg:h-full"
          />
        </div>
      </section>

      {/* 4-Column Trust Strip below hero split */}
      <section className="grid grid-cols-1 gap-4 border-y border-stone-200 py-6 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-sm font-semibold text-stone-900">CNIC &amp; License Verified</p>
          <p className="mt-1 text-xs text-stone-600">
            Every provider submits CNIC and trade certificates reviewed by Sahulat Admins.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold text-stone-900">Real-Time Tracking</p>
          <p className="mt-1 text-xs text-stone-600">
            Instant updates from Requested to Accepted, On the way, In Progress, and Completed.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold text-stone-900">Sahulat Wallet Protection</p>
          <p className="mt-1 text-xs text-stone-600">
            Idempotent digital payments prevent double charges and issue instant PKR receipts.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold text-stone-900">90-Day Service Guarantee</p>
          <p className="mt-1 text-xs text-stone-600">
            Full immutable audit trail and dedicated support across major Pakistani neighborhoods.
          </p>
        </div>
      </section>

      {/* Service Catalog Grid */}
      <section className="mt-14">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#3E2723] sm:text-3xl">
              Everyday Home &amp; Health Services
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Select a standardized service package to book immediately in {selectedCity}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-stone-200/70 p-1">
            {SERVICE_CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-stone-900 shadow-sm'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredServices.map((service) => (
            <article
              key={service.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-stone-100">
                <ServiceImage
                  src={service.image}
                  alt={service.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center gap-2 text-xs text-stone-500">
                    <span>{service.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{service.duration}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-stone-900 font-medium">{service.badgeText}</span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-semibold text-[#3E2723]">
                    {service.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                    {service.summary}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-4">
                  <div>
                    <span className="text-[11px] text-stone-500 block">Standard Rate</span>
                    <span className="font-mono text-base font-semibold text-stone-900 tabular-nums">
                      PKR {service.pricePkr.toLocaleString()}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleBookService(service.id)}
                    className="rounded-lg bg-mauve-200 px-4 py-2 text-xs font-semibold text-stone-900 transition-colors hover:bg-mauve-300 whitespace-nowrap shrink-0"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Verified Professionals Spotlight */}
      <section className="mt-16 rounded-2xl border border-stone-200 bg-white p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#3E2723]">
              Admin-Verified Professionals
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Providers carrying the Verified badge have passed CNIC and credential inspection.
            </p>
          </div>
          <Link
            to="/providers"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-900 hover:underline whitespace-nowrap shrink-0"
          >
            <span>Browse all verified pros</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {verifiedPros.length === 0 ? (
            <p className="text-sm text-stone-500 col-span-3">
              Verified professionals will appear here once approved by Admin.
            </p>
          ) : (
            verifiedPros.map((pro) => (
              <div
                key={pro._id}
                className="flex flex-col justify-between rounded-xl border border-stone-200 bg-[#FAF9F6] p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-stone-500">
                      {pro.city} · {pro.experienceYears} yrs exp
                    </span>
                    {pro.verified && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-stone-900">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Verified
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 font-display text-base font-semibold text-[#3E2723]">
                    {pro.businessName}
                  </h3>
                  <p className="mt-1 text-xs text-stone-600 line-clamp-2">{pro.bio}</p>
                  <p className="mt-3 text-xs text-stone-500">
                    {pro.categories.join(' · ')}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-stone-200 pt-3">
                  <span className="font-mono text-xs font-semibold text-stone-900 tabular-nums">
                    PKR {pro.hourlyRate?.toLocaleString()}/visit
                  </span>
                  <Link
                    to={`/book?provider=${pro._id}&city=${encodeURIComponent(pro.city)}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-stone-900 hover:underline"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Book Pro</span>
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
