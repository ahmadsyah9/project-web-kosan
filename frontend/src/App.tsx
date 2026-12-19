import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import Register from "./pages/Register";

// Admin pages
import DashboardAdmin from "./pages/admin/DashboardAdmin";
import DataPenyewa from "./pages/admin/DataPenyewa";
import DataKamar from "./pages/admin/DataKamar";
import Pembayaran from "./pages/admin/Pembayaran";
import Laporan from "./pages/admin/Laporan";

// Penyewa pages
import DashboardPenyewa from "./pages/penyewa/DashboardPenyewa";
import ProfilSaya from "./pages/penyewa/ProfilSaya";
import KamarSaya from "./pages/penyewa/KamarSaya";
import Tagihan from "./pages/penyewa/Tagihan";
import RiwayatPembayaran from "./pages/penyewa/RiwayatPembayaran";

import authService from "./services/authServices";
import type { AppUser } from "./types/auth";

function AdminLoginRedirect() {
  return <Navigate to="/login" replace />;
}

export default function App() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = authService.getUser();
    if (currentUser) setUser(currentUser);
    setLoading(false);
  }, []);

  function handleLogin(loggedInUser: AppUser) {
    setUser(loggedInUser);
    const isAdmin =
      loggedInUser.role === "ADMIN" || loggedInUser.role === "admin";
    navigate(isAdmin ? "/admin" : "/", { replace: true });
  }

  function handleLogout() {
    authService.logout();
    setUser(null);
    navigate("/login", { replace: true });
  }

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  if (!user) {
    return (
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/register" element={<Register onRegistered={handleLogin} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  const isAdmin = user.role === "ADMIN" || user.role === "admin";

  if (pathname.startsWith("/admin") && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  if (pathname === "/login" || pathname === "/register") {
    return <Navigate to={isAdmin ? "/admin" : "/"} replace />;
  }

  if (isAdmin) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar mode="admin" onLogout={handleLogout} />
        <Routes>
          <Route path="/admin" element={<DashboardAdmin />} />
          <Route path="/admin/penyewa" element={<DataPenyewa />} />
          <Route path="/admin/kamar" element={<DataKamar />} />
          <Route path="/admin/pembayaran" element={<Pembayaran />} />
          <Route path="/admin/laporan" element={<Laporan />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar mode="tenant" onLogout={handleLogout} />
      <Routes>
        <Route
          path="/"
          element={<DashboardPenyewa accountId={user.id} />}
        />
        <Route path="/profil" element={<ProfilSaya accountId={user.id} />} />
        <Route path="/kamar-saya" element={<KamarSaya accountId={user.id} />} />
        <Route path="/tagihan" element={<Tagihan accountId={user.id} />} />
        <Route
          path="/riwayat"
          element={<RiwayatPembayaran accountId={user.id} />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}