import { Card, GlassPage } from "../../components/GlassPage";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Clock, CheckCircle, XCircle, Bell } from "lucide-react";
import bookingService from "../../services/bookingService";
import { Badge } from "../../components/UI";
import type { Booking } from "../../types/auth";

const colors = {
  pink_primary: "#E88BA8",
  pink_soft: "#F8C8D8",
  pink_light: "#FFF1F5",
  pink_accent: "#D96B91",
  text_primary: "#29232A",
  text_secondary: "#77717A",
  border_soft: "#F2DCE5",
};

export default function NotifikasiACC() {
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

  const renderStatusBadge = (status: string) => {
    if (status.toUpperCase() === "PENDING_APPROVAL") {
      return <Badge variant="warning" size="sm"><Clock size={12} className="inline mr-1 -mt-0.5" />Menunggu</Badge>;
    }
    if (status.toUpperCase() === "APPROVED") {
      return <Badge variant="success" size="sm"><CheckCircle size={12} className="inline mr-1 -mt-0.5" />Disetujui</Badge>;
    }
    if (status.toUpperCase() === "REJECTED") {
      return <Badge variant="danger" size="sm"><XCircle size={12} className="inline mr-1 -mt-0.5" />Ditolak</Badge>;
    }
    if (status.toUpperCase() === "CANCELLED") {
      return <Badge variant="default" size="sm"><XCircle size={12} className="inline mr-1 -mt-0.5" />Dibatalkan</Badge>;
    }
    return <Badge variant="info" size="sm">{status}</Badge>;
  };

  if (loading) {
    return (
      <GlassPage className="min-h-screen p-4 md:p-6 lg:p-8">
        <p className="text-center" style={{ color: colors.text_secondary }}>Memuat notifikasi...</p>
      </GlassPage>
    );
  }

  return (
    <GlassPage className="min-h-screen p-4 md:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-semibold mb-4 rounded-lg px-2 py-1 transition"
            style={{ color: colors.pink_accent }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.pink_soft)}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
          >
            <ArrowLeft size={16} /> Kembali
          </Link>
          <h1 className="text-3xl md:text-4xl font-semibold mb-1" style={{ color: colors.text_primary, textAlign:"left" }}>
            Notifikasi Pesanan
          </h1>
          <p className="text-sm" style={{ color: colors.text_secondary }}>
            Pantau status persetujuan pesanan kamar Anda
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 p-3 rounded-lg" style={{ backgroundColor: "#FEF2F2", border: "1px solid #FECACA" }}>
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Notifications List */}
        {bookings.length > 0 ? (
          <div className="space-y-4">
            {bookings.map((booking) => {
              const statusUpper = booking.status.toUpperCase();
              const isApproved = statusUpper === "APPROVED";
              const isPending = statusUpper === "PENDING_APPROVAL";
              const isRejected = statusUpper === "REJECTED";

              return (
                <Card key={booking.id} variant="elevated" padding="lg">
                  <div className="flex items-start gap-4 mb-4 pb-4" style={{ borderBottom: `2px solid ${colors.border_soft}` }}>
                    <div className="p-3 rounded-lg flex-shrink-0" style={{ backgroundColor: colors.pink_light }}>
                      {isPending && <Clock size={20} style={{ color: "#d97706" }} />}
                      {isApproved && <CheckCircle size={20} style={{ color: "#10b981" }} />}
                      {isRejected && <XCircle size={20} style={{ color: "#ef4444" }} />}
                      {!isPending && !isApproved && !isRejected && <Bell size={20} style={{ color: colors.pink_primary }} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
                        <h3 className="text-lg font-semibold" style={{ color: colors.text_primary, textAlign:"left" }}>
                          Pesanan #{booking.id}
                        </h3>
                        {renderStatusBadge(booking.status)}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.text_secondary }}>
                        Kamar Nomor
                      </p>
                      <p className="font-semibold mt-1" style={{ color: colors.text_primary }}>
                        {booking.kamar?.nomor || `Kamar ${booking.kamarId}`}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.text_secondary }}>
                        Harga
                      </p>
                      <p className="font-semibold mt-1" style={{ color: colors.text_primary }}>
                        Rp {booking.kamar?.harga?.toLocaleString("id-ID") || "N/A"} / bulan
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.text_secondary }}>
                        Tanggal Masuk
                      </p>
                      <p className="font-semibold mt-1" style={{ color: colors.text_primary }}>
                        {new Date(booking.tanggalMasuk).toLocaleDateString("id-ID")}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.text_secondary }}>
                        Durasi
                      </p>
                      <p className="font-semibold mt-1" style={{ color: colors.text_primary }}>
                        {booking.durasiButlan} Bulan
                      </p>
                    </div>
                  </div>

                  {booking.catatan && (
                    <div className="rounded-lg p-3 mb-4" style={{ backgroundColor: colors.pink_light, border: `1px solid ${colors.border_soft}` }}>
                      <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: colors.text_secondary }}>
                        Catatan Admin
                      </p>
                      <p className="text-sm" style={{ color: colors.text_primary }}>
                        {booking.catatan}
                      </p>
                    </div>
                  )}

                  <p className="text-xs" style={{ color: colors.text_secondary }}>
                    Dikirim: {new Date(booking.createdAt).toLocaleDateString("id-ID", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card variant="elevated" padding="lg" className="text-center">
            <Bell size={40} className="mx-auto mb-3" style={{ color: colors.pink_primary, opacity: 0.3 }} />
            <p style={{ color: colors.text_secondary }} className="text-sm">
              Tidak ada pesanan
            </p>
            <Link
              to="/pesan-kamar"
              className="inline-block mt-4 px-4 py-2.5 rounded-lg text-sm font-semibold text-white transition"
              style={{ backgroundColor: colors.pink_primary }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.pink_accent)}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = colors.pink_primary)}
            >
              Pesan kamar sekarang
            </Link>
          </Card>
        )}
      </div>
    </GlassPage>
  );
}
