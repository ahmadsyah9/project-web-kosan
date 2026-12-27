import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, FileText, CheckCircle, XCircle, Eye, Download } from "lucide-react";
import PageHeader from "./components/PageHeader";
import api from "../../lib/api";
import { Badge } from "../../components/UI";

function getErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null) {
    const anyErr = error as any;
    return (
      anyErr?.response?.data?.message ||
      anyErr?.response?.data?.error ||
      anyErr?.message ||
      "Terjadi error"
    );
  }
  return "Terjadi error";
}

interface Pembayaran {
  id: number;
  tagihanId: number;
  namaPenyewa?: string;
  kamarNomor?: string;
  jumlah: number;
  metode: string;
  status: string;
  tanggalBayar?: string;
  createdAt: string;
  approvedBy?: number;
  approvedAt?: string;
  catatanAdmin?: string;
  buktiTransfer?: string | null;
}

const T = {
  ink: "rgba(20,5,30,0.9)", inkSoft: "rgba(20,5,30,0.88)",
  blush: "#ff7eb6", blushDeep: "rgba(255,255,255,0.55)", roseLine: "rgba(255,255,255,0.35)",
  pinkVivid: "rgba(20,5,30,0.9)", textSub: "rgba(60,10,40,0.65)",
  fontUi: '"Poppins", system-ui, sans-serif',
  fontDisp: '"Poppins", system-ui, sans-serif',
};

const css = `
  .pb-card { background:rgba(255,255,255,0.55); backdrop-filter:blur(40px) saturate(200%); -webkit-backdrop-filter:blur(40px) saturate(200%); border:1px solid rgba(255,255,255,0.5); border-radius:16px; box-shadow:0 4px 20px rgba(180,60,100,0.1),inset 0 1px 0 rgba(60,10,40,0.5); }
  .pb-field { background:rgba(255,255,255,0.55); backdrop-filter:blur(10px); border:1px solid rgba(255,255,255,0.5); border-radius:12px; padding:9px 14px; color:rgba(35,18,28,0.82); font-family:${T.fontUi}; font-size:.88rem; width:100%; }
  .pb-field::placeholder { color:rgba(55,45,50,0.58); }
  .pb-field:focus { outline:none; border-color:rgba(20,5,30,0.88); box-shadow:0 0 0 3px rgba(255,255,255,0.12); }
  .pb-pill { padding:6px 14px; border-radius:99px; font-size:.8rem; font-weight:600; border:1.5px solid rgba(255,255,255,0.45); background:rgba(255,255,255,0.55); color:rgba(20,5,30,0.88); cursor:pointer; transition:all 150ms; white-space:nowrap; backdrop-filter:blur(8px); }
  .pb-pill.active { background:rgba(255,255,255,0.2); color:#fff; border-color:rgba(255,255,255,0.5); }
  .pb-pill:not(.active):hover { border-color:rgba(60,10,40,0.65); background:rgba(255,255,255,0.55); }
  .pb-row { transition:background-color .15s; }
  .pb-row:hover { background-color:rgba(255,255,255,0.12) !important; }
  .pb-modal { background:rgba(255,255,255,0.55); backdrop-filter:blur(40px) saturate(200%); -webkit-backdrop-filter:blur(40px) saturate(200%); border:1px solid rgba(255,255,255,0.55); border-radius:20px; box-shadow:0 20px 60px rgba(0,0,0,0.18),inset 0 1px 0 rgba(255,255,255,0.7); }
  .pb-btn-blk { display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:9px 20px;border-radius:9px;background:rgba(20,5,15,0.78);color:#fff;font-weight:700;font-size:.85rem;font-family:${T.fontUi};border:1px solid rgba(255,255,255,0.2);cursor:pointer;backdrop-filter:blur(12px);transition:background 160ms; }
  .pb-btn-blk:hover { background:rgba(40,10,25,0.9); }
  .pb-btn-blk:disabled { opacity:.5;cursor:not-allowed; }
  .pb-btn-sec { display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:9px 20px;border-radius:9px;background:rgba(255,255,255,0.55);color:rgba(20,5,30,0.88);font-weight:600;font-size:.85rem;font-family:${T.fontUi};border:1.5px solid rgba(255,255,255,0.45);cursor:pointer;backdrop-filter:blur(10px);transition:all 160ms; }
  .pb-btn-sec:hover { border-color:rgba(60,10,40,0.65); background:rgba(255,255,255,0.55); }
`;

