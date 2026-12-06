import { KeyRound, ShieldAlert, UserPlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { PAKISTAN_CITIES } from '../data/servicesCatalog.js';
import api from '../services/api.js';

export default function AuthPage() {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'claim-admin'
  const [bootstrap, setBootstrap] = useState({
    adminExists: true,
    canClaimInitialAdmin: false,
    inviteCodeConfigured: true,
  });
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register: registerAccount, claimInitialAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || null;

  const loginForm = useForm({
    defaultValues: { email: '', password: '' },
  });

  const registerForm = useForm({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      role: 'Customer',
      city: 'Lahore',
      area: 'DHA Phase 5',
      inviteCode: '',
    },
  });

  const claimForm = useForm({
    defaultValues: {
      name: '',
      email: '',
      phone: '0300-4455667',
      password: '',
      inviteCode: '',
    },
  });

  const selectedRole = registerForm.watch('role');
  const selectedCity = registerForm.watch('city');

  useEffect(() => {
    api
      .get('/auth/bootstrap-status')
      .then(({ data }) => setBootstrap(data))
      .catch(() => {});
  }, []);

  const routeAfterAuth = (user) => {
    if (redirectTo) {
      navigate(redirectTo, { replace: true });
      return;
    }
    if (user.role === 'Admin') navigate('/admin', { replace: true });
    else if (user.role === 'Provider') navigate('/provider', { replace: true });
    else navigate('/bookings', { replace: true });
  };

  const onLoginSubmit = async (values) => {
    setErrorMsg('');
    setSubmitting(true);
    try {
      const data = await login(values);
      routeAfterAuth(data.user);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const onRegisterSubmit = async (values) => {
    setErrorMsg('');
    setSubmitting(true);
    try {
      const data = await registerAccount(values);
      routeAfterAuth(data.user);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const onClaimSubmit = async (values) => {
    setErrorMsg('');
    setSubmitting(true);
    try {
      const data = await claimInitialAdmin(values);
      routeAfterAuth(data.user);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Admin setup failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-xl px-6 py-12">
      <div className="rounded-2xl border border-stone-200 bg-white p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-5">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#3E2723]">
              {mode === 'login'
                ? 'Sign in to Sahulat'
                : mode === 'claim-admin'
                ? 'First-Run Admin Setup'
                : 'Create your Sahulat account'}
            </h1>
            <p className="mt-1 text-xs text-stone-500">
              Role-based access for Customers, Service Providers, and Admins.
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-stone-100 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                mode === 'login' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg('');
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                mode === 'register' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600'
              }`}
            >
              Register
            </button>
          </div>
        </div>

        {/* First-Run Admin Claim Banner when ADMIN_INVITE_CODE is unset and no Admin exists */}
        {bootstrap.canClaimInitialAdmin && mode !== 'claim-admin' && (
          <div className="mt-5 flex flex-col justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-2.5">
              <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-amber-800" />
              <p className="text-xs text-amber-950 leading-relaxed">
                No Admin account is configured yet. Claim the initial Admin console and set an Admin invite code.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setMode('claim-admin');
                setErrorMsg('');
              }}
              className="rounded-lg bg-amber-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-800 whitespace-nowrap shrink-0"
            >
              Setup Admin
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="mt-5 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                {...loginForm.register('email', { required: 'Email is required' })}
                placeholder="name@example.com"
                className="h-11 w-full rounded-lg border border-stone-300 px-3.5 text-sm focus:border-mauve-800 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Password
              </label>
              <input
                type="password"
                {...loginForm.register('password', { required: 'Password is required' })}
                placeholder="Enter your password"
                className="h-11 w-full rounded-lg border border-stone-300 px-3.5 text-sm focus:border-mauve-800 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="h-11 w-full rounded-lg bg-mauve-200 text-sm font-semibold text-stone-900 transition-colors hover:bg-mauve-300 disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        )}

        {mode === 'register' && (
          <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Account Role
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['Customer', 'Provider', 'Admin'].map((role) => (
                  <label
                    key={role}
                    className={`flex cursor-pointer items-center justify-center rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors ${
                      selectedRole === role
                        ? 'border-mauve-800 bg-mauve-50 text-stone-900'
                        : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    <input
                      type="radio"
                      value={role}
                      {...registerForm.register('role')}
                      className="sr-only"
                    />
                    {role}
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  {...registerForm.register('name', { required: true })}
                  placeholder="Hamza Ahmed"
                  className="h-10 w-full rounded-lg border border-stone-300 px-3 text-sm focus:border-mauve-800 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Mobile Number
                </label>
                <input
                  type="text"
                  {...registerForm.register('phone', { required: true })}
                  placeholder="0300-1234567"
                  className="h-10 w-full rounded-lg border border-stone-300 px-3 text-sm focus:border-mauve-800 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                {...registerForm.register('email', { required: true })}
                placeholder="you@domain.pk"
                className="h-10 w-full rounded-lg border border-stone-300 px-3 text-sm focus:border-mauve-800 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  City
                </label>
                <select
                  {...registerForm.register('city')}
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
                  Neighborhood / Area
                </label>
                <select
                  {...registerForm.register('area')}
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
                Password (min 6 characters)
              </label>
              <input
                type="password"
                {...registerForm.register('password', { required: true, minLength: 6 })}
                placeholder="Create a secure password"
                className="h-10 w-full rounded-lg border border-stone-300 px-3 text-sm focus:border-mauve-800 focus:outline-none"
              />
            </div>

            {selectedRole === 'Admin' && (
              <div className="rounded-lg border border-stone-200 bg-stone-50 p-3.5">
                <label className="block text-xs font-semibold text-stone-800 mb-1.5">
                  Admin Invite Code (Required)
                </label>
                <input
                  type="password"
                  {...registerForm.register('inviteCode', { required: true })}
                  placeholder="Enter verified Admin invite code"
                  className="h-10 w-full rounded-lg border border-stone-300 bg-white px-3 text-sm focus:border-mauve-800 focus:outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-mauve-200 text-sm font-semibold text-stone-900 transition-colors hover:bg-mauve-300 disabled:opacity-60"
            >
              <UserPlus className="h-4 w-4" />
              <span>{submitting ? 'Creating account...' : `Register as ${selectedRole}`}</span>
            </button>
          </form>
        )}

        {mode === 'claim-admin' && (
          <form onSubmit={claimForm.handleSubmit(onClaimSubmit)} className="mt-6 space-y-4">
            <p className="text-xs text-stone-600 leading-relaxed">
              This one-time setup creates the primary Admin account and establishes the server-hashed Admin invite code for future team members.
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Admin Name
                </label>
                <input
                  type="text"
                  {...claimForm.register('name', { required: true })}
                  placeholder="Operations Lead"
                  className="h-10 w-full rounded-lg border border-stone-300 px-3 text-sm focus:border-mauve-800 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Phone
                </label>
                <input
                  type="text"
                  {...claimForm.register('phone', { required: true })}
                  className="h-10 w-full rounded-lg border border-stone-300 px-3 text-sm focus:border-mauve-800 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Admin Email
              </label>
              <input
                type="email"
                {...claimForm.register('email', { required: true })}
                placeholder="admin@sahulat.pk"
                className="h-10 w-full rounded-lg border border-stone-300 px-3 text-sm focus:border-mauve-800 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Admin Password (8+ chars)
              </label>
              <input
                type="password"
                {...claimForm.register('password', { required: true, minLength: 8 })}
                placeholder="Strong password"
                className="h-10 w-full rounded-lg border border-stone-300 px-3 text-sm focus:border-mauve-800 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Set Admin Invite Code (6+ chars, for additional Admin sign-ups)
              </label>
              <input
                type="password"
                {...claimForm.register('inviteCode', { required: true, minLength: 6 })}
                placeholder="Secret invite passphrase"
                className="h-10 w-full rounded-lg border border-stone-300 px-3 text-sm focus:border-mauve-800 focus:outline-none"
              />
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setMode('login')}
                className="h-11 rounded-lg border border-stone-300 px-4 text-xs font-semibold text-stone-700 hover:bg-stone-50"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="h-11 flex-1 rounded-lg bg-mauve-200 text-sm font-semibold text-stone-900 hover:bg-mauve-300 disabled:opacity-60"
              >
                {submitting ? 'Claiming Admin...' : 'Claim Initial Admin Account'}
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
