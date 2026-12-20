import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, AlertCircle, CheckCircle, Clock } from "lucide-react";
import api from "../../lib/api";
import userService from "../../services/userService";
import bookingService from "../../services/bookingService";
import type { User, Booking } from "../../types/auth";

interface ProfilSayaProps {
  accountId: string | number;
}

export default function ProfilSaya({ accountId }: ProfilSayaProps) {
  const [profile, setProfile] = useState<User | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const profileData = await userService.getProfile();
        setProfile(profileData);

        // Get user's bookings
        const bookingsData = await bookingService.getUserBookings();
        setBookings(bookingsData);
      } catch (err: any) {
        console.error("Error fetching data:", err);
        setError(err.response?.data?.message || "Gagal memuat data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
        <p className="text-center text-gray-600">Memuat...</p>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
        <p className="text-center text-red-600">Gagal memuat profil</p>
      </main>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING_DATA':
        return <span className="inline-flex items-center gap-2 px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium"><AlertCircle size={14} /> Data Belum Lengkap</span>;
      case 'PROFILE_COMPLETE':
        return <span className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"><CheckCircle size={14} /> Siap Pesan Kamar</span>;
      case 'ACTIVE_TENANT':
        return <span className="inline-flex items-center gap-2 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium"><CheckCircle size={14} /> Penyewa Aktif</span>;
      default:
        return <span className="text-gray-600">{status}</span>;
    }
  };

  const getBookingStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING_APPROVAL':
        return <span className="inline-flex items-center gap-2 px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs font-medium"><Clock size={12} /> Menunggu</span>;
      case 'APPROVED':
        return <span className="inline-flex items-center gap-2 px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium"><CheckCircle size={12} /> Disetujui</span>;
      case 'REJECTED':
        return <span className="inline-flex items-center gap-2 px-2 py-1 bg-red-100 text-red-800 rounded text-xs font-medium"><AlertCircle size={12} /> Ditolak</span>;
      default:
        return <span className="text-gray-600 text-xs">{status}</span>;
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
        <p className="text-center text-gray-600">Memuat...</p>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
        <p className="text-center text-red-600">Gagal memuat profil</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Link to="/" className="inline-flex items-center gap-2 text-pink-600 hover:text-pink-700 mb-4">
            <ArrowLeft size={16} /> Kembali
          </Link>
          <h1 className="text-3xl font-semibold text-gray-900">Profil Saya</h1>
        </div>

        {error && (
          <div className="mb-6 flex items-start gap-3 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            <AlertCircle className="text-red-600 mt-0.5" size={20} />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Status Section */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Status Akun</h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-2">Status Anda saat ini:</p>
              {getStatusBadge(profile.status || 'PENDING_DATA')}
            </div>
            {profile.status === 'PENDING_DATA' && (
              <Link
                to="/profil/edit"
                className="inline-block px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 text-sm"
              >
                Lengkapi Data
              </Link>
            )}
            {profile.status === 'PROFILE_COMPLETE' && (
              <Link
                to="/pesan-kamar"
                className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
              >
                Pesan Kamar
              </Link>
            )}
          </div>
        </div>

        {/* Profile Data Section */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Data Diri</h2>
            <Link
              to="/profil/edit"
              className="text-pink-600 hover:text-pink-700 text-sm font-medium"
            >
              Edit
            </Link>
          </div>

          <div className="space-y-6">
            {/* Nama */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nama Lengkap
              </label>
              <p className="text-gray-900">{profile.nama}</p>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <p className="text-gray-900">{profile.email}</p>
            </div>

            {/* HP */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nomor HP
              </label>
              <p className="text-gray-900">{profile.noHp || <span className="text-gray-400">Belum diisi</span>}</p>
            </div>

            {/* KTP */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nomor KTP
              </label>
              <p className="text-gray-900">{profile.noKtp || <span className="text-gray-400">Belum diisi</span>}</p>
            </div>

            {/* Alamat */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Alamat
              </label>
              <p className="text-gray-900">{profile.alamat || <span className="text-gray-400">Belum diisi</span>}</p>
            </div>
          </div>
        </div>

        {/* Bookings Section */}
        {bookings.length > 0 && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Pesanan Kamar</h2>
            <div className="space-y-4">
              {bookings.map((booking) => (
                <div key={booking.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="text-sm text-gray-600">Pesanan #{booking.id}</p>
                      <p className="font-medium text-gray-900 mt-1">Kamar {booking.kamarId}</p>
                    </div>
                    {getBookingStatusBadge(booking.status)}
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Tanggal Masuk</p>
                      <p className="font-medium text-gray-900">
                        {new Date(booking.tanggalMasuk).toLocaleDateString('id-ID')}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600">Durasi</p>
                      <p className="font-medium text-gray-900">{booking.durasiButlan} Bulan</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
