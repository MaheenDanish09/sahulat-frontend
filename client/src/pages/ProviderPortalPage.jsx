import {
  AlertCircle,
  CheckCircle2,
  FileUp,
  Play,
  ShieldCheck,
  Truck,
  Wrench,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import BookingTimeline from '../components/BookingTimeline.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';
import { PAKISTAN_CITIES, SERVICE_CATEGORIES } from '../data/servicesCatalog.js';
import api from '../services/api.js';

const NEXT_PROVIDER_ACTION = {
  Requested: { nextStatus: 'Accepted', label: 'Accept Job', Icon: CheckCircle2 },
  Accepted: { nextStatus: 'On the way', label: 'Mark On the way', Icon: Truck },
  'On the way': { nextStatus: 'In Progress', label: 'Start Work', Icon: Play },
  'In Progress': { nextStatus: 'Completed', label: 'Complete Job', Icon: Wrench },
};

export default function ProviderPortalPage() {
  const { user, setProviderProfile } = useAuth();
  const { isConnected, subscribeNewJobs, subscribeBookingUpdates } = useSocket();

  const [profile, setProfile] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState(['AC & HVAC']);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [updatingBookingId, setUpdatingBookingId] = useState(null);

  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      businessName: '',
      cnicNumber: '',
      city: user?.city || 'Lahore',
      serviceAreas: user?.area || 'DHA Phase 5, Gulberg III',
      experienceYears: 4,
      hourlyRate: 2000,
      bio: '',
    },
  });

  const loadProviderWorkspace = useCallback(async () => {
    try {
      const [meRes, jobsRes] = await Promise.all([
        api.get('/providers/me'),
        api.get('/bookings'),
      ]);
      const prof = meRes.data.profile;
      setProfile(prof);
      setProviderProfile(prof);
      if (prof) {
        setSelectedCategories(prof.categories || ['AC & HVAC']);
        reset({
          businessName: prof.businessName,
          cnicNumber: prof.cnicNumber,
          city: prof.city,
          serviceAreas: (prof.serviceAreas || []).join(', '),
          experienceYears: prof.experienceYears,
          hourlyRate: prof.hourlyRate,
          bio: prof.bio,
        });
      }
      setJobs(jobsRes.data.bookings || []);
    } catch {
      // Ignore initial load issues
    }
  }, [reset, setProviderProfile]);

  useEffect(() => {
    loadProviderWorkspace();
  }, [loadProviderWorkspace]);

  // Real-time Socket.IO alerts for new jobs & booking transitions
  useEffect(() => {
    const unsubNew = subscribeNewJobs((newJob) => {
      setJobs((prev) => {
        if (prev.some((j) => j._id === newJob._id)) return prev;
        return [newJob, ...prev];
      });
    });
    const unsubUpdate = subscribeBookingUpdates((updated) => {
      setJobs((prev) => {
        const exists = prev.some((j) => j._id === updated._id);
        if (!exists) return [updated, ...prev];
        return prev.map((j) => (j._id === updated._id ? updated : j));
      });
    });
    return () => {
      unsubNew();
      unsubUpdate();
    };
  }, [subscribeNewJobs, subscribeBookingUpdates]);

  const toggleCategory = (cat) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const onApplySubmit = async (values) => {
    setErrorMsg('');
    setStatusMsg('');
    if (selectedCategories.length === 0) {
      setErrorMsg('Please select at least one service category.');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('businessName', values.businessName);
      formData.append('cnicNumber', values.cnicNumber);
      formData.append('city', values.city);
      formData.append('serviceAreas', values.serviceAreas);
      formData.append('experienceYears', String(values.experienceYears));
      formData.append('hourlyRate', String(values.hourlyRate));
      formData.append('bio', values.bio);
      formData.append('categories', JSON.stringify(selectedCategories));

      const docTypes = [];
      for (let i = 0; i < selectedFiles.length; i += 1) {
        formData.append('documents', selectedFiles[i]);
        docTypes.push(i === 0 ? 'CNIC Front' : 'Trade Certificate / License');
      }
      formData.append('docTypes', JSON.stringify(docTypes));

      const { data } = await api.post('/providers/apply', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProfile(data.profile);
      setProviderProfile(data.profile);
      setSelectedFiles([]);
      setStatusMsg('Application & verification documents uploaded for Admin review.');
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to submit application.');
    } finally {
      setUploading(false);
    }
  };

  const handleAdvanceStatus = async (booking, nextStatus) => {
    setErrorMsg('');
    setUpdatingBookingId(booking._id);
    try {
      const { data } = await api.patch(`/bookings/${booking._id}/status`, {
        status: nextStatus,
        note: `Updated by ${profile?.businessName || user.name}`,
      });
      setJobs((prev) =>
        prev.map((j) => (j._id === booking._id ? data.booking : j))
      );
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Could not update job status.');
    } finally {
      setUpdatingBookingId(null);
    }
  };

  const selectableCategories = SERVICE_CATEGORIES.filter((c) => c !== 'All');

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#3E2723]">
            Provider Hub &amp; Live Job Dispatch
          </h1>
          <p className="mt-1 text-xs text-stone-600 flex items-center gap-2">
            <span>Manage CNIC verification documents and respond to real-time customer jobs</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5 font-medium text-stone-700">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isConnected ? 'bg-green-600' : 'bg-amber-600'
                }`}
              />
              {isConnected ? 'Job Alerts Live' : 'Connecting...'}
            </span>
          </p>
        </div>

        {profile && (
          <div className="flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-4 py-2 text-xs font-semibold">
            {profile.verified ? (
              <>
                <ShieldCheck className="h-4 w-4 text-stone-900" />
                <span className="text-stone-900">Verified Provider Badge Active</span>
              </>
            ) : (
              <>
                <AlertCircle className="h-4 w-4 text-amber-700" />
                <span className="text-amber-900">
                  Verification Status: {profile.verificationStatus}
                </span>
              </>
            )}
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
          {errorMsg}
        </div>
      )}
      {statusMsg && (
        <div className="mt-6 rounded-xl border border-mauve-200 bg-mauve-50 px-4 py-3 text-xs font-medium text-stone-900">
          {statusMsg}
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Onboarding & Document Upload */}
        <section className="rounded-2xl border border-stone-200 bg-white p-6 lg:col-span-5 h-fit">
          <h2 className="font-display text-lg font-bold text-[#3E2723]">
            Verification &amp; Credentials
          </h2>
          <p className="mt-1 text-xs text-stone-500">
            Upload CNIC and trade certificates (Multer / Cloudinary) to earn the Sahulat Verified badge.
          </p>

          {profile?.verificationStatus === 'Rejected' && profile.rejectionReason && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              Rejection Reason: {profile.rejectionReason}
            </div>
          )}

          <form onSubmit={handleSubmit(onApplySubmit)} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Business / Workshop Name
              </label>
              <input
                type="text"
                {...register('businessName', { required: true })}
                placeholder="Al-Rehman HVAC & Electrical"
                className="h-10 w-full rounded-lg border border-stone-300 px-3 text-sm focus:border-mauve-800 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                CNIC Number
              </label>
              <input
                type="text"
                {...register('cnicNumber', { required: true })}
                placeholder="35202-1234567-1"
                className="h-10 w-full rounded-lg border border-stone-300 px-3 font-mono text-sm focus:border-mauve-800 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Service Categories
              </label>
              <div className="flex flex-wrap gap-2">
                {selectableCategories.map((cat) => {
                  const active = selectedCategories.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => toggleCategory(cat)}
                      className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'border-mauve-800 bg-mauve-50 text-stone-900'
                          : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Primary City
                </label>
                <select
                  {...register('city')}
                  className="h-10 w-full rounded-lg border border-stone-300 bg-white px-2.5 text-sm"
                >
                  {Object.keys(PAKISTAN_CITIES).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Base Rate (PKR)
                </label>
                <input
                  type="number"
                  {...register('hourlyRate', { min: 300 })}
                  className="h-10 w-full rounded-lg border border-stone-300 px-3 font-mono text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Service Areas (comma-separated)
              </label>
              <input
                type="text"
                {...register('serviceAreas', { required: true })}
                placeholder="DHA Phase 5, Gulberg III, Johar Town"
                className="h-10 w-full rounded-lg border border-stone-300 px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Professional Bio
              </label>
              <textarea
                rows={2}
                {...register('bio')}
                placeholder="Describe your tools, certifications, and years of field experience..."
                className="w-full rounded-lg border border-stone-300 p-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Upload CNIC &amp; Certificates (JPG, PNG, WebP, PDF)
              </label>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-stone-300 bg-[#FAF9F6] px-4 py-5 text-center hover:border-mauve-800">
                <FileUp className="h-5 w-5 text-stone-500 mb-1.5" />
                <span className="text-xs font-medium text-stone-700">
                  {selectedFiles.length > 0
                    ? `${selectedFiles.length} file(s) selected`
                    : 'Click to select CNIC & credential files'}
                </span>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  onChange={(e) => setSelectedFiles(Array.from(e.target.files || []))}
                  className="sr-only"
                />
              </label>

              {profile?.documents?.length > 0 && (
                <ul className="mt-3 space-y-1.5 text-xs text-stone-600">
                  {profile.documents.map((doc) => (
                    <li
                      key={doc.docId}
                      className="flex items-center justify-between rounded-md border border-stone-100 bg-stone-50 px-3 py-1.5"
                    >
                      <span className="truncate">
                        {doc.docType}: {doc.fileName}
                      </span>
                      {doc.url && (
                        <a
                          href={doc.url}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-stone-900 hover:underline shrink-0 ml-2"
                        >
                          View
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <button
              type="submit"
              disabled={uploading}
              className="h-10 w-full rounded-lg bg-mauve-200 text-xs font-semibold text-stone-900 hover:bg-mauve-300 disabled:opacity-60"
            >
              {uploading
                ? 'Uploading Documents...'
                : profile
                ? 'Update & Resubmit for Verification'
                : 'Submit Verification Application'}
            </button>
          </form>
        </section>

        {/* Right: Real-Time Job Dispatch Queue */}
        <section className="space-y-5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#3E2723]">
              Live Job Alerts &amp; Assigned Queue ({jobs.length})
            </h2>
          </div>

          {!profile?.verified && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
              Submit your verification documents on the left and await Admin approval before accepting or advancing jobs.
            </div>
          )}

          {jobs.length === 0 ? (
            <div className="rounded-xl border border-stone-200 bg-white p-12 text-center">
              <p className="text-sm font-semibold text-stone-800">No jobs in queue yet</p>
              <p className="mt-1 text-xs text-stone-500">
                New customer service bookings will appear here instantly via Socket.IO.
              </p>
            </div>
          ) : (
            jobs.map((job) => {
              const action = NEXT_PROVIDER_ACTION[job.status];
              return (
                <article
                  key={job._id}
                  className="rounded-xl border border-stone-200 bg-white p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-100 pb-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-stone-500">
                        <span className="font-mono font-semibold text-stone-900 tabular-nums">
                          {job.trackingNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{job.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {job.area}, {job.city}
                        </span>
                      </div>
                      <h3 className="mt-1 font-display text-base font-bold text-[#3E2723]">
                        {job.serviceTitle}
                      </h3>
                      <p className="mt-1 text-xs text-stone-600">
                        Customer: {job.customer?.name || 'Customer'} ({job.customer?.phone || 'N/A'}) · {job.address}
                      </p>
                      <p className="mt-1 text-xs text-stone-500">
                        Window: {job.scheduledDate} · {job.scheduledSlot}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="font-mono text-base font-bold text-stone-900 tabular-nums block">
                        PKR {Number(job.amount).toLocaleString()}
                      </span>
                      <span className="mt-1 inline-block text-xs font-semibold text-stone-900">
                        {job.status}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <BookingTimeline
                      status={job.status}
                      statusHistory={job.statusHistory}
                    />
                  </div>

                  {action && (
                    <div className="mt-4 flex justify-end border-t border-stone-100 pt-4">
                      <button
                        type="button"
                        disabled={!profile?.verified || updatingBookingId === job._id}
                        onClick={() => handleAdvanceStatus(job, action.nextStatus)}
                        className="inline-flex items-center gap-2 rounded-lg bg-mauve-200 px-4 py-2 text-xs font-semibold text-stone-900 hover:bg-mauve-300 disabled:opacity-50"
                      >
                        <action.Icon className="h-3.5 w-3.5" />
                        <span>
                          {updatingBookingId === job._id ? 'Updating...' : action.label}
                        </span>
                      </button>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </section>
      </div>
    </main>
  );
}