const filters = [
  ["ALL", "Semua"],
  ["SUKSES", "Lunas"],
  ["PENDING", "Pending"],
  ["MENUNGGU_VERIFIKASI", "Verifikasi"],
  ["GAGAL", "Ditolak"],
] as const;

const statusMap: Record<string, { variant: "success" | "warning" | "danger"; label: string }> = {
  SUKSES: { variant: "success", label: "Lunas" },
  PENDING: { variant: "warning", label: "Pending" },
  MENUNGGU_VERIFIKASI: { variant: "warning", label: "Menunggu Verifikasi" },
  GAGAL: { variant: "danger", label: "Ditolak" },
};

const formatTanggal = (tanggal: string) => new Date(tanggal).toLocaleDateString("id-ID");
const rupiah = (nilai: number) => `Rp ${nilai.toLocaleString("id-ID")}`;

const buttonClass = "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition";
const softButton = { backgroundColor: "rgba(255,255,255,0.1)", border: `1px solid rgba(255,255,255,0.55)`, color: "rgba(20,5,30,0.9)" };

export default function Pembayaran({ embedded = false }: { embedded?: boolean }) {
  const [searchParams] = useSearchParams();
  const initialFilter = searchParams.get("filter");
  const [pembayaran, setPembayaran] = useState<Pembayaran[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"ALL" | "SUKSES" | "PENDING" | "GAGAL" | "MENUNGGU_VERIFIKASI">(
    embedded || initialFilter === "MENUNGGU_VERIFIKASI"
      ? "MENUNGGU_VERIFIKASI"
      : "ALL"
  );
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [rejectMode, setRejectMode] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [approving, setApproving] = useState<number | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const response = await api.get("/pembayaran");
      const result = response.data;
      const all = Array.isArray(result.data) ? result.data : [];
      setPembayaran(all.sort((a: Pembayaran, b: Pembayaran) =>
        new Date(b.tanggalBayar || b.createdAt).getTime() -
        new Date(a.tanggalBayar || a.createdAt).getTime()
      ));
    } catch (err) {
      console.error("Error fetching pembayaran:", err);
      setPembayaran([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 20000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleApprove = async (pembayaranId: number) => {
    setApproving(pembayaranId);
    try {
      await api.put(`/pembayaran/${pembayaranId}/approve`, {});
      await fetchData();
      setSelectedId(null);
      setRejectMode(null);
      if ("BroadcastChannel" in window) {
        const channel = new BroadcastChannel("kosan-payment-status");
        channel.postMessage({
          type: "PAYMENT_STATUS_CHANGED",
          pembayaranId,
          status: "SUKSES",
        });
        channel.close();
      }
    } catch (error) {
      alert("Gagal menyetujui pembayaran: " + getErrorMessage(error));
    } finally {
      setApproving(null);
    }
  };

  const handleReject = async (pembayaranId: number) => {
    if (!rejectReason.trim()) { alert("Masukkan alasan penolakan"); return; }
    setApproving(pembayaranId);
    try {
      await api.put(`/pembayaran/${pembayaranId}/reject`, { catatanAdmin: rejectReason });
      await fetchData();
      setRejectReason(""); setRejectMode(null); setSelectedId(null);
      if ("BroadcastChannel" in window) {
        const channel = new BroadcastChannel("kosan-payment-status");
        channel.postMessage({
          type: "PAYMENT_STATUS_CHANGED",
          pembayaranId,
          status: "GAGAL",
        });
        channel.close();
      }
    } catch (error) {
      alert("Gagal menolak pembayaran: " + getErrorMessage(error));
    } finally {
      setApproving(null);
    }
  };

  const perluVerifikasi = (p: Pembayaran) =>
    p.status === "MENUNGGU_VERIFIKASI" || (p.status === "PENDING" && Boolean(p.buktiTransfer));

  const filtered = pembayaran.filter((item) => {
    const keyword = query.toLowerCase();
    const matchesQuery =
      item.metode.toLowerCase().includes(keyword) ||
      item.jumlah.toString().includes(query) ||
      (item.namaPenyewa || "").toLowerCase().includes(keyword);
    const matchesFilter = filter === "ALL" || (filter === "MENUNGGU_VERIFIKASI" ? perluVerifikasi(item) : item.status === filter);
    return matchesQuery && matchesFilter;
  });

  const verificationCount = pembayaran.filter((item) => perluVerifikasi(item)).length;

  const totalLunas = pembayaran.filter(p => p.status === "SUKSES").reduce((sum, p) => sum + p.jumlah, 0);
  const stats = [
    { label: "Total Transaksi", value: pembayaran.length,                                                    dot: "black" },
    { label: "Total Lunas",     value: rupiah(totalLunas),                                                   dot: "black" },
    { label: "Menunggu",        value: pembayaran.filter(p => p.status === "PENDING" || p.status === "MENUNGGU_VERIFIKASI").length, dot: "black" },
    { label: "Ditolak",         value: pembayaran.filter(p => p.status === "GAGAL").length,                  dot: "black" },
  ];

  const selected = filtered.find(item => item.id === selectedId);
  const mainStyle: React.CSSProperties = embedded
    ? { fontFamily: T.fontUi }
    : { minHeight: "100vh", backgroundColor: T.blush, padding: "24px 20px", fontFamily: T.fontUi };

  if (loading) {
    return (
      <main style={mainStyle}>
        <p style={{ textAlign:"center", fontSize:"0.88rem", color:T.textSub }}>Memuat…</p>
      </main>
    );
  }

  return (
    <main style={mainStyle}>
      <style>{css}</style>
      <div style={{ maxWidth: embedded ? "100%" : 1280, margin: "0 auto" }}>
        {!embedded && (
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
          <PageHeader title="Pembayaran" subtitle="Semua transaksi pembayaran dari penyewa" />
          </div>
        )}

        {/* Stats */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))", gap:16, marginBottom:24 }}>
          {stats.map((s) => (
            <div key={s.label} className="pb-card" style={{ padding:"18px 20px" }}>
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:8 }}>
                <span style={{ fontSize:"0.82rem", fontWeight:600, color:T.textSub }}>{s.label}</span>
                <span style={{ width:8, height:8, borderRadius:"50%", backgroundColor:s.dot, display:"inline-block" }} />
              </div>
              <p style={{ fontFamily:T.fontDisp, fontSize:"1.6rem", fontWeight:700, color:T.ink, lineHeight:1 }}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Filter & Search */}
        <div style={{ display:"flex", flexWrap:"wrap", gap:12, marginBottom:20, alignItems:"center" }}>
          <div style={{ position:"relative", flex:1, minWidth:200 }}>
            <input type="text" placeholder="Cari nama penyewa atau pembayaran..." className="pb-field" style={{ paddingLeft:38 }} value={query} onChange={(e) => setQuery(e.target.value)} />
            <Search size={15} style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:T.textSub, pointerEvents:"none" }} />
          </div>
          <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
            {filters.map(([value, label]) => (
              <button key={value} onClick={() => setFilter(value)} className={`pb-pill${filter===value?" active":""}`}>
                {value === "MENUNGGU_VERIFIKASI" && verificationCount > 0
                  ? `Verifikasi (${verificationCount})`
                  : label}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        {filtered.length > 0 ? (
          <div className="pb-card" style={{ overflow:"hidden", padding:0 }}>
            <div style={{ overflowX:"auto" }}>
              <table style={{ width:"100%", borderCollapse:"collapse" }}>
                <thead style={{ backgroundColor:T.blushDeep, borderBottom:`1px solid ${T.roseLine}` }}>
                  <tr>
                    {["No","Tanggal","Nama Penyewa","Kamar","Nominal","Metode","Status","Aksi"].map((h) => (
                      <th key={h} style={{ padding:"12px 20px", textAlign:"left", fontSize:"0.75rem", fontWeight:700, color:T.textSub, letterSpacing:"0.06em" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item, index) => (
                    <tr key={item.id} className="pb-row" style={{ borderBottom:`1px solid ${T.roseLine}` }}>
                      <td style={{ padding:"13px 20px", fontSize:"0.82rem", color:T.textSub }}>{String(index+1).padStart(2,"0")}</td>
                      <td style={{ padding:"13px 20px", fontSize:"0.85rem", color:T.ink }}>{formatTanggal(item.tanggalBayar || item.createdAt)}</td>
                      <td style={{ padding:"13px 20px", fontSize:"0.88rem", fontWeight:700, color:T.ink }}>{item.namaPenyewa || "-"}</td>
                      <td style={{ padding:"13px 20px", fontSize:"0.88rem", fontWeight:700, color:T.ink }}>{item.kamarNomor || "-"}</td>
                      <td style={{ padding:"13px 20px", fontSize:"0.88rem", fontWeight:700, color:T.ink }}>{rupiah(item.jumlah)}</td>
                      <td style={{ padding:"13px 20px", fontSize:"0.85rem", color:T.textSub }}>{item.metode === "TRANSFER_BANK" ? "Transfer Bank" : item.metode}</td>
                      <td style={{ padding:"13px 20px" }}>
                        <Badge variant={statusMap[item.status]?.variant ?? "default"} size="sm">{statusMap[item.status]?.label ?? item.status}</Badge>
                      </td>
                      <td style={{ padding:"13px 20px" }}>
                        <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                          {item.buktiTransfer && (
                            <button
                              type="button"
                              onClick={() => setPreviewImage(item.buktiTransfer || null)}
                              className={buttonClass}
                              style={softButton}
                              title="Lihat bukti pembayaran"
                            >
                              <Eye size={14} /> Bukti
                            </button>
                          )}
                          <button onClick={() => setSelectedId(selectedId === item.id ? null : item.id)} className={buttonClass} style={softButton}>
                            <FileText size={14} /> {selectedId === item.id ? "Tutup" : "Detail"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {selected && (
              <div style={{ padding:"24px", backgroundColor:T.blushDeep, borderTop:`1px solid ${T.roseLine}` }}>
                <div style={{ maxWidth:800 }}>
                  <h3 style={{ textAlign:"left", fontFamily:T.fontDisp, fontSize:"1.3rem", fontWeight:600, color:T.ink, marginBottom:20 }}>
                    Detail Pembayaran #{selected.id}
                  </h3>
                  <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))", gap:12, marginBottom:20 }}>
                    {[
                      ["Tagihan ID", `#${selected.tagihanId}`],
                      ["Nama Penyewa", selected.namaPenyewa || "-"],
                      ["Kamar", selected.kamarNomor || "-"],
                      ["Nominal", rupiah(selected.jumlah)],
                      ["Tanggal", selected.tanggalBayar ? formatTanggal(selected.tanggalBayar) : "-"],
                      ["Metode", selected.metode],
                    ].map(([label, value]) => (
                      <div key={label} className="pb-card" style={{ padding:"14px 16px" }}>
                        <p style={{ fontSize:"0.75rem", color:T.textSub, marginBottom:4 }}>{label}</p>
                        <p style={{ fontSize:"1rem", fontWeight:700, color:T.ink }}>{value}</p>
                      </div>
                    ))}
                  </div>

                  <div style={{ marginBottom:20 }}>
                    <p style={{ fontSize:"0.82rem", fontWeight:700, color:T.ink, marginBottom:10 }}>Bukti Pembayaran</p>
                    {!selected.buktiTransfer ? (
                      <p style={{ fontSize:"0.85rem", color:T.textSub }}>Belum ada bukti pembayaran</p>
                    ) : selected.buktiTransfer.startsWith("data:") ? (
                      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                        <img src={selected.buktiTransfer} alt={`Bukti #${selected.id}`} onClick={() => setPreviewImage(selected.buktiTransfer || null)}
                          style={{ maxHeight:200, maxWidth:300, objectFit:"contain", borderRadius:12, border:`1px solid ${T.roseLine}`, cursor:"pointer" }} />
                        <div style={{ display:"flex", gap:8 }}>
                          <button onClick={() => setPreviewImage(selected.buktiTransfer || null)} className={buttonClass} style={softButton}><Eye size={14} /> Perbesar</button>
                          <a href={selected.buktiTransfer} download={`bukti-${selected.id}.png`} className={buttonClass} style={{ backgroundColor:T.pinkVivid, color:"#fff" }}><Download size={14} /> Download</a>
                        </div>
                      </div>
                    ) : (
                      <a href={selected.buktiTransfer} target="_blank" rel="noopener noreferrer" className={buttonClass} style={softButton}><FileText size={14} /> Lihat Bukti</a>
                    )}
                  </div>

                  {perluVerifikasi(selected) && (
                    <div style={{ borderTop:`1px solid ${T.roseLine}`, paddingTop:20 }}>
                      {rejectMode === selected.id ? (
                        <div style={{ display:"flex", flexDirection:"column", gap:10, maxWidth:500 }}>
                          <label style={{ fontSize:"0.82rem", fontWeight:700, color:T.ink }}>Alasan Penolakan:</label>
                          <textarea value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="Jelaskan alasan penolakan..." className="pb-field" rows={3} />
                          <div style={{ display:"flex", gap:10 }}>
                            <button onClick={() => { setRejectMode(null); setRejectReason(""); }} className="pb-btn-sec" style={{ flex:1 }}>Batal</button>
                            <button onClick={() => handleReject(selected.id)} disabled={approving === selected.id} className="pb-btn-blk" style={{ flex:1 }}>
                              {approving === selected.id ? "Menolak…" : "Konfirmasi Penolakan"}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div style={{ display:"flex", flexWrap:"wrap", gap:10 }}>
                          <button onClick={() => handleApprove(selected.id)} disabled={approving === selected.id} className={buttonClass} style={{ flex:1, minWidth:160, padding:"12px 20px", backgroundColor:"#15803D", color:"#fff", fontWeight:700 }}>
                            <CheckCircle size={17} /> {approving === selected.id ? "Menyetujui…" : "Setujui Pembayaran"}
                          </button>
                          <button onClick={() => { setRejectMode(selected.id); setRejectReason(""); }} className={buttonClass} style={{ flex:1, minWidth:160, padding:"12px 20px", backgroundColor:T.ink, color:"#fff", fontWeight:700 }}>
                            <XCircle size={17} /> Tolak Pembayaran
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {selected.catatanAdmin && (
                    <div className="pb-card" style={{ marginTop:16, padding:"14px 16px", backgroundColor:"#FFF7ED" }}>
                      <p style={{ fontSize:"0.78rem", fontWeight:700, color:"#C2410C", marginBottom:4 }}>Catatan Admin:</p>
                      <p style={{ fontSize:"0.85rem", color:T.textSub }}>{selected.catatanAdmin}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="pb-card" style={{ padding:"40px 20px", textAlign:"center" }}>
            <p style={{ color:T.textSub }}>Tidak ada pembayaran dengan filter ini</p>
          </div>
        )}
      </div>

      {previewImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Bukti pembayaran"
          style={{ position:"fixed", inset:0, backgroundColor:"rgba(0,0,0,0.75)", display:"flex", alignItems:"center", justifyContent:"center", padding:16, zIndex:50 }}
          onClick={() => setPreviewImage(null)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setPreviewImage(null);
          }}
        >
          <div style={{ maxWidth:640, maxHeight:"90vh", width:"100%", overflow:"auto" }} onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setPreviewImage(null)} style={{ color:"#fff", marginBottom:16, background:"none", border:"none", cursor:"pointer", fontFamily:T.fontUi, fontSize:"0.9rem" }}>✕ Tutup</button>
            <img src={previewImage} alt="Bukti" style={{ width:"100%", borderRadius:16 }} />
            <a href={previewImage} download="bukti.png" className={buttonClass} style={{ marginTop:12, backgroundColor:T.pinkVivid, color:"#fff" }}>Download</a>
          </div>
        </div>
      )}
    </main>
  );
}
