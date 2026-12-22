import { useState, useEffect } from "react";
import { Plus, Search } from "lucide-react";
import api from "../../lib/api";
import PageHeader from "./components/PageHeader";

interface Kamar {
  id: number;
  nomor: string;
  harga: number;
  fasilitas: string | null;
  status: string;
}

export default function DataKamar() {
  const [kamars, setKamars] = useState<Kamar[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    nomor: "",
    harga: "",
    fasilitas: "",
    status: "KOSONG",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchKamars = async () => {
      try {
        const response = await api.get("/kamar");
        // API response format: { status, message, data: [...] }
        const kamarData = response.data.data || response.data || [];
        setKamars(Array.isArray(kamarData) ? kamarData : []);
      } catch (err) {
        console.error("Error fetching kamar:", err);
        setKamars([]);
      } finally {
        setLoading(false);
      }
    };

    fetchKamars();

    // Setup polling untuk auto-update data setiap 15 detik tanpa reload
    const interval = setInterval(fetchKamars, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleAddKamar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nomor || !formData.harga) {
      alert("Nomor dan harga harus diisi");
      return;
    }

    try {
      setSubmitting(true);
      await api.post("/kamar", {
        nomor: formData.nomor,
        harga: parseInt(formData.harga),
        fasilitas: formData.fasilitas || "",
        status: formData.status,
      });
      setShowModal(false);
      setFormData({ nomor: "", harga: "", fasilitas: "", status: "KOSONG" });
      fetchKamars();
      alert("Kamar berhasil ditambahkan");
    } catch (err) {
      console.error("Error adding kamar:", err);
      alert("Gagal menambahkan kamar");
    } finally {
      setSubmitting(false);
    }
  };

  const rows = kamars
    .filter((kamar) => kamar.nomor.toLowerCase().includes(query.toLowerCase()))
    .map((kamar, index) => ({
      no: String(index + 1).padStart(2, "0"),
      nomor: kamar.nomor,
      harga: kamar.harga,
      fasilitas: kamar.fasilitas || "Standar",
      status: kamar.status === "KOSONG" ? "Kosong" : "Terisi",
    }));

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
          title="Data kamar"
          subtitle="Kelola kamar dan status ketersediaan."
        >
          <button
            onClick={() => setShowModal(true)}
            className="bg-red-700 hover:bg-red-800 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors self-start md:self-auto"
          >
            <Plus size={16} /> Tambah kamar
          </button>
        </PageHeader>

        <div className="mb-5 flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Cari kamar..."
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
                  Nomor Kamar
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Harga
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Fasilitas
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
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      Kamar {row.nomor}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      Rp {row.harga.toLocaleString("id-ID")}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {row.fasilitas}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          row.status === "Kosong"
                            ? "bg-green-100 text-green-800"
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
                    Belum ada kamar
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Modal Tambah Kamar */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-lg max-w-md w-full">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Tambah Kamar Baru</h2>
              </div>
              <form onSubmit={handleAddKamar} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nomor Kamar
                  </label>
                  <input
                    type="text"
                    value={formData.nomor}
                    onChange={(e) =>
                      setFormData({ ...formData, nomor: e.target.value })
                    }
                    placeholder="01"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Harga (Rp)
                  </label>
                  <input
                    type="number"
                    value={formData.harga}
                    onChange={(e) =>
                      setFormData({ ...formData, harga: e.target.value })
                    }
                    placeholder="500000"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fasilitas
                  </label>
                  <input
                    type="text"
                    value={formData.fasilitas}
                    onChange={(e) =>
                      setFormData({ ...formData, fasilitas: e.target.value })
                    }
                    placeholder="AC, WiFi, Kasur (opsional)"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-700 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-700 text-sm"
                  >
                    <option value="KOSONG">Kosong</option>
                    <option value="TERISI">Terisi</option>
                  </select>
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium text-sm transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 px-4 py-2 bg-red-700 text-white rounded-lg hover:bg-red-800 font-medium text-sm transition-colors disabled:bg-gray-400"
                  >
                    {submitting ? "Menyimpan..." : "Simpan"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
