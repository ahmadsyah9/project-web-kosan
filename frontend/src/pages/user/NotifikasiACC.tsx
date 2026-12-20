import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Clock, CheckCircle, XCircle, Bell } from "lucide-react";
import bookingService from "../../services/bookingService";
import type { Booking } from "../../types/auth";

interface NotificationProp {
  accountId?: string | number;
}

export default function NotifikasiACC({ accountId }: NotificationProp) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchBookings();
  }, []);

  async function fetchBookings() {
    try {
      setLoading(true);
      setError("");
      const data = await bookingService.getUserBookings();
      setBookings(data);
    } catch (err: any) {
      console.error("Error fetching bookings:", err);
      setError(err.response?.data?.message || "Gagal memuat notifikasi");
    } finally {
      setLoading(false);
    }
  }

  const getStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case "PENDING_APPROVAL":
        return "bg-yellow-50 border-yellow-200";
      case "APPROVED":
        return "bg-green-50 border-green-200";
      case "REJECTED":
        return "bg-red-50 border-red-200";
      case "CANCELLED":
        return "bg-gray-50 border-gray-200";
      default:
        return "bg-blue-50 border-blue-200";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toUpperCase()) {
      case "PENDING_APPROVAL":
        return <Clock className="text-yellow-600" size={24} />;
      case "APPROVED":
        return <CheckCircle className="text-green-600" size={24} />;
      case "REJECTED":
        return <XCircle className="text-red-600" size={24} />;
      case "CANCELLED":
        return <XCircle className="text-gray-600" size={24} />;
      default:
        return <Bell className="text-blue-600" size={24} />;
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: { [key: string]: string } = {
      PENDING_APPROVAL: "Menunggu Persetujuan",
      APPROVED: "Disetujui",
      REJECTED: "Ditolak",
      CANCELLED: "Dibatalkan",
    };
    return labels[status.toUpperCase()] || status;
  };

  const getStatusTextColor = (status: string) => {
    switch (status.toUpperCase()) {
      case "PENDING_APPROVAL":
        return "text-yellow-700";
      case "APPROVED":
        return "text-green-700";
      case "REJECTED":
        return "text-red-700";
      case "CANCELLED":
        return "text-gray-700";
      default:
        return "text-blue-700";
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-semibold text-gray-900 mb-6">Notifikasi Pesanan</h1>
          <div className="text-center py-12">
            <p className="text-gray-600">Memuat notifikasi...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-red-700 hover:text-red-800 mb-4 font-medium text-sm">
            <ArrowLeft size={16} /> Kembali
          </Link>
          <h1 className="text-3xl font-semibold text-gray-900">Notifikasi Pesanan</h1>
          <p className="text-gray-600 mt-2">Pantau status persetujuan pesanan kamar Anda</p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Notifications List */}
        {bookings.length > 0 ? (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className={`border rounded-lg p-6 ${getStatusColor(booking.status)}`}
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    {getStatusIcon(booking.status)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        Pesanan #{booking.id}
                      </h3>
                      <span className={`text-sm font-semibold ${getStatusTextColor(booking.status)}`}>
                        {getStatusLabel(booking.status)}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4 text-sm">
                      <div>
                        <p className="text-gray-600">Kamar Nomor</p>
                        <p className="font-semibold text-gray-900">
                          {booking.kamar?.nomor || `Kamar ${booking.kamarId}`}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Harga</p>
                        <p className="font-semibold text-gray-900">
                          Rp {booking.kamar?.harga?.toLocaleString("id-ID") || "N/A"} / bulan
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Tanggal Masuk</p>
                        <p className="font-semibold text-gray-900">
                          {new Date(booking.tanggalMasuk).toLocaleDateString("id-ID")}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Durasi</p>
                        <p className="font-semibold text-gray-900">
                          {booking.durasiButlan} Bulan
                        </p>
                      </div>
                    </div>

                    {booking.catatan && (
                      <div className="mb-3 p-3 bg-white bg-opacity-50 rounded">
                        <p className="text-xs text-gray-600 font-medium mb-1">Catatan Admin</p>
                        <p className="text-sm text-gray-900">{booking.catatan}</p>
                      </div>
                    )}

                    <p className="text-xs text-gray-500">
                      Dikirim: {new Date(booking.createdAt).toLocaleDateString("id-ID", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
            <Bell className="mx-auto text-gray-400 mb-3" size={40} />
            <p className="text-gray-600 mb-4">Tidak ada pesanan</p>
            <Link to="/pesan-kamar" className="inline-block text-red-700 hover:text-red-800 font-medium">
              Pesan kamar sekarang
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
