import { Bell, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';
import NotificationDrawer from './NotificationDrawer.jsx';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { unreadCount, liveToast, dismissToast } = useSocket();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const workspaceLink =
    user?.role === 'Admin'
      ? { to: '/admin', label: 'Admin Console' }
      : user?.role === 'Provider'
      ? { to: '/provider', label: 'Provider Hub' }
      : { to: '/bookings', label: 'My Bookings' };

  const navLinks = [
    { to: '/', label: 'Services' },
    { to: '/book', label: 'Book Service' },
    { to: '/providers', label: 'Verified Pros' },
    workspaceLink,
  ];

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-stone-200 bg-[#FAF9F6]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4">
          {/* Zone 1: Single-element Brand Wordmark */}
          <Link
            to="/"
            className="font-display text-xl font-bold tracking-tight text-[#3E2723] whitespace-nowrap shrink-0"
          >
            Sahulat
          </Link>

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600">
            {navLinks.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`whitespace-nowrap shrink-0 transition-colors hover:text-stone-900 ${
                    active
                      ? 'text-stone-900 underline decoration-mauve-800 underline-offset-8'
                      : ''
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Primary action */}
          <div className="flex items-center gap-3 shrink-0">
            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  aria-label="Open notifications"
                  className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-700 transition-colors hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-mauve-800"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-mauve-200 px-1 font-mono text-[11px] font-semibold text-stone-900 tabular-nums">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </button>
                <div className="hidden sm:flex items-center gap-3 pl-1">
                  <div className="text-right leading-tight">
                    <div className="text-xs font-semibold text-stone-900 whitespace-nowrap max-w-[140px] truncate">
                      {user.name}
                    </div>
                    <div className="text-[11px] text-stone-500 whitespace-nowrap">
                      {user.role}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    aria-label="Sign out"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-100 whitespace-nowrap shrink-0"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </>
            ) : (
              <Link
                to="/auth"
                className="inline-flex items-center justify-center rounded-lg bg-mauve-200 px-4 py-2 text-xs font-semibold text-stone-900 transition-colors hover:bg-mauve-300 whitespace-nowrap shrink-0"
              >
                Sign In
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="flex md:hidden h-10 w-10 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-700"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="border-t border-stone-200 bg-white px-6 py-4 md:hidden">
            <div className="flex flex-col gap-3">
              {navLinks.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 text-sm font-medium text-stone-700 hover:text-stone-900"
                >
                  {item.label}
                </Link>
              ))}
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg border border-stone-200 px-4 py-2 text-xs font-semibold text-stone-700"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out ({user.name})</span>
                </button>
              ) : (
                <Link
                  to="/auth"
                  onClick={() => setMobileOpen(false)}
                  className="mt-2 inline-flex items-center justify-center rounded-lg bg-mauve-200 px-4 py-2.5 text-xs font-semibold text-stone-900"
                >
                  Sign In / Register
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Real-time Socket.IO Toast Alert */}
      {liveToast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 w-80 rounded-xl border border-stone-200 bg-white p-4 shadow-lg"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-stone-900">{liveToast.title}</p>
              <p className="mt-1 text-xs text-stone-600 leading-relaxed">{liveToast.message}</p>
            </div>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="text-stone-400 hover:text-stone-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <NotificationDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
}
