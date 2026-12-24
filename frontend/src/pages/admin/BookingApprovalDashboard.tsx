import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Check, X, Calendar, User, AlertCircle } from "lucide-react";
import bookingService from "../../services/bookingService";
import { Button } from "../../components/UI";
import type { Booking } from "../../types/auth";

export default function BookingApprovalDashboard() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [approving, setApproving] = useState<number | null>(null);
  const [rejecting, setRejecting] = useState<number | null>(null);
  const [success, setSuccess] = useState("");
  const [confirmingId, setConfirmingId] = useState<number | null>(null);
  const [confirmAction, setConfirmAction] = useState<"approve" | "reject" | null>(null);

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

    // Setup polling untuk auto-update data setiap 15 detik
    const interval = setInterval(fetchPendingBookings, 15000);
    return () => clearInterval(interval);
  }, []);

  async function handleApprove(bookingId: number) {
    setApproving(bookingId);
    try {
      await bookingService.approveBooking(bookingId);
      setSuccess("Pesanan berhasil disetujui!");
      setBookings(bookings.filter(b => b.id !== bookingId));
      setConfirmingId(null);
      setConfirmAction(null);
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal approve pesanan");
    } finally {
      setApproving(null);
    }
  }

  async function handleReject(bookingId: number) {
    setRejecting(bookingId);
    try {
      await bookingService.rejectBooking(bookingId);
      setSuccess("Pesanan berhasil ditolak!");
      setBookings(bookings.filter(b => b.id !== bookingId));
      setConfirmingId(null);
      setConfirmAction(null);
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal reject pesanan");
    } finally {
      setRejecting(null);
    }
  }

  if (loading) {
    return (
      <main style={{ minHeight: "100vh", backgroundColor: "#FFF1F5" }} className="p-4 md:p-6 lg:p-8">
        <div className="max-w-6xl mx-auto">
          <h1 style={{ color: "#ffffff" }} className="text-3xl font-semibold mb-6">Verifikasi Pesanan Kamar</h1>
          <div className="text-center py-12">
            <p style={{ color: "#77717A" }}>Memuat pesanan...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main style={{ minHeight: "100vh", backgroundColor: "#FFF1F5" }} className="p-4 md:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 style={{ color: "#ffffff" }} className="text-3xl font-semibold">Verifikasi Pesanan Kamar</h1>
          <p style={{ color: "#77717A" }} className="mt-2">Kelola dan setujui pesanan dari calon penyewa</p>
        </div>

        {/* Success Message */}
        {success && (
          <div style={{ backgroundColor: "#E8F5E9", borderColor: "#C8E6C9", color: "#2E7D32" }} className="mb-6 flex items-start gap-3 border rounded-lg px-4 py-3">
            <Check className="mt-0.5 flex-shrink-0" size={20} />
            <p className="text-sm">{success}</p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div style={{ backgroundColor: "#FFEBEE", borderColor: "#FFCDD2", color: "#C62828" }} className="mb-6 flex items-start gap-3 border rounded-lg px-4 py-3">
            <AlertCircle className="mt-0.5 flex-shrink-0" size={20} />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* Bookings List */}
        {bookings.length > 0 ? (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <div style={{ backgroundColor: "rgba(255,255,255,0.55)", borderRadius: "0.5rem" }} key={booking.id} className="p-6">
                {/* Booking Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <div>
                    <p style={{ color: "#77717A" }} className="text-xs uppercase tracking-wide font-medium mb-2">Nomor Pesanan</p>
                    <p style={{ color: "#ffffff" }} className="text-lg font-semibold">#{booking.id}</p>
                  </div>
                  <div>
                    <p style={{ color: "#77717A" }} className="text-xs uppercase tracking-wide font-medium mb-2">Kamar</p>
                    <p style={{ color: "#ffffff" }} className="text-lg font-semibold">Kamar {booking.kamarId}</p>
                  </div>
                  <div>
                    <p style={{ color: "#77717A" }} className="text-xs uppercase tracking-wide font-medium mb-2">Tanggal Masuk</p>
                    <p style={{ color: "#ffffff" }} className="text-lg font-semibold flex items-center gap-2">
                      <Calendar size={16} />
                      {new Date(booking.tanggalMasuk).toLocaleDateString('id-ID')}
                    </p>
                  </div>
                  <div>
                    <p style={{ color: "#77717A" }} className="text-xs uppercase tracking-wide font-medium mb-2">Durasi</p>
                    <p style={{ color: "#ffffff" }} className="text-lg font-semibold">{booking.durasiButlan} Bulan</p>
                  </div>
                </div>

                {/* Penyewa Info */}
                <div style={{ backgroundColor: "#F8C8D8" }} className="rounded-lg p-4 mb-6 flex items-center gap-3">
                  <div style={{ backgroundColor: "#E88BA8", color: "white" }} className="p-2 rounded-lg flex-shrink-0">
                    <User size={20} />
                  </div>
                  <div>
                    <p style={{ color: "#77717A" }} className="text-xs mb-1">Penyewa (ID: {booking.userId})</p>
                    <p style={{ color: "#ffffff" }} className="font-medium">Lihat detail di halaman Data Penyewa</p>
                  </div>
                </div>

                {/* Confirmation Dialog */}
                {confirmingId === booking.id && confirmAction ? (
                  <div style={{ backgroundColor: "#FFF1F5", borderColor: "#F2DCE5" }} className="border rounded-lg p-4 mb-4">
                    <p style={{ color: "#ffffff" }} className="font-medium mb-3">
                      {confirmAction === "approve" ? "Setujui pesanan ini?" : "Tolak pesanan ini?"}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="secondary"
                        onClick={() => {
                          setConfirmingId(null);
                          setConfirmAction(null);
                        }}
                        className="flex-1"
                      >
                        Batal
                      </Button>
                      <Button
                        onClick={() => {
                          if (confirmAction === "approve") {
                            handleApprove(booking.id);
                          } else {
                            handleReject(booking.id);
                          }
                        }}
                        disabled={approving === booking.id || rejecting === booking.id}
                        className="flex-1"
                      >
                        {approving === booking.id || rejecting === booking.id ? "Memproses..." : "Konfirmasi"}
                      </Button>
                    </div>
                  </div>
                ) : null}

                {/* Action Buttons */}
                {confirmingId !== booking.id && (
                  <div className="flex gap-3">
                    <Button
                      onClick={() => {
                        setConfirmingId(booking.id);
                        setConfirmAction("approve");
                      }}
                      disabled={approving === booking.id || rejecting === booking.id}
                      className="flex-1 flex items-center justify-center gap-2"
                      style={{ backgroundColor: "#E88BA8", color: "white" }}
                    >
                      <Check size={18} />
                      Setujui
                    </Button>
                    <Button
                      onClick={() => {
                        setConfirmingId(booking.id);
                        setConfirmAction("reject");
                      }}
                      disabled={approving === booking.id || rejecting === booking.id}
                      variant="secondary"
                      className="flex-1 flex items-center justify-center gap-2"
                    >
                      <X size={18} />
                      Tolak
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div style={{ backgroundColor: "rgba(255,255,255,0.55)", borderRadius: "0.5rem" }} className="text-center py-12 px-6">
            <AlertCircle style={{ color: "#F2DCE5" }} className="mx-auto mb-3" size={40} />
            <p style={{ color: "#77717A" }} className="mb-4">Tidak ada pesanan yang menunggu verifikasi</p>
            <Link to="/admin/dashboard">
              <Button style={{ backgroundColor: "#E88BA8", color: "white" }}>
                Kembali ke Dashboard
              </Button>
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
