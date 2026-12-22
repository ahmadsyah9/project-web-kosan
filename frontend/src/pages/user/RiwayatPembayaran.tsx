import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Eye } from "lucide-react";
import { pembayaranService } from "../../services/tagihanService";

interface Pembayaran {
  id: number;
  tagihanId: number;
  jumlah: number;
  metode: string;
  status: string;
  buktiTransfer?: string;
  catatanAdmin?: string;
  tanggalBayar?: string;
  createdAt: string;
}

export default function RiwayatPembayaran() {
  const [pembayaran, setPembayaran] = useState<Pembayaran[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [filter, setFilter] = useState<"ALL" | "SUKSES" | "PENDING" | "MENUNGGU_VERIFIKASI" | "GAGAL">("ALL");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await pembayaranService.getMyPembayaran();
        // Sort by date descending (newest first)
        setPembayaran((data || []).sort((a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ));
      } catch (err) {
        console.error("Error fetching pembayaran:", err);
        setPembayaran([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "SUKSES":
        return "bg-green-100 text-green-800";
      case "PENDING":
      case "MENUNGGU_VERIFIKASI":
        return "bg-yellow-100 text-yellow-800";
      case "GAGAL":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "SUKSES":
        return "Lunas";
      case "PENDING":
        return "Menunggu Verifikasi";
      case "MENUNGGU_VERIFIKASI":
        return "Menunggu Verifikasi Admin";
      case "GAGAL":
        return "Ditolak";
      default:
        return status;
    }
  };

  const filteredPembayaran = pembayaran.filter((p) =>
    filter === "ALL" ? true : p.status === filter
  );

  const stats = {
    total: pembayaran.length,
    sukses: pembayaran.filter(p => p.status === "SUKSES").length,
    pending: pembayaran.filter(p => p.status === "PENDING" || p.status === "MENUNGGU_VERIFIKASI").length,
    gagal: pembayaran.filter(p => p.status === "GAGAL").length,
    totalLunas: pembayaran
      .filter(p => p.status === "SUKSES")
      .reduce((sum, p) => sum + p.jumlah, 0)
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
        <div className="mb-6">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 text-red-700 hover:text-red-800 mb-4"
          >
            <ArrowLeft size={16} /> Kembali
          </Link>
          <h1 className="text-3xl font-semibold text-gray-900">Riwayat Pembayaran</h1>
          <p className="text-gray-600 text-sm mt-1">Lihat semua riwayat transaksi pembayaran Anda</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-sm text-gray-600">Total Transaksi</p>
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          </div>
          <div className="bg-green-50 rounded-lg shadow p-6 border border-green-200">
            <p className="text-sm text-green-700 font-medium">Total Lunas</p>
            <p className="text-2xl font-bold text-green-700">
              Rp {stats.totalLunas.toLocaleString("id-ID")}
            </p>
          </div>
          <div className="bg-yellow-50 rounded-lg shadow p-6 border border-yellow-200">
            <p className="text-sm text-yellow-700 font-medium">Menunggu Verifikasi</p>
            <p className="text-2xl font-bold text-yellow-700">{stats.pending}</p>
          </div>
          <div className="bg-red-50 rounded-lg shadow p-6 border border-red-200">
            <p className="text-sm text-red-700 font-medium">Ditolak</p>
            <p className="text-2xl font-bold text-red-700">{stats.gagal}</p>
          </div>
        </div>

        {/* Filter */}
        <div className="mb-6 flex gap-2 flex-wrap">
          {(["ALL", "SUKSES", "PENDING", "GAGAL"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition ${
                filter === f
                  ? "bg-red-700 text-white"
                  : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
              }`}
            >
              {f === "ALL"
                ? "Semua"
                : f === "SUKSES"
                ? "Lunas"
                : f === "PENDING"
                ? "Menunggu"
                : "Ditolak"}
            </button>
          ))}
        </div>

        {/* Table */}
        {filteredPembayaran.length > 0 ? (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Tanggal
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Nominal
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Metode
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredPembayaran.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(p.createdAt).toLocaleDateString("id-ID", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                      <br />
                      <span className="text-xs text-gray-600">
                        {new Date(p.createdAt).toLocaleTimeString("id-ID", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      Rp {p.jumlah.toLocaleString("id-ID")}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {p.metode === "TRANSFER_BANK"
                        ? "Transfer Bank (VA)"
                        : p.metode}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(p.status)}`}>
                        {getStatusLabel(p.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <button
                        onClick={() => setSelectedId(p.id)}
                        className="text-blue-600 hover:text-blue-800 hover:bg-blue-50 px-3 py-1 rounded transition inline-flex items-center gap-1"
                      >
                        <Eye size={14} /> Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-600">Belum ada riwayat pembayaran</p>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedId !== null && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            {(() => {
              const p = pembayaran.find((item) => item.id === selectedId);
              if (!p) return null;

              return (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Detail Pembayaran</h2>
                    <p className="text-sm text-gray-600 mt-1">ID Pembayaran: #{p.id}</p>
                  </div>

                  {/* Info Grid */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Nominal</p>
                      <p className="text-lg font-bold text-gray-900">
                        Rp {p.jumlah.toLocaleString("id-ID")}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Metode</p>
                      <p className="text-lg font-bold text-gray-900">
                        {p.metode === "TRANSFER_BANK" ? "Transfer Bank (VA)" : p.metode}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Status</p>
                      <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(p.status)}`}>
                        {getStatusLabel(p.status)}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Tanggal Pembayaran</p>
                      <p className="text-lg font-bold text-gray-900">
                        {p.tanggalBayar
                          ? new Date(p.tanggalBayar).toLocaleDateString("id-ID")
                          : "-"}
                      </p>
                    </div>
                  </div>

                  {/* Bukti Transfer */}
                  {p.buktiTransfer && (
                    <div className="border-t pt-4">
                      <p className="text-sm font-medium text-gray-900 mb-2">Bukti Transfer:</p>
                      {p.buktiTransfer.startsWith("data:") ? (
                        <div className="space-y-2">
                          <img
                            src={p.buktiTransfer}
                            alt="Bukti transfer"
                            className="w-full max-h-96 object-contain rounded border"
                          />
                          <a
                            href={p.buktiTransfer}
                            download={`bukti-${p.id}.png`}
                            className="inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-medium"
                          >
                            Download
                          </a>
                        </div>
                      ) : (
                        <a
                          href={p.buktiTransfer}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          Lihat Bukti Transfer
                        </a>
                      )}
                    </div>
                  )}

                  {/* Admin Notes */}
                  {p.catatanAdmin && (
                    <div className={`border-t pt-4 p-4 rounded ${
                      p.status === "GAGAL"
                        ? "bg-red-50 border-t border-red-200"
                        : "bg-blue-50 border-t border-blue-200"
                    }`}>
                      <p className={`text-sm font-medium ${
                        p.status === "GAGAL" ? "text-red-900" : "text-blue-900"
                      }`}>
                        {p.status === "GAGAL" ? "Alasan Penolakan:" : "Catatan Admin:"}
                      </p>
                      <p className={`text-sm mt-1 ${
                        p.status === "GAGAL" ? "text-red-700" : "text-blue-700"
                      }`}>
                        {p.catatanAdmin}
                      </p>
                    </div>
                  )}

                  {/* Timeline Info */}
                  <div className="border-t pt-4 text-xs text-gray-600">
                    <p>
                      Dibuat:{" "}
                      {new Date(p.createdAt).toLocaleDateString("id-ID", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>

                  <button
                    onClick={() => setSelectedId(null)}
                    className="w-full px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 font-medium"
                  >
                    Tutup
                  </button>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </main>
  );
}
