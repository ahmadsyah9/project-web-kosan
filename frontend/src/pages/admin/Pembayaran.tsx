import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import PageHeader from "./components/PageHeader";

interface Pembayaran {
  id: number;
  tagihanId: number;
  jumlah: number;
  metode: string;
  status: string;
  tanggalBayar?: string;
  createdAt: string;
}

export default function Pembayaran() {
  const [pembayaran, setPembayaran] = useState<Pembayaran[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Admin ambil semua pembayaran, bukan hanya milik user
        const response = await fetch("/api/v1/pembayaran");
        const result = await response.json();
        setPembayaran(Array.isArray(result.data) ? result.data : []);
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

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
        <p className="text-center text-gray-600">Memuat...</p>
      </main>
    );
  }

  const rows = pembayaran
    .filter((item) => item.metode.toLowerCase().includes(query.toLowerCase()))
    .map((item, index) => ({
      no: String(index + 1).padStart(2, "0"),
      tanggal: item.tanggalBayar ? new Date(item.tanggalBayar).toLocaleDateString("id-ID") : "-",
      metode: item.metode,
      jumlah: item.jumlah,
      status: item.status === "SUKSES" ? "Sukses" : item.status === "PENDING" ? "Pending" : "Gagal",
    }));

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <PageHeader
          title="Pembayaran"
          subtitle="Riwayat pembayaran dari penyewa."
        />

        <div className="mb-5 flex flex-col md:flex-row md:items-center gap-3">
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
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  No
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Tanggal Bayar
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Metode
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Jumlah
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {rows.length > 0 ? (
                rows.map((row, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {row.no}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {row.tanggal}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {row.metode}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      Rp {row.jumlah.toLocaleString("id-ID")}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          row.status === "Sukses"
                            ? "bg-green-100 text-green-800"
                            : row.status === "Pending"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    Belum ada pembayaran
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}