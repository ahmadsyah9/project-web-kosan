import { useState, useEffect } from "react";
import { CheckCircle, XCircle, Clock, Eye, Download } from "lucide-react";
import PageHeader from "./components/PageHeader";
import api from "../../lib/api";
import { Card, Button, Badge } from "../../components/UI";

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
  buktiTransfer?: string;
  catatanAdmin?: string;
  createdAt: string;
  userId?: number;
  kamarId?: number;
  userName?: string;
  kamarNomor?: string;
  periode?: string;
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

export default function PembayaranValidasi() {
  const [pembayaran, setPembayaran] = useState<Pembayaran[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [approving, setApproving] = useState<number | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch dari endpoint yang sudah filter di backend
        const response = await api.get("/pembayaran/pending-verifikasi");
        setPembayaran(response.data?.data || []);
      } catch (err) {
        console.error("Error fetching pembayaran:", err);
        setPembayaran([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 20000);
    return () => clearInterval(interval);
  }, []);

  const handleApprove = async (pembayaranId: number) => {
    if (!window.confirm("Setujui pembayaran ini?")) return;

    setApproving(pembayaranId);
    try {
      await api.put(`/pembayaran/${pembayaranId}/approve`, {});

      alert("Pembayaran berhasil di-setujui!");
      setPembayaran((prev) => prev.filter((p) => p.id !== pembayaranId));
      setSelectedId(null);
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

    if (!window.confirm("Tolak pembayaran ini?")) return;

    setApproving(pembayaranId);
    try {
      await api.put(`/pembayaran/${pembayaranId}/reject`, {
        catatanAdmin: rejectReason,
      });

      alert("Pembayaran berhasil ditolak!");
      setPembayaran((prev) => prev.filter((p) => p.id !== pembayaranId));
      setRejectReason("");
      setSelectedId(null);
    } catch (error) {
      alert("Gagal menolak pembayaran: " + getErrorMessage(error));
    } finally {
      setApproving(null);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen p-4 md:p-6 lg:p-8" style={{ backgroundColor: colors.pink_light }}>
        <p className="text-center" style={{ color: colors.text_secondary }}>Memuat...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-4 md:p-6 lg:p-8" style={{ backgroundColor: colors.pink_light }}>
      <div className="max-w-6xl mx-auto">
        <PageHeader
          title="Verifikasi Pembayaran"
          subtitle={`${pembayaran.length} pembayaran menunggu verifikasi`}
        />

        {pembayaran.length === 0 ? (
          <Card variant="elevated" padding="lg" className="text-center">
            <Clock size={40} className="mx-auto mb-3" style={{ color: colors.text_secondary }} />
            <p style={{ color: colors.text_secondary }}>Tidak ada pembayaran yang perlu diverifikasi</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {pembayaran.map((p) => (
              <Card key={p.id} variant="elevated" padding="none" className="overflow-hidden">
                <div className="p-6">
                  {/* Header Row */}
                  <div className="grid md:grid-cols-6 gap-4 mb-4 pb-4" style={{ borderBottom: `2px solid ${colors.border_soft}` }}>
                    <div>
                      <p className="text-xs font-medium mb-1 uppercase" style={{ color: colors.text_secondary }}>ID Transaksi</p>
                      <p className="text-lg font-semibold" style={{ color: colors.text_primary }}>#{p.id}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium mb-1 uppercase" style={{ color: colors.text_secondary }}>Nominal</p>
                      <p className="text-lg font-semibold" style={{ color: colors.text_primary }}>
                        Rp {p.jumlah.toLocaleString("id-ID")}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium mb-1 uppercase" style={{ color: colors.text_secondary }}>Metode</p>
                      <p className="text-lg font-semibold" style={{ color: colors.text_primary }}>
                        {p.metode === "TRANSFER_BANK" ? "Transfer Bank" : p.metode}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium mb-1 uppercase" style={{ color: colors.text_secondary }}>Tanggal</p>
                      <p className="text-lg font-semibold" style={{ color: colors.text_primary }}>
                        {new Date(p.createdAt).toLocaleDateString("id-ID")}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium mb-1 uppercase" style={{ color: colors.text_secondary }}>Status</p>
                      <Badge variant="warning" size="sm">
                        <Clock size={14} className="mr-1" /> Menunggu
                      </Badge>
                    </div>
                    <div className="text-right">
                      <button
                        onClick={() => setSelectedId(selectedId === p.id ? null : p.id)}
                        className="transition inline-flex items-center gap-1 px-3 py-1 rounded"
                        style={{ color: colors.pink_primary }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.pink_soft}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <Eye size={14} /> {selectedId === p.id ? "Tutup" : "Detail"}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Detail */}
                  {selectedId === p.id && (
                    <div className="space-y-4 pt-4">
                      {/* Bukti Transfer */}
                      {p.buktiTransfer && (
                        <div style={{ borderTop: `2px solid ${colors.border_soft}` }} className="pt-4">
                          <div className="mb-3">
                            <p className="text-sm font-medium mb-2" style={{ color: colors.text_primary }}>Bukti Transfer:</p>
                            {p.buktiTransfer.startsWith("data:") ? (
                              <div className="space-y-2">
                                <button
                                  onClick={() => setPreviewImage(p.buktiTransfer || null)}
                                  className="text-sm inline-flex items-center gap-1 transition"
                                  style={{ color: colors.pink_primary }}
                                  onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
                                  onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
                                >
                                  <Eye size={16} /> Lihat Gambar (Klik untuk memperbesar)
                                </button>
                                <div className="max-h-64 overflow-hidden rounded border-2" style={{ borderColor: colors.border_soft }}>
                                  <img
                                    src={p.buktiTransfer}
                                    alt="Bukti"
                                    className="w-full object-contain cursor-pointer hover:scale-105 transition"
                                    onClick={() => setPreviewImage(p.buktiTransfer || null)}
                                  />
                                </div>
                                <a
                                  href={p.buktiTransfer}
                                  download={`bukti-${p.id}.png`}
                                  className="inline-flex items-center gap-1 px-3 py-2 rounded text-sm text-white transition"
                                  style={{ backgroundColor: colors.pink_primary }}
                                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.pink_accent}
                                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.pink_primary}
                                >
                                  <Download size={14} /> Download
                                </a>
                              </div>
                            ) : (
                              <a
                                href={p.buktiTransfer}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ color: colors.pink_primary }}
                                className="underline"
                              >
                                Lihat Bukti Transfer
                              </a>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div style={{ borderTop: `2px solid ${colors.border_soft}` }} className="pt-4 space-y-3">
                        {selectedId === p.id && !rejectReason ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleApprove(p.id)}
                              disabled={approving === p.id}
                              className="flex-1 text-white px-4 py-3 rounded flex items-center justify-center gap-2 font-medium transition"
                              style={{
                                backgroundColor: approving === p.id ? '#ccc' : '#10b981',
                              }}
                              onMouseEnter={(e) => !approving && (e.currentTarget.style.backgroundColor = '#059669')}
                              onMouseLeave={(e) => !approving && (e.currentTarget.style.backgroundColor = '#10b981')}
                            >
                              <CheckCircle size={18} />
                              Setujui Pembayaran
                            </button>
                            <button
                              onClick={() => setRejectReason("temp")}
                              className="flex-1 text-white px-4 py-3 rounded flex items-center justify-center gap-2 font-medium transition"
                              style={{ backgroundColor: '#ef4444' }}
                              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#dc2626'}
                              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ef4444'}
                            >
                              <XCircle size={18} />
                              Tolak Pembayaran
                            </button>
                          </div>
                        ) : selectedId === p.id && rejectReason ? (
                          <div className="space-y-2">
                            <label className="block text-sm font-medium" style={{ color: colors.text_primary }}>
                              Alasan Penolakan:
                            </label>
                            <textarea
                              value={rejectReason === "temp" ? "" : rejectReason}
                              onChange={(e) => setRejectReason(e.target.value)}
                              placeholder="Jelaskan alasan penolakan pembayaran ini..."
                              className="w-full px-3 py-2 rounded text-sm focus:outline-none focus:ring-2 transition"
                              style={{
                                border: `2px solid ${colors.border_soft}`,
                                color: colors.text_primary,
                              }}
                              onFocus={(e) => e.currentTarget.style.borderColor = colors.pink_primary}
                              onBlur={(e) => e.currentTarget.style.borderColor = colors.border_soft}
                              rows={3}
                            />
                            <div className="flex gap-2">
                              <button
                                onClick={() => setRejectReason("")}
                                className="flex-1 px-4 py-2 rounded font-medium transition text-white"
                                style={{
                                  backgroundColor: '#6b7280',
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#4b5563'}
                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#6b7280'}
                              >
                                Batal
                              </button>
                              <button
                                onClick={() => handleReject(p.id)}
                                disabled={approving === p.id}
                                className="flex-1 px-4 py-2 rounded font-medium transition text-white"
                                style={{
                                  backgroundColor: approving === p.id ? '#ccc' : '#ef4444',
                                }}
                                onMouseEnter={(e) => !approving && (e.currentTarget.style.backgroundColor = '#dc2626')}
                                onMouseLeave={(e) => !approving && (e.currentTarget.style.backgroundColor = '#ef4444')}
                              >
                                {approving === p.id ? "Menolak..." : "Konfirmasi Penolakan"}
                              </button>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Image Preview Modal */}
      {previewImage && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="max-w-2xl w-full">
            <button
              onClick={() => setPreviewImage(null)}
              className="text-white mb-4 hover:text-gray-300"
            >
              ✕ Tutup
            </button>
            <img
              src={previewImage}
              alt="Bukti"
              className="w-full rounded"
            />
            <a
              href={previewImage}
              download="bukti.png"
              className="mt-4 inline-block px-4 py-2 rounded text-white transition"
              style={{ backgroundColor: colors.pink_primary }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.pink_accent}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.pink_primary}
            >
              Download
            </a>
          </div>
        </div>
      )}
    </main>
  );
}
