import {
  Navigate,
  Route,
  Routes,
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
import BookingApprovalDashboard from "./pages/admin/BookingApprovalDashboard";
import TambahKamar from "./pages/admin/TambahKamar";

// User pages
import DashboardPenyewa from "./pages/user/DashboardPenyewa";
import ProfilSaya from "./pages/user/ProfilSaya";
import KamarSaya from "./pages/user/KamarSaya";
import Tagihan from "./pages/user/Tagihan";
import EditProfile from "./pages/user/EditProfile";
import LaporanMasalah from "./pages/user/LaporanMasalah";
import BookingWizard from "./pages/user/BookingWizard";
import NotifikasiACC from "./pages/user/NotifikasiACC";

import authService from "./services/authServices";
import bookingService from "./services/bookingService";
import type { AppUser } from "./types/auth";
import { getUserDisplayName } from "./types/auth";

export default function App() {
  const navigate = useNavigate();
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [notificationCount, setNotificationCount] = useState(0);
  const [tenantNotificationCount, setTenantNotificationCount] = useState(0);

  // Load user dari localStorage
  useEffect(() => {
    const currentUser = authService.getUser();
    if (currentUser) setUser(currentUser);
    setLoading(false);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      navigate("/login", { replace: true });
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, [navigate]);

  // Fetch notification count untuk admin dengan polling
  useEffect(() => {
    const fetchNotificationCount = async () => {
      try {
        const bookings = await bookingService.getPendingBookings();
        setNotificationCount(bookings.length || 0);
      } catch (err) {
        console.error("Error fetching notification count:", err);
      }
    };

    if (user && (user.role === "ADMIN" || user.role === "admin")) {
      // Fetch immediately
      fetchNotificationCount();

      // Then poll setiap 10 detik untuk updates tanpa page reload
      const interval = setInterval(fetchNotificationCount, 10000);
      return () => clearInterval(interval);
    }
  }, [user]);

  useEffect(() => {
    const fetchTenantNotificationCount = async () => {
      try {
        const bookings = await bookingService.getUserBookings();
        const pendingCount = (bookings || []).filter((booking) =>
          booking?.status &&
          ["APPROVED", "REJECTED", "CANCELLED"].includes(booking.status.toUpperCase())
        ).length;
        setTenantNotificationCount(pendingCount);
      } catch (err) {
        console.error("Error fetching tenant notification count:", err);
      }
    };

    if (user && user.role !== "ADMIN" && user.role !== "admin") {
      fetchTenantNotificationCount();
      const interval = setInterval(fetchTenantNotificationCount, 15000);
      return () => clearInterval(interval);
    }
  }, [user]);

  function handleLogin(loggedInUser: AppUser) {
    // Verifikasi bahwa yang login ADMIN benar-benar admin
    const isAdmin = loggedInUser.role === "ADMIN" || loggedInUser.role === "admin";

    setUser(loggedInUser);
    navigate(isAdmin ? "/admin" : "/dashboard", { replace: true });
  }

  function handleRegistered(newUser: AppUser) {
    setUser(newUser);
    navigate("/profil/edit", { replace: true });
  }

  function handleLogout() {
    authService.logout();
    setUser(null);
    navigate("/", { replace: true });
  }

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  if (!user) {
    return (
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/register" element={<Register onRegistered={handleRegistered} />} />
        <Route path="/pesan-kamar" element={<BookingWizard onAccountCreated={handleLogin} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  const isAdmin = user.role === "ADMIN" || user.role === "admin";

  // Proteksi dashboard admin — hanya admin yang bisa akses
  if (isAdmin) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar mode="admin" onLogout={handleLogout} user={user} notificationCount={notificationCount} />
        <Routes>
          <Route path="/admin" element={<DashboardAdmin />} />
          <Route path="/admin/penyewa" element={<DataPenyewa />} />
          <Route path="/admin/kamar" element={<DataKamar />} />
          <Route path="/admin/kamar/tambah" element={<TambahKamar />} />
          <Route path="/admin/pembayaran" element={<Pembayaran />} />
          <Route path="/admin/laporan" element={<Laporan />} />
          <Route path="/admin/booking-approval" element={<BookingApprovalDashboard />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </div>
    );
  }

  // Rute penyewa (non-admin)
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar
        mode="tenant"
        onLogout={handleLogout}
        user={user}
        notificationCount={tenantNotificationCount}
      />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/dashboard"
          element={
            <DashboardPenyewa
              accountId={user.id}
              tenantName={getUserDisplayName(user, "Penyewa")}
            />
          }
        />
        <Route path="/profil" element={<ProfilSaya accountId={user.id} />} />
        <Route path="/profil/edit" element={<EditProfile accountId={user.id} />} />
        <Route path="/pesan-kamar" element={<BookingWizard user={user as any} />} />
        <Route path="/kamar-saya" element={<KamarSaya accountId={user.id} />} />
        <Route path="/notifikasi" element={<NotifikasiACC accountId={user.id} />} />
        <Route path="/tagihan" element={<Tagihan accountId={user.id} />} />
        <Route path="/laporan-masalah" element={<LaporanMasalah accountId={user.id} />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </div>
  );
}