import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useState } from "react";
import Navbar from "./components/Navbar";
import DashboardAdmin from "./pages/DashboardAdmin";
import HomePenyewa from "./pages/HomePenyewa";
import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import EditProfile from "./pages/EditProfile";
import BookingWizard from "./pages/BookingWizard";
import { AdminPage } from "./pages/AdminPages";
import { KamarSaya, Tagihan, RiwayatPembayaran } from "./pages/TenantPages";
import {
  SESSION_KEY,
  selectAccount,
  selectCurrentLease,
  useKosanStore,
} from "./lib/kosanStore";

function AdminLoginRedirect() {
  return <Navigate to="/login" replace />;
}

function readSession(store) {
  try {
    const saved = JSON.parse(localStorage.getItem(SESSION_KEY));
    if (saved?.accountId && selectAccount(store, saved.accountId)) return saved;
    if (saved?.role) {
      const legacy = store.accounts.find(
        (account) =>
          account.role === saved.role &&
          (saved.role === "admin" || account.name === saved.name),
      );
      if (legacy)
        return { version: 1, accountId: legacy.id, role: legacy.role };
    }
  } catch {
    // A malformed session is treated as logged out.
  }
  localStorage.removeItem(SESSION_KEY);
  return null;
}

export default function App() {
  const store = useKosanStore();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [session, setSession] = useState(() => readSession(store));

  function handleLogin(account, { redirect = true } = {}) {
    const nextSession = {
      version: 1,
      accountId: account.id,
      role: account.role,
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
    if (redirect) navigate(account.role === "admin" ? "/admin" : "/", { replace: true });
  }

  function handleLogout() {
    // Clear the persisted session before changing routes so protected pages
    // cannot be restored by the browser history after logout.
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
    navigate("/login", { replace: true });
  }

  function handleRegister(account) {
    handleLogin(account);
  }

  if (!session) {
    return (
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/pesan-kamar" element={<BookingWizard onAccountCreated={handleLogin} />} />
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/register" element={<Register onRegistered={handleRegister} />} />
        <Route path="/admin" element={<AdminLoginRedirect />} />
        <Route path="/admin/*" element={<AdminLoginRedirect />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  const account = selectAccount(store, session.accountId);
  if (!account) {
    localStorage.removeItem(SESSION_KEY);
    return <Navigate to="/login" replace />;
  }
  const isAdmin = account.role === "admin";
  if (pathname.startsWith("/admin") && !isAdmin) {
    return <Navigate to="/login" replace />;
  }
  const hasLease = Boolean(selectCurrentLease(store, account.id));
  if (pathname === "/login" || pathname === "/register") {
    return <Navigate to={isAdmin ? "/admin" : "/"} replace />;
  }

  return (
    <div className="app-shell">
      <Navbar
        mode={isAdmin ? "admin" : "tenant"}
        onLogout={handleLogout}
        hasLease={hasLease}
      />
      <Routes>
        <Route
          path="/"
          element={
            isAdmin ? (
              <Navigate to="/admin" replace />
            ) : (
              <HomePenyewa accountId={account.id} />
            )
          }
        />
        <Route
          path="/profile"
          element={
            isAdmin ? (
              <Navigate to="/admin" replace />
            ) : (
              <Profile accountId={account.id} />
            )
          }
        />
        <Route
          path="/profile/edit"
          element={
            isAdmin ? (
              <Navigate to="/admin" replace />
            ) : (
              <EditProfile accountId={account.id} />
            )
          }
        />
        <Route
          path="/kamar-saya"
          element={
            isAdmin ? (
              <Navigate to="/admin" replace />
            ) : (
              <KamarSaya accountId={account.id} />
            )
          }
        />
        <Route
          path="/tagihan"
          element={
            isAdmin ? (
              <Navigate to="/admin" replace />
            ) : (
              <Tagihan accountId={account.id} />
            )
          }
        />
        <Route
          path="/riwayat"
          element={
            isAdmin ? (
              <Navigate to="/admin" replace />
            ) : (
              <RiwayatPembayaran accountId={account.id} />
            )
          }
        />
        <Route
          path="/pesan-kamar"
          element={
            isAdmin ? (
              <Navigate to="/admin" replace />
            ) : (
              <BookingWizard accountId={account.id} />
            )
          }
        />
        <Route
          path="/admin"
          element={isAdmin ? <DashboardAdmin /> : <Navigate to="/" replace />}
        />
        <Route
          path="/admin/:section"
          element={isAdmin ? <AdminPage /> : <Navigate to="/" replace />}
        />
        <Route
          path="*"
          element={<Navigate to={isAdmin ? "/admin" : "/"} replace />}
        />
      </Routes>
    </div>
  );
}
