import { useState, useEffect, useCallback } from "react";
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
  jumlah: number;
  metode: string;
  status: string;
  tanggalBayar?: string;
  createdAt: string;
  approvedBy?: number;
  approvedAt?: string;
  catatanAdmin?: string;
  buktiTransfer?: string;
}

const colors = {
  pink_primary: '#E88BA8',
  pink_soft: '#F8C8D8',
  pink_light: '#FFF1F5',
  pink_accent: '#D96B91',
  text_primary: '#29232A',
  text_secondary: '#77717A',
  border_soft: '#F2DCE5',
};

const glassStyles = `
  .lg-glass {
    border-radius: 24px;
    background: linear-gradient(135deg, rgba(255,255,255,.0), rgba(255,255,255,.0) 55%, rgba(255,255,255,.0));
    -webkit-backdrop-filter: blur(1px) saturate(180%);
    backdrop-filter: blur(4px) saturate(180%);
    border: 1px solid rgba(255,255,255,.7);
    box-shadow:
      0 10px 30px rgba(217,107,145,.18),
      inset 0 1px 1px rgba(255,255,255,.95),
      inset 0 -8px 20px rgba(255,255,255,.12);
  }
  .lg-field {
    background: rgba(255,255,255,.2);
    border: 1px solid rgba(255,255,255,.8);
    border-radius: 16px;
    box-shadow: 0 6px 20px rgba(217,107,145,.14), inset 0 1px 1px rgba(255,255,255,.95);
  }
  .lg-field:focus { outline: 2px solid #E88BA8; outline-offset: 1px; }
  .lg-row { transition: background-color .2s ease; }
  .lg-row:hover { background-color: rgba(255,255,255,.3); }
`;

const blobs = [
  { color: colors.pink_primary, className: "w-96 h-96 -top-24 -left-20" },
  { color: colors.pink_soft, className: "w-[30rem] h-[30rem] top-1/3 -right-32" },
  { color: colors.pink_accent, className: "w-72 h-72 top-52 left-1/3 opacity-50" },
  { color: colors.pink_soft, className: "w-96 h-96 -bottom-24 left-10" },
];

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

const buttonClass = "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-2xl text-sm font-medium transition";
const softButton = { backgroundColor: "rgba(255,255,255,.35)", border: `1px solid ${colors.pink_primary}`, color: colors.pink_accent };

