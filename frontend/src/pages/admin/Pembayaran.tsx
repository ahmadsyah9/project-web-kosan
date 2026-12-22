import { useState, useEffect } from "react";
import { Search, FileText } from "lucide-react";
import PageHeader from "./components/PageHeader";
import api from "../../lib/api";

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
}

export default function Pembayaran() {
  const [pembayaran, setPembayaran] = useState<Pembayaran[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"ALL" | "SUKSES" | "PENDING" | "GAGAL">("SUKSES");
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Admin ambil semua pembayaran
        const response = await api.get("/pembayaran");
        const result = response.data;
        const all = Array.isArray(result.data) ? result.data : [];
        // Sort by date descending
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
    };

    fetchData();

    // Setup polling untuk auto-update data setiap 20 detik tanpa reload
    const interval = setInterval(fetchData, 20000);
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "SUKSES":
        return "bg-green-100 text-green-800";
      case "PENDING":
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
      case "GAGAL":
        return "Ditolak";
      default:
        return status;
    }
  };

  const filteredPembayaran = pembayaran.filter((item) => {
    const matchesQuery =
      item.metode.toLowerCase().includes(query.toLowerCase()) ||
      item.jumlah.toString().includes(query);
    const matchesFilter = filter === "ALL" ? true : item.status === filter;
    return matchesQuery && matchesFilter;
  });

  const stats = {
    total: pembayaran.length,
    sukses: pembayaran.filter(p => p.status === "SUKSES").length,
    pending: pembayaran.filter(p => p.status === "PENDING").length,
    gagal: pembayaran.filter(p => p.status === "GAGAL").length,
    totalValue: pembayaran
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
      <div className="max-w-7xl mx-auto">
        <PageHeader
          title="Riwayat Pembayaran"
          subtitle="Semua transaksi pembayaran dari penyewa"
        />

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-sm text-gray-600">Total Transaksi</p>
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          </div>
          <div className="bg-green-50 rounded-lg shadow p-6 border border-green-200">
            <p className="text-sm text-green-700 font-medium">Total Lunas</p>
            <p className="text-2xl font-bold text-green-700">
              Rp {stats.totalValue.toLocaleString("id-ID")}
            </p>
          </div>
          <div className="bg-yellow-50 rounded-lg shadow p-6 border border-yellow-200">
            <p className="text-sm text-yellow-700 font-medium">Menunggu</p>
            <p className="text-2xl font-bold text-yellow-700">{stats.pending}</p>
          </div>
          <div className="bg-red-50 rounded-lg shadow p-6 border border-red-200">
            <p className="text-sm text-red-700 font-medium">Ditolak</p>
            <p className="text-2xl font-bold text-red-700">{stats.gagal}</p>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="mb-5 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Cari pembayaran..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-700"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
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
        </div>

        {/* Table */}
        {filteredPembayaran.length > 0 ? (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    No
                  </th>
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
                {filteredPembayaran.map((item, index) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {String(index + 1).padStart(2, "0")}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {item.tanggalBayar
                        ? new Date(item.tanggalBayar).toLocaleDateString("id-ID")
                        : new Date(item.createdAt).toLocaleDateString("id-ID")}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      Rp {item.jumlah.toLocaleString("id-ID")}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {item.metode === "TRANSFER_BANK" ? "Transfer Bank" : item.metode}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                        {getStatusLabel(item.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <button
                        onClick={() => setSelectedId(selectedId === item.id ? null : item.id)}
                        className="text-blue-600 hover:text-blue-800 hover:bg-blue-50 px-3 py-1 rounded transition inline-flex items-center gap-1"
                      >
                        <FileText size={14} /> {selectedId === item.id ? "Tutup" : "Detail"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Detail Rows */}
            {selectedId !== null && (
              <div className="bg-gray-50 border-t p-6">
                {(() => {
                  const p = filteredPembayaran.find(item => item.id === selectedId);
                  if (!p) return null;

                  return (
                    <div className="max-w-4xl">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        Detail Pembayaran #{p.id}
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <p className="text-sm text-gray-600">Tagihan ID</p>
                          <p className="text-lg font-semibold text-gray-900">#{p.tagihanId}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Nominal</p>
                          <p className="text-lg font-semibold text-gray-900">
                            Rp {p.jumlah.toLocaleString("id-ID")}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Tanggal Pembayaran</p>
                          <p className="text-lg font-semibold text-gray-900">
                            {p.tanggalBayar
                              ? new Date(p.tanggalBayar).toLocaleDateString("id-ID")
                              : "-"}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Metode</p>
                          <p className="text-lg font-semibold text-gray-900">{p.metode}</p>
                        </div>
                      </div>

                      {p.catatanAdmin && (
                        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded">
                          <p className="text-sm font-medium text-blue-900">Catatan Admin:</p>
                          <p className="text-sm text-blue-700 mt-1">{p.catatanAdmin}</p>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-600">Tidak ada pembayaran dengan filter ini</p>
          </div>
        )}
      </div>
    </main>
  );
}