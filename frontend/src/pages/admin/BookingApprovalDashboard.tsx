import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Check, X, Calendar, User, AlertCircle } from "lucide-react";
import bookingService from "../../services/bookingService";
import type { Booking } from "../../types/auth";

export default function BookingApprovalDashboard() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [approving, setApproving] = useState<number | null>(null);
  const [rejecting, setRejecting] = useState<number | null>(null);
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function fetchPendingBookings() {
      try {
        setError("");
        const data = await bookingService.getPendingBookings();
        setBookings(data);
      } catch (err: any) {
        console.error("Error fetching bookings:", err);
        setError(err.response?.data?.message || "Gagal memuat pesanan");
      } finally {
        setLoading(false);
      }
    }

    fetchPendingBookings();

    // Setup polling untuk auto-update data setiap 10 detik tanpa reload
    const interval = setInterval(fetchPendingBookings, 10000);
    return () => clearInterval(interval);
  }, []);

  async function handleApprove(bookingId: number) {
    if (window.confirm("Approve pesanan ini?")) {
      setApproving(bookingId);
      try {
        await bookingService.approveBooking(bookingId);
        setSuccess("Pesanan berhasil disetujui!");
        setBookings(bookings.filter(b => b.id !== bookingId));
        setTimeout(() => setSuccess(""), 3000);
      } catch (err: any) {
        setError(err.response?.data?.message || "Gagal approve pesanan");
      } finally {
        setApproving(null);
      }
    }
  }

  async function handleReject(bookingId: number) {
    if (window.confirm("Reject pesanan ini?")) {
      setRejecting(bookingId);
      try {
        await bookingService.rejectBooking(bookingId);
        setSuccess("Pesanan berhasil ditolak!");
        setBookings(bookings.filter(b => b.id !== bookingId));
        setTimeout(() => setSuccess(""), 3000);
      } catch (err: any) {
        setError(err.response?.data?.message || "Gagal reject pesanan");
      } finally {
        setRejecting(null);
      }
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-semibold text-gray-900 mb-6">Verifikasi Pesanan Kamar</h1>
          <div className="text-center py-12">
            <p className="text-gray-600">Memuat pesanan...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-gray-900">Verifikasi Pesanan Kamar</h1>
          <p className="text-gray-600 mt-2">Kelola dan setujui pesanan dari calon penyewa</p>
        </div>

        {/* Success Message */}
        {success && (
          <div className="mb-6 flex items-start gap-3 bg-green-50 border border-green-200 rounded-lg px-4 py-3">
            <Check className="text-green-600 mt-0.5 flex-shrink-0" size={20} />
            <p className="text-sm text-green-700">{success}</p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 flex items-start gap-3 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            <AlertCircle className="text-red-600 mt-0.5 flex-shrink-0" size={20} />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Bookings List */}
        {bookings.length > 0 ? (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <div key={booking.id} className="bg-white rounded-lg shadow p-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Nomor Pesanan</p>
                    <p className="text-lg font-semibold text-gray-900">#{booking.id}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Kamar</p>
                    <p className="text-lg font-semibold text-gray-900">Kamar {booking.kamarId}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Tanggal Masuk</p>
                    <p className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                      <Calendar size={16} />
                      {new Date(booking.tanggalMasuk).toLocaleDateString('id-ID')}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Durasi</p>
                    <p className="text-lg font-semibold text-gray-900">{booking.durasiButlan} Bulan</p>
                  </div>
                </div>

                <div className="bg-gray-50 rounded p-4 mb-4">
                  <div className="flex items-center gap-3">
                    <User className="text-gray-400" size={20} />
                    <div>
                      <p className="text-xs text-gray-500">Penyewa (ID: {booking.userId})</p>
                      <p className="font-medium text-gray-900">Lihat detail penyewa di halaman Data Penyewa</p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => handleApprove(booking.id)}
                    disabled={approving === booking.id}
                    className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-lg flex items-center justify-center gap-2 transition"
                  >
                    <Check size={18} />
                    {approving === booking.id ? "Memproses..." : "Setujui"}
                  </button>
                  <button
                    onClick={() => handleReject(booking.id)}
                    disabled={rejecting === booking.id}
                    className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-lg flex items-center justify-center gap-2 transition"
                  >
                    <X size={18} />
                    {rejecting === booking.id ? "Memproses..." : "Tolak"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg">
            <AlertCircle className="mx-auto text-gray-400 mb-3" size={40} />
            <p className="text-gray-600 mb-4">Tidak ada pesanan yang menunggu verifikasi</p>
            <Link to="/admin/dashboard" className="inline-block text-red-700 hover:text-red-800">
              Kembali ke Dashboard
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
