import { Card, GlassPage } from "../../components/GlassPage";
import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Clock, CheckCircle, XCircle, Bell } from "lucide-react";
import bookingService from "../../services/bookingService";
import { tagihanService } from "../../services/tagihanService";
import { pembayaranService } from "../../services/tagihanService";
import { getDueReminderStage, getDueReminderText } from "../../lib/dueReminder";
import { getDueReminderStatusKey } from "../../lib/dueReminder";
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

interface NotifikasiACCProps {
  accountId: number;
}

export default function NotifikasiACC({ accountId }: NotifikasiACCProps) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [paymentNotifications, setPaymentNotifications] = useState<Array<{
    id: number;
    status: "SUKSES" | "GAGAL";
    jumlah: number;
    catatanAdmin?: string | null;
  }>>([]);
  const [dueTagihans, setDueTagihans] = useState<Array<{
    id: number;
    kamarNomor?: string;
    jumlah: number;
    jatuhTempo: string;
    stage: "H-7" | "H-1" | "H+1" | "H+7";
  }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBookings = useCallback(async () => {
    try {
      setError("");
      const [data, tagihans, payments] = await Promise.all([
        bookingService.getUserBookings(),
        tagihanService.getMyTagihan(),
        pembayaranService.getMyPembayaran(),
      ]);
      setBookings(data);

      const resolvedPayments = (payments || [])
        .filter((payment) => payment.status === "SUKSES" || payment.status === "GAGAL")
        .map((payment) => ({
          id: payment.id,
          status: payment.status as "SUKSES" | "GAGAL",
          jumlah: payment.jumlah,
          catatanAdmin: payment.catatanAdmin,
        }));
      setPaymentNotifications(resolvedPayments);

      if (resolvedPayments.length > 0) {
        const paymentReadKey = `tenant-payment-read-${accountId}`;
        const existingIds = JSON.parse(localStorage.getItem(paymentReadKey) || "[]") as number[];
        const nextIds = Array.from(new Set([...existingIds, ...resolvedPayments.map((payment) => payment.id)]));
        localStorage.setItem(paymentReadKey, JSON.stringify(nextIds));
        window.dispatchEvent(new Event("tenant-notifications-read"));
      }

      const dueList = (tagihans || []).filter((tagihan) => {
        return tagihan.status === "BELUM_LUNAS"
          && getDueReminderStage(tagihan.jatuhTempo) !== null;
      }).map((tagihan) => ({
        id: tagihan.id,
        kamarNomor: tagihan.kamarNomor,
        jumlah: tagihan.jumlah,
        jatuhTempo: tagihan.jatuhTempo,
        stage: getDueReminderStage(tagihan.jatuhTempo)!,
      }));
      setDueTagihans(dueList);

      if (dueList.length > 0) {
        const dueReadKey = `tenant-due-read-${accountId}`;
        const existingIds = JSON.parse(localStorage.getItem(dueReadKey) || "[]") as number[];
        const nextIds = Array.from(new Set([
          ...existingIds,
          ...dueList.map((tagihan) =>
            getDueReminderStatusKey(tagihan.id, tagihan.stage)
          ),
        ]));
        localStorage.setItem(dueReadKey, JSON.stringify(nextIds));
        window.dispatchEvent(new Event("tenant-notifications-read"));
      }

      const resolvedIds = (data || [])
        .filter((booking) =>
          ["APPROVED", "REJECTED", "CANCELLED"].includes(
            String(booking.status || "").toUpperCase()
          )
        )
        .map((booking) => Number(booking.id));

      if (resolvedIds.length > 0) {
        const readKey = `tenant-notification-read-${accountId}`;
        const existingIds = JSON.parse(localStorage.getItem(readKey) || "[]") as number[];
        const nextIds = Array.from(new Set([...existingIds, ...resolvedIds]));
        localStorage.setItem(readKey, JSON.stringify(nextIds));
        window.dispatchEvent(new Event("tenant-notifications-read"));
      }
    } catch (err: any) {
      console.error("Error fetching bookings:", err);
      setError(err.response?.data?.message || "Gagal memuat notifikasi");
    } finally {
      setLoading(false);
    }
  }, [accountId]);

  useEffect(() => {
    fetchBookings();
    const interval = setInterval(fetchBookings, 10000);
    const channel = "BroadcastChannel" in window
      ? new BroadcastChannel("kosan-payment-status")
      : null;
    if (channel) channel.onmessage = (event) => {
      if (
        event.data?.type === "PAYMENT_STATUS_CHANGED"
        || event.data?.type === "BOOKING_STATUS_CHANGED"
      ) {
        fetchBookings();
      }
    };

    return () => {
      clearInterval(interval);
      channel?.close();
    };
  }, [fetchBookings]);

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
        {paymentNotifications.length > 0 && (
          <div className="space-y-4 mb-6">
            {paymentNotifications.map((payment) => (
              <Card key={`payment-${payment.id}`} variant="elevated" padding="lg">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-lg flex-shrink-0" style={{ backgroundColor: colors.pink_light }}>
                    {payment.status === "SUKSES"
                      ? <CheckCircle size={20} style={{ color: "#10b981" }} />
                      : <XCircle size={20} style={{ color: "#ef4444" }} />}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold" style={{ color: colors.text_primary, textAlign: "left" }}>
                      Pembayaran #{payment.id}
                    </h3>
                    <p className="text-sm mt-1" style={{ color: colors.text_secondary }}>
                      Pembayaran Rp {payment.jumlah.toLocaleString("id-ID")} telah{" "}
                      <strong>{payment.status === "SUKSES" ? "diverifikasi dan lunas" : "ditolak"}</strong>.
                    </p>
                    {payment.status === "GAGAL" && payment.catatanAdmin && (
                      <p className="text-sm mt-2" style={{ color: "#B91C1C" }}>
                        Catatan admin: {payment.catatanAdmin}
                      </p>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {dueTagihans.length > 0 && (
          <div className="space-y-4 mb-6">
            {dueTagihans.map((tagihan) => (
              <Card key={`tagihan-${tagihan.id}`} variant="elevated" padding="lg">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-lg flex-shrink-0" style={{ backgroundColor: colors.pink_light }}>
                    <Clock size={20} style={{ color: "#d97706" }} />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold" style={{ color: colors.text_primary, textAlign: "left" }}>
                      {getDueReminderText(tagihan.stage)}
                    </h3>
                    <p className="text-sm mt-1" style={{ color: colors.text_secondary }}>
                      Tagihan {tagihan.kamarNomor ? `Kamar ${tagihan.kamarNomor}` : "sewa"} sebesar Rp {tagihan.jumlah.toLocaleString("id-ID")} jatuh tempo pada {new Date(tagihan.jatuhTempo).toLocaleDateString("id-ID")}.
                    </p>
                    <Link
                      to={`/tagihan?bayar=${tagihan.id}`}
                      className="inline-flex items-center justify-center mt-4 px-4 py-2.5 rounded-lg text-sm font-bold"
                      style={{ backgroundColor: colors.pink_primary, color: "#FFFFFF" }}
                    >
                      {tagihan.stage === "H-7" || tagihan.stage === "H-1"
                        ? "Bayar Sekarang"
                        : "Lihat Tagihan"}
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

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
        ) : dueTagihans.length === 0 ? (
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
        ) : null}
      </div>
    </GlassPage>
  );
}
