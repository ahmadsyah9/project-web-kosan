import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle } from "lucide-react";
import api from "../../lib/api";

interface TambahKamarProps {
  accountId?: string | number;
}

export default function TambahKamar({ accountId }: TambahKamarProps) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    nomor: "",
    harga: "",
    fasilitas: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await api.post("/kamar", {
        nomor: formData.nomor,
        harga: Number(formData.harga),
        fasilitas: formData.fasilitas || null,
      });

      setSuccess(true);
      setTimeout(() => {
        navigate("/admin/kamar", { replace: true });
      }, 2000);
    } catch (err: any) {
      setLoading(false);
      const errorMsg = err.response?.data?.message || "Gagal tambah kamar";
      setError(errorMsg);
    }
  };

  if (success) {
    return (
      <main className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="text-center max-w-sm">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
            <CheckCircle className="text-green-600" size={32} />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Kamar berhasil ditambahkan!</h2>
          <p className="text-gray-600 text-sm">Mengalihkan ke daftar kamar...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link to="/admin/kamar" className="inline-flex items-center gap-2 text-red-700 hover:text-red-800 mb-4 font-medium text-sm">
            <ArrowLeft size={16} /> Kembali
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Tambah Kamar Baru</h1>
          <p className="text-gray-600 mt-2">Isi informasi kamar untuk menambahkan ke sistem</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-lg p-6 md:p-8 space-y-6">
          {/* Nomor Kamar */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Nomor Kamar <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="nomor"
              value={formData.nomor}
              onChange={handleChange}
              placeholder="Contoh: 101, A1, Kamar Utama"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-700 focus:border-transparent"
              required
            />
            <p className="text-xs text-gray-500 mt-1">Identifier unik untuk kamar</p>
          </div>

          {/* Harga */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Harga Sewa (Rp/bulan) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="harga"
              value={formData.harga}
              onChange={handleChange}
              placeholder="Contoh: 500000"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-700 focus:border-transparent"
              required
              min="0"
            />
            <p className="text-xs text-gray-500 mt-1">Harga sewa per bulan</p>
          </div>

          {/* Fasilitas */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Fasilitas <span className="text-gray-500 font-normal">(Opsional)</span>
            </label>
            <textarea
              name="fasilitas"
              value={formData.fasilitas}
              onChange={handleChange}
              rows={3}
              placeholder="Contoh: AC, Kasur, Lemari, WiFi, Kamar mandi pribadi"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-700 focus:border-transparent resize-none"
            />
            <p className="text-xs text-gray-500 mt-1">Daftar fasilitas yang tersedia di kamar ini</p>
          </div>

          {/* Error */}
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            <Link
              to="/admin/kamar"
              className="px-6 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition"
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-2.5 bg-red-700 hover:bg-red-800 disabled:bg-gray-300 text-white rounded-lg font-medium transition"
            >
              {loading ? "Menyimpan..." : "Tambah Kamar"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
