import { useState, useEffect } from "react";
import { CheckCircle, XCircle, Clock, Eye } from "lucide-react";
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
}

export default function PembayaranValidasi() {
  const [pembayaran, setPembayaran] = useState<Pembayaran[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [approving, setApproving] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("/api/v1/pembayaran");
        const result = await response.json();
        // Filter only PENDING payments
        const pending = (result.data || []).filter(
          (p: Pembayaran) => p.status === "PENDING" && p.buktiTransfer
        );
        setPembayaran(pending);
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
    if (!window.confirm("Approve pembayaran ini?")) return;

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
        alert("Pembayaran berhasil di-approve!");
        setPembayaran((prev) => prev.filter((p) => p.id !== pembayaranId));
      } else {
        alert("Gagal approve pembayaran");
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

    if (!window.confirm("Reject pembayaran ini?")) return;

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
        alert("Pembayaran berhasil di-reject!");
        setPembayaran((prev) => prev.filter((p) => p.id !== pembayaranId));
        setRejectReason("");
        setSelectedId(null);
      } else {
        alert("Gagal reject pembayaran");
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
          title="Validasi Pembayaran"
          subtitle="Review dan approve pembayaran dari penyewa."
        />

        {pembayaran.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <Clock size={40} className="mx-auto text-gray-400 mb-3" />
            <p className="text-gray-600">Tidak ada pembayaran yang perlu di-validasi</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {pembayaran.map((p) => (
              <div key={p.id} className="bg-white rounded-lg shadow p-6">
                <div className="grid md:grid-cols-3 gap-4">
                  {/* Info */}
                  <div>
                    <p className="text-sm text-gray-500">Tagihan ID</p>
                    <p className="text-lg font-semibold">{p.tagihanId}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Jumlah</p>
                    <p className="text-lg font-semibold">
                      Rp {p.jumlah.toLocaleString("id-ID")}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Metode</p>
                    <p className="text-lg font-semibold">{p.metode}</p>
                  </div>
                </div>

                {/* Bukti Transfer */}
                {p.buktiTransfer && (
                  <div className="mt-4 border-t pt-4">
                    <p className="text-sm font-medium mb-3">Bukti Transfer:</p>
                    {p.buktiTransfer.startsWith("data:") ? (
                      <img
                        src={p.buktiTransfer}
                        alt="Bukti"
                        className="w-full max-h-96 object-contain rounded border"
                      />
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
                )}

                {/* Actions */}
                <div className="mt-4 border-t pt-4 space-y-3">
                  {selectedId !== p.id ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApprove(p.id)}
                        disabled={approving === p.id}
                        className="flex-1 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:bg-gray-400 flex items-center justify-center gap-2"
                      >
                        <CheckCircle size={18} />
                        Approve
                      </button>
                      <button
                        onClick={() => setSelectedId(p.id)}
                        className="flex-1 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                      >
                        Reject
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <textarea
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="Alasan penolakan..."
                        className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-red-600"
                        rows={3}
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => setSelectedId(null)}
                          className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400"
                        >
                          Batal
                        </button>
                        <button
                          onClick={() => handleReject(p.id)}
                          disabled={approving === p.id}
                          className="flex-1 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 disabled:bg-gray-400"
                        >
                          {approving === p.id ? "Rejecting..." : "Konfirmasi Reject"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
