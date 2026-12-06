import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { RealtimeProvider } from "./context/RealtimeContext.jsx";
import AdminDashboardPage from "./pages/AdminDashboardPage.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import BookServicePage from "./pages/BookServicePage.jsx";
import HomePage from "./pages/HomePage.jsx";
import MyBookingsPage from "./pages/MyBookingsPage.jsx";
import ProviderPortalPage from "./pages/ProviderPortalPage.jsx";
import VerifiedProvidersPage from "./pages/VerifiedProvidersPage.jsx";

export default function App() {
  return (
    <AuthProvider>
      <RealtimeProvider>
        <BrowserRouter>
          <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-stone-900">
            <Navbar />
            <div className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/providers" element={<VerifiedProvidersPage />} />
                <Route path="/book" element={<BookServicePage />} />

                <Route
                  path="/bookings"
                  element={
                    <ProtectedRoute allowedRoles={["Customer", "Admin"]}>
                      <MyBookingsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/provider"
                  element={
                    <ProtectedRoute allowedRoles={["Provider"]}>
                      <ProviderPortalPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={["Admin"]}>
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
            <footer className="border-t border-stone-200 bg-white py-6">
              <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-6 text-xs text-stone-500 sm:flex-row">
                <span>
                  Sahulat — Everyday Home &amp; Health Services across Pakistan
                </span>
                <span>Lahore · Karachi · Islamabad · Rawalpindi</span>
              </div>
            </footer>
          </div>
        </BrowserRouter>
      </RealtimeProvider>
    </AuthProvider>
  );
}