export default function Pembayaran({ embedded = false }: { embedded?: boolean }) {
  const [pembayaran, setPembayaran] = useState<Pembayaran[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"ALL" | "SUKSES" | "PENDING" | "GAGAL" | "MENUNGGU_VERIFIKASI">(
    embedded ? "MENUNGGU_VERIFIKASI" : "ALL"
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
    } catch (error) {
      alert("Gagal menyetujui pembayaran: " + getErrorMessage(error));
    } finally {
      setApproving(null);
    }
  };

  const handleReject = async (pembayaranId: number) => {
    if (!rejectReason.trim()) {
      alert("Masukkan alasan penolakan");
      return;
    }
    setApproving(pembayaranId);
    try {
      await api.put(`/pembayaran/${pembayaranId}/reject`, { catatanAdmin: rejectReason });
      await fetchData();
      setRejectReason("");
      setRejectMode(null);
      setSelectedId(null);
    } catch (error) {
      alert("Gagal menolak pembayaran: " + getErrorMessage(error));
    } finally {
      setApproving(null);
    }
  };

  const perluVerifikasi = (p: Pembayaran) =>
    p.status === "MENUNGGU_VERIFIKASI" || (p.status === "PENDING" && Boolean(p.buktiTransfer));

  const filtered = pembayaran.filter((item) => {
    const matchesQuery =
      item.metode.toLowerCase().includes(query.toLowerCase()) ||
      item.jumlah.toString().includes(query);
    const matchesFilter =
      filter === "ALL" ||
      (filter === "MENUNGGU_VERIFIKASI" ? perluVerifikasi(item) : item.status === filter);
    return matchesQuery && matchesFilter;
  });

  const totalLunas = pembayaran
    .filter(p => p.status === "SUKSES")
    .reduce((sum, p) => sum + p.jumlah, 0);

  const stats = [
    { label: "Total Transaksi", value: pembayaran.length, color: colors.text_primary },
    { label: "Total Lunas", value: rupiah(totalLunas), color: "#D96B91" },
    { label: "Menunggu", value: pembayaran.filter(p => p.status === "PENDING" || p.status === "MENUNGGU_VERIFIKASI").length, color: "#E88BA8" },
    { label: "Ditolak", value: pembayaran.filter(p => p.status === "GAGAL").length, color: "#29232A" },
  ];

  const selected = filtered.find(item => item.id === selectedId);

  const mainClass = embedded ? "p-0" : "relative isolate min-h-screen p-4 md:p-6 lg:p-8";
  const mainStyle = embedded ? undefined : { backgroundColor: colors.pink_light };

  if (loading) {
    return (
      <main className={mainClass} style={mainStyle}>
        <p className="text-center" style={{ color: colors.text_secondary }}>Memuat...</p>
      </main>
    );
  }

  return (
    <main className={mainClass} style={mainStyle}>
      <style>{glassStyles}</style>

      {!embedded && (
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
          {blobs.map((blob, i) => (
            <div key={i} className={`absolute rounded-full blur-2xl ${blob.className}`} style={{ backgroundColor: blob.color }} />
          ))}
        </div>
      )}

      <div className={`relative ${embedded ? "w-full" : "max-w-7xl mx-auto"}`}>
        {!embedded && (
          <PageHeader title="Riwayat Pembayaran" subtitle="Semua transaksi pembayaran dari penyewa" />
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {stats.map((stat) => (
            <div key={stat.label} className="lg-glass p-5">
              <p className="text-sm font-medium mb-2" style={{ color: stat.color }}>{stat.label}</p>
              <p className="text-2xl font-bold" style={{ color: stat.color }}>{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="mb-5 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Cari pembayaran..."
              className="lg-field w-full pl-10 pr-4 py-2 text-sm"
              style={{ color: colors.text_primary }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: colors.text_secondary }} />
          </div>
          <div className="flex gap-2 flex-wrap">
            {filters.map(([value, label]) => (
              <button
                key={value}
                onClick={() => setFilter(value)}
                className="lg-field px-4 py-2 font-medium text-sm"
                style={filter === value
                  ? { backgroundColor: colors.pink_primary, color: "white" }
                  : { color: colors.text_primary }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="lg-glass overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead style={{ backgroundColor: `${colors.pink_soft}59`, borderBottom: `2px solid ${colors.border_soft}` }}>
                  <tr>
                    {["No", "Tanggal", "Nominal", "Metode", "Status", "Aksi"].map((head) => (
                      <th key={head} className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: colors.text_primary }}>
                        {head}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item, index) => (
                    <tr key={item.id} className="lg-row text-sm whitespace-nowrap" style={{ borderBottom: `1px solid ${colors.border_soft}`, color: colors.text_primary }}>
                      <td className="px-6 py-4">{String(index + 1).padStart(2, "0")}</td>
                      <td className="px-6 py-4">{formatTanggal(item.tanggalBayar || item.createdAt)}</td>
                      <td className="px-6 py-4 font-medium">{rupiah(item.jumlah)}</td>
                      <td className="px-6 py-4" style={{ color: colors.text_secondary }}>
                        {item.metode === "TRANSFER_BANK" ? "Transfer Bank" : item.metode}
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={statusMap[item.status]?.variant ?? "default"} size="sm">
                          {statusMap[item.status]?.label ?? item.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => setSelectedId(selectedId === item.id ? null : item.id)}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-xl hover:bg-white/50 transition"
                          style={{ color: colors.pink_primary }}
                        >
                          <FileText size={14} /> {selectedId === item.id ? "Tutup" : "Detail"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {selected && (
              <div className="p-6" style={{ backgroundColor: `${colors.pink_soft}4D`, borderTop: `2px solid ${colors.border_soft}` }}>
                <div className="max-w-4xl">
                  <h3 className="text-lg font-semibold mb-4" style={{ color: colors.text_primary }}>
                    Detail Pembayaran #{selected.id}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      ["Tagihan ID", `#${selected.tagihanId}`],
                      ["Nominal", rupiah(selected.jumlah)],
                      ["Tanggal Pembayaran", selected.tanggalBayar ? formatTanggal(selected.tanggalBayar) : "-"],
                      ["Metode", selected.metode],
                    ].map(([label, value]) => (
                      <div key={label} className="lg-glass p-4">
                        <p className="text-sm mb-1" style={{ color: colors.text_secondary }}>{label}</p>
                        <p className="text-lg font-semibold" style={{ color: colors.text_primary }}>{value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6">
                    <p className="text-sm font-medium mb-2" style={{ color: colors.text_secondary }}>Bukti Pembayaran</p>
                    {!selected.buktiTransfer ? (
                      <div className="lg-glass p-6 text-center max-w-xs">
                        <p className="text-sm" style={{ color: colors.text_secondary }}>Belum ada bukti pembayaran</p>
                      </div>
                    ) : selected.buktiTransfer.startsWith("data:") ? (
                      <div className="space-y-2">
                        <img
                          src={selected.buktiTransfer}
                          alt={`Bukti pembayaran #${selected.id}`}
                          className="lg-glass max-h-64 max-w-xs w-full object-contain cursor-pointer"
                          onClick={() => setPreviewImage(selected.buktiTransfer || null)}
                        />
                        <div className="flex gap-2">
                          <button onClick={() => setPreviewImage(selected.buktiTransfer || null)} className={buttonClass} style={softButton}>
                            <Eye size={14} /> Perbesar
                          </button>
                          <a href={selected.buktiTransfer} download={`bukti-${selected.id}.png`} className={`${buttonClass} text-white`} style={{ backgroundColor: colors.pink_primary }}>
                            <Download size={14} /> Download
                          </a>
                        </div>
                      </div>
                    ) : (
                      <a href={selected.buktiTransfer} target="_blank" rel="noopener noreferrer" className={buttonClass} style={softButton}>
                        <FileText size={16} /> Lihat Bukti Pembayaran
                      </a>
                    )}
                  </div>

                  {perluVerifikasi(selected) && (
                    <div className="mt-6 pt-4" style={{ borderTop: `2px solid ${colors.border_soft}` }}>
                      {rejectMode === selected.id ? (
                        <div className="space-y-2 max-w-xl">
                          <label className="block text-sm font-medium" style={{ color: colors.text_primary }}>Alasan Penolakan:</label>
                          <textarea
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            placeholder="Jelaskan alasan penolakan pembayaran ini..."
                            className="lg-field w-full px-3 py-2 text-sm"
                            style={{ color: colors.text_primary }}
                            rows={3}
                          />
                          <div className="flex gap-2">
                            <button onClick={() => { setRejectMode(null); setRejectReason(""); }} className={`${buttonClass} flex-1 text-white`} style={{ backgroundColor: "#6b7280" }}>
                              Batal
                            </button>
                            <button onClick={() => handleReject(selected.id)} disabled={approving === selected.id} className={`${buttonClass} flex-1 text-white`} style={{ backgroundColor: approving === selected.id ? "#ccc" : "#29232A" }}>
                              {approving === selected.id ? "Menolak..." : "Konfirmasi Penolakan"}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col sm:flex-row gap-2">
                          <button onClick={() => handleApprove(selected.id)} disabled={approving === selected.id} className={`${buttonClass} flex-1 py-3 text-white`} style={{ backgroundColor: approving === selected.id ? "#ccc" : "#D96B91" }}>
                            <CheckCircle size={18} />
                            {approving === selected.id ? "Menyetujui..." : "Setujui Pembayaran"}
                          </button>
                          <button onClick={() => { setRejectMode(selected.id); setRejectReason(""); }} className={`${buttonClass} flex-1 py-3 text-white`} style={{ backgroundColor: "#29232A" }} >
                            <XCircle size={18} /> Tolak Pembayaran
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {selected.catatanAdmin && (
                    <div className="lg-glass mt-4 p-4">
                      <p className="text-sm font-medium mb-1" style={{ color: colors.pink_primary }}>Catatan Admin:</p>
                      <p className="text-sm" style={{ color: colors.text_secondary }}>{selected.catatanAdmin}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="lg-glass p-8 text-center">
            <p style={{ color: colors.text_secondary }}>Tidak ada pembayaran dengan filter ini</p>
          </div>
        )}
      </div>

      {previewImage && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50" onClick={() => setPreviewImage(null)}>
          <div className="max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setPreviewImage(null)} className="text-white mb-4">✕ Tutup</button>
            <img src={previewImage} alt="Bukti" className="w-full rounded-2xl" />
            <a href={previewImage} download="bukti.png" className={`${buttonClass} mt-4 text-white`} style={{ backgroundColor: colors.pink_primary }}>
              Download
            </a>
          </div>
        </div>
      )}
    </main>
  );
}