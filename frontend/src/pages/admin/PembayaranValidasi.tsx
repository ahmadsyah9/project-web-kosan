import { useState, useEffect } from "react";
import { CheckCircle, XCircle, Clock, Eye, Download } from "lucide-react";
import PageHeader from "./components/PageHeader";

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
        const response = await fetch("/api/v1/pembayaran/pending-verifikasi");
        const result = await response.json();
        setPembayaran(result.data || []);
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
      const token = localStorage.getItem("token");
      const response = await fetch(
        `/api/v1/pembayaran/${pembayaranId}/approve`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({}),
        }
      );

      if (response.ok) {
        alert("Pembayaran berhasil di-setujui!");
        setPembayaran((prev) => prev.filter((p) => p.id !== pembayaranId));
        setSelectedId(null);
      } else {
        alert("Gagal menyetujui pembayaran");
      }
    } catch (error) {
      alert("Error: " + (error instanceof Error ? error.message : "Terjadi error"));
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
      const token = localStorage.getItem("token");
      const response = await fetch(
        `/api/v1/pembayaran/${pembayaranId}/reject`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ catatanAdmin: rejectReason }),
        }
      );

      if (response.ok) {
        alert("Pembayaran berhasil ditolak!");
        setPembayaran((prev) => prev.filter((p) => p.id !== pembayaranId));
        setRejectReason("");
        setSelectedId(null);
      } else {
        alert("Gagal menolak pembayaran");
      }
    } catch (error) {
      alert("Error: " + (error instanceof Error ? error.message : "Terjadi error"));
    } finally {
      setApproving(null);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
        <p className="text-center text-gray-600">Memuat...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <PageHeader
          title="Verifikasi Pembayaran"
          subtitle={`${pembayaran.length} pembayaran menunggu verifikasi`}
        />

        {pembayaran.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <Clock size={40} className="mx-auto text-gray-400 mb-3" />
            <p className="text-gray-600">Tidak ada pembayaran yang perlu diverifikasi</p>
          </div>
        ) : (
          <div className="space-y-4">
            {pembayaran.map((p) => (
              <div key={p.id} className="bg-white rounded-lg shadow hover:shadow-md transition">
                <div className="p-6">
                  {/* Header Row */}
                  <div className="grid md:grid-cols-6 gap-4 mb-4 pb-4 border-b">
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-medium">ID Transaksi</p>
                      <p className="text-lg font-semibold text-gray-900">#{p.id}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-medium">Nominal</p>
                      <p className="text-lg font-semibold text-gray-900">
                        Rp {p.jumlah.toLocaleString("id-ID")}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-medium">Metode</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {p.metode === "TRANSFER_BANK" ? "Transfer Bank" : p.metode}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-medium">Tanggal</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {new Date(p.createdAt).toLocaleDateString("id-ID")}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-medium">Status</p>
                      <span className="inline-flex items-center gap-1 bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium">
                        <Clock size={14} />
                        Menunggu
                      </span>
                    </div>
                    <div className="text-right">
                      <button
                        onClick={() => setSelectedId(selectedId === p.id ? null : p.id)}
                        className="text-blue-600 hover:text-blue-800 hover:bg-blue-50 px-3 py-1 rounded transition inline-flex items-center gap-1"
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
                        <div className="border-t pt-4">
                          <div className="mb-3">
                            <p className="text-sm font-medium text-gray-900 mb-2">Bukti Transfer:</p>
                            {p.buktiTransfer.startsWith("data:") ? (
                              <div className="space-y-2">
                                <button
                                  onClick={() => setPreviewImage(p.buktiTransfer || null)}
                                  className="text-blue-600 hover:underline inline-flex items-center gap-1"
                                >
                                  <Eye size={16} /> Lihat Gambar (Klik untuk memperbesar)
                                </button>
                                <div className="max-h-64 overflow-hidden rounded border">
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
                                  className="inline-flex items-center gap-1 px-3 py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                                >
                                  <Download size={14} /> Download
                                </a>
                              </div>
                            ) : (
                              <a
                                href={p.buktiTransfer}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 underline"
                              >
                                Lihat Bukti Transfer
                              </a>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="border-t pt-4 space-y-3">
                        {selectedId === p.id && !rejectReason ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleApprove(p.id)}
                              disabled={approving === p.id}
                              className="flex-1 bg-green-600 text-white px-4 py-3 rounded hover:bg-green-700 disabled:bg-gray-400 flex items-center justify-center gap-2 font-medium transition"
                            >
                              <CheckCircle size={18} />
                              Setujui Pembayaran
                            </button>
                            <button
                              onClick={() => setRejectReason("temp")}
                              className="flex-1 bg-red-600 text-white px-4 py-3 rounded hover:bg-red-700 flex items-center justify-center gap-2 font-medium transition"
                            >
                              <XCircle size={18} />
                              Tolak Pembayaran
                            </button>
                          </div>
                        ) : selectedId === p.id && rejectReason ? (
                          <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-900">
                              Alasan Penolakan:
                            </label>
                            <textarea
                              value={rejectReason === "temp" ? "" : rejectReason}
                              onChange={(e) => setRejectReason(e.target.value)}
                              placeholder="Jelaskan alasan penolakan pembayaran ini..."
                              className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
                              rows={3}
                            />
                            <div className="flex gap-2">
                              <button
                                onClick={() => setRejectReason("")}
                                className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400 font-medium"
                              >
                                Batal
                              </button>
                              <button
                                onClick={() => handleReject(p.id)}
                                disabled={approving === p.id}
                                className="flex-1 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 disabled:bg-gray-400 font-medium"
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
              </div>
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
              className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Download
            </a>
          </div>
        </div>
      )}
    </main>
  );
}
