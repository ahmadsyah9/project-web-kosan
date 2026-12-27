import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Check, X, Calendar, User, AlertCircle } from "lucide-react";
import bookingService from "../../services/bookingService";
import type { Booking } from "../../types/auth";

const T = {
  ink:     "rgba(20,5,30,0.9)",
  inkSoft: "rgba(40,10,25,0.75)",
  textSub: "rgba(60,10,40,0.65)",
  blush:   "#ff7eb6",
  fontUi:  '"Poppins", system-ui, sans-serif',
  fontDisp:'"Poppins", system-ui, sans-serif',
};

const css = `
  .ba-card { background:rgba(255,255,255,0.55); backdrop-filter:blur(40px) saturate(200%); -webkit-backdrop-filter:blur(40px) saturate(200%); border:1px solid rgba(255,255,255,0.5); border-radius:18px; box-shadow:0 4px 20px rgba(180,60,100,0.1),inset 0 1px 0 rgba(255,255,255,0.7); }
  .ba-card:hover { box-shadow:0 8px 28px rgba(180,60,100,0.16),inset 0 1px 0 rgba(255,255,255,0.8); }
  .ba-info { background:rgba(255,255,255,0.3); border:1px solid rgba(255,255,255,0.5); border-radius:14px; padding:14px 18px; display:flex; align-items:center; gap:14px; }
  .ba-confirm { background:rgba(255,255,255,0.35); border:1px solid rgba(255,255,255,0.55); border-radius:14px; padding:16px 20px; }
  .ba-btn-approve { display:inline-flex; align-items:center; justify-content:center; gap:7px; padding:10px 22px; border-radius:10px; background:#15803D; color:#fff; font-weight:700; font-size:.85rem; font-family:${T.fontUi}; border:none; cursor:pointer; transition:background 160ms,transform 160ms; flex:1; min-width:140px; }
  .ba-btn-approve:hover { background:#166534; transform:translateY(-1px); }
  .ba-btn-approve:disabled { opacity:.5; cursor:not-allowed; transform:none; }
  .ba-btn-reject { display:inline-flex; align-items:center; justify-content:center; gap:7px; padding:10px 22px; border-radius:10px; background:rgba(220,38,38,0.12); color:#DC2626; font-weight:700; font-size:.85rem; font-family:${T.fontUi}; border:1.5px solid rgba(220,38,38,0.35); cursor:pointer; transition:all 160ms; flex:1; min-width:140px; }
  .ba-btn-reject:hover { background:rgba(220,38,38,0.22); }
  .ba-btn-reject:disabled { opacity:.5; cursor:not-allowed; }
  .ba-btn-sec { display:inline-flex; align-items:center; justify-content:center; gap:7px; padding:10px 22px; border-radius:10px; background:rgba(255,255,255,0.15); color:${T.inkSoft}; font-weight:600; font-size:.85rem; font-family:${T.fontUi}; border:1.5px solid rgba(255,255,255,0.45); cursor:pointer; transition:all 160ms; }
  .ba-btn-sec:hover { background:rgba(255,255,255,0.35); }
  .ba-btn-dark { display:inline-flex; align-items:center; justify-content:center; gap:7px; padding:10px 22px; border-radius:10px; background:rgba(20,5,15,0.78); color:#fff; font-weight:700; font-size:.85rem; font-family:${T.fontUi}; border:1px solid rgba(255,255,255,0.12); cursor:pointer; transition:background 160ms,transform 160ms; }
  .ba-btn-dark:hover { background:rgba(40,10,25,0.9); transform:translateY(-1px); }
  .ba-label { font-size:.72rem; font-weight:700; color:${T.textSub}; letter-spacing:.07em; text-transform:uppercase; margin-bottom:4px; }
  .ba-value { font-size:1.1rem; font-weight:700; color:${T.ink}; display:flex; align-items:center; gap:6px; }
`;

export default function BookingApprovalDashboard() {
  const [bookings,     setBookings]     = useState<Booking[]>([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState("");
  const [approving,    setApproving]    = useState<number | null>(null);
  const [rejecting,    setRejecting]    = useState<number | null>(null);
  const [success,      setSuccess]      = useState("");
  const [confirmingId, setConfirmingId] = useState<number | null>(null);
  const [confirmAction,setConfirmAction]= useState<"approve" | "reject" | null>(null);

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
    const interval = setInterval(fetchPendingBookings, 15000);
    return () => clearInterval(interval);
  }, []);

  async function handleApprove(bookingId: number) {
    setApproving(bookingId);
    try {
      await bookingService.approveBooking(bookingId);
      setSuccess("Pesanan berhasil disetujui!");
      setBookings(bookings.filter(b => b.id !== bookingId));
      setConfirmingId(null); setConfirmAction(null);
      if ("BroadcastChannel" in window) {
        const channel = new BroadcastChannel("kosan-payment-status");
        channel.postMessage({ type: "BOOKING_STATUS_CHANGED", bookingId, status: "REJECTED" });
        channel.close();
      }
      if ("BroadcastChannel" in window) {
        const channel = new BroadcastChannel("kosan-payment-status");
        channel.postMessage({ type: "BOOKING_STATUS_CHANGED", bookingId, status: "APPROVED" });
        channel.close();
      }
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal approve pesanan");
    } finally { setApproving(null); }
  }

  async function handleReject(bookingId: number) {
    setRejecting(bookingId);
    try {
      await bookingService.rejectBooking(bookingId);
      setSuccess("Pesanan berhasil ditolak!");
      setBookings(bookings.filter(b => b.id !== bookingId));
      setConfirmingId(null); setConfirmAction(null);
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal reject pesanan");
    } finally { setRejecting(null); }
  }

  if (loading) {
    return (
      <main style={{ minHeight:"100vh", backgroundColor:T.blush, padding:"32px 24px", fontFamily:T.fontUi }}>
        <p style={{ textAlign:"center", fontSize:"0.88rem", color:T.textSub }}>Memuat pesanan…</p>
      </main>
    );
  }

  return (
    <main style={{ minHeight:"100vh", backgroundColor:T.blush, padding:"24px 20px", fontFamily:T.fontUi }}>
      <style>{css}</style>
      <div style={{ maxWidth:900, margin:"0 auto" }}>

        {/* Header */}
        <header style={{ marginBottom:28 }}>
          <p style={{ fontSize:".72rem", fontWeight:700, color:T.textSub, letterSpacing:".08em", marginBottom:6 }}>
            ADMIN PANEL
          </p>
          <h1 style={{ textAlign:"left", fontFamily:T.fontDisp, fontSize:"clamp(1.7rem,4vw,2.3rem)", fontWeight:700, color:T.ink, margin:0, lineHeight:1.15 }}>
            Verifikasi Pesanan
          </h1>
          <p style={{ fontSize:".85rem", color:T.textSub, marginTop:6 }}>Kelola dan setujui pesanan dari calon penyewa</p>
        </header>

        {/* Notifikasi sukses */}
        {success && (
          <div style={{ background:"rgba(21,128,61,0.12)", border:"1.5px solid rgba(21,128,61,0.4)", color:"#15803D", borderRadius:12, padding:"12px 18px", marginBottom:18, display:"flex", alignItems:"center", gap:10, fontSize:".88rem", fontWeight:600 }}>
            <Check size={18} /> {success}
          </div>
        )}

        {/* Notifikasi error */}
        {error && (
          <div style={{ background:"rgba(220,38,38,0.1)", border:"1.5px solid rgba(220,38,38,0.35)", color:"#DC2626", borderRadius:12, padding:"12px 18px", marginBottom:18, display:"flex", alignItems:"center", gap:10, fontSize:".88rem", fontWeight:600 }}>
            <AlertCircle size={18} /> {error}
          </div>
        )}

        {/* List booking */}
        {bookings.length > 0 ? (
          <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
            {bookings.map((booking) => (
              <div key={booking.id} className="ba-card" style={{ padding:"24px" }}>
                {/* Grid info */}
                <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))", gap:16, marginBottom:20 }}>
                  <div><p className="ba-label">No. Pesanan</p><p className="ba-value">#{booking.id}</p></div>
                  <div><p className="ba-label">Kamar</p><p className="ba-value">Kamar {booking.kamarId}</p></div>
                  <div>
                    <p className="ba-label">Tanggal Masuk</p>
                    <p className="ba-value"><Calendar size={15} /> {new Date(booking.tanggalMasuk).toLocaleDateString("id-ID")}</p>
                  </div>
                  <div><p className="ba-label">Durasi</p><p className="ba-value">{booking.durasiButlan} Bulan</p></div>
                </div>

                {/* Info penyewa */}
                <div className="ba-info" style={{ marginBottom:20 }}>
                  <div style={{ width:40, height:40, borderRadius:10, backgroundColor:"rgba(255,255,255,0.4)", border:"1px solid rgba(255,255,255,0.6)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                    <User size={20} color={T.ink} />
                  </div>
                  <div>
                    <p style={{ fontSize:".75rem", color:T.textSub, marginBottom:2 }}>Penyewa (ID: {booking.userId})</p>
                    <p style={{ fontSize:".88rem", fontWeight:600, color:T.ink }}>Lihat detail di halaman Data Penyewa</p>
                  </div>
                </div>

                {/* Konfirmasi aksi */}
                {confirmingId === booking.id && confirmAction && (
                  <div className="ba-confirm" style={{ marginBottom:16 }}>
                    <p style={{ fontSize:".9rem", fontWeight:600, color:T.ink, marginBottom:14 }}>
                      {confirmAction === "approve" ? "Setujui pesanan ini?" : "Tolak pesanan ini?"}
                    </p>
                    <div style={{ display:"flex", gap:10 }}>
                      <button className="ba-btn-sec" style={{ flex:1 }} onClick={() => { setConfirmingId(null); setConfirmAction(null); }}>
                        Batal
                      </button>
                      <button
                        className={confirmAction === "approve" ? "ba-btn-approve" : "ba-btn-reject"}
                        style={{ flex:1 }}
                        disabled={approving === booking.id || rejecting === booking.id}
                        onClick={() => confirmAction === "approve" ? handleApprove(booking.id) : handleReject(booking.id)}
                      >
                        {approving === booking.id || rejecting === booking.id ? "Memproses…" : "Konfirmasi"}
                      </button>
                    </div>
                  </div>
                )}

                {/* Tombol aksi */}
                {confirmingId !== booking.id && (
                  <div style={{ display:"flex", gap:12 }}>
                    <button
                      className="ba-btn-approve"
                      disabled={approving === booking.id || rejecting === booking.id}
                      onClick={() => { setConfirmingId(booking.id); setConfirmAction("approve"); }}
                    >
                      <Check size={17} /> Setujui
                    </button>
                    <button
                      className="ba-btn-reject"
                      disabled={approving === booking.id || rejecting === booking.id}
                      onClick={() => { setConfirmingId(booking.id); setConfirmAction("reject"); }}
                    >
                      <X size={17} /> Tolak
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="ba-card" style={{ padding:"52px 24px", textAlign:"center" }}>
            <AlertCircle size={40} style={{ color:"rgba(255,255,255,0.4)", margin:"0 auto 12px" }} />
            <p style={{ color:T.textSub, fontSize:".9rem", marginBottom:20 }}>Tidak ada pesanan yang menunggu verifikasi</p>
            <Link to="/admin">
              <button className="ba-btn-dark">Kembali ke Dashboard</button>
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
