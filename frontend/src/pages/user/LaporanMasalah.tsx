import { ArrowLeft, Send, AlertCircle } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

interface LaporanMasalahProps {
  accountId: string | number;
}

interface LaporanForm {
  kategori: "kerusakan" | "fasilitas" | "kebersihan" | "lainnya";
  judul: string;
  deskripsi: string;
  prioritas: "rendah" | "sedang" | "tinggi";
}

export default function LaporanMasalah({ accountId }: LaporanMasalahProps) {
  const navigate = useNavigate();
  const [form, setForm] = useState<LaporanForm>({
    kategori: "kerusakan",
    judul: "",
    deskripsi: "",
    prioritas: "sedang",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!form.judul.trim() || !form.deskripsi.trim()) {
      return setError("Judul dan deskripsi harus diisi.");
    }

    // TODO: Send to backend API
    console.log("Laporan masalah:", {
      accountId,
      ...form,
      createdAt: new Date().toISOString(),
    });

    setSuccess(true);
    setError("");

    setTimeout(() => {
      navigate("/", { replace: true });
    }, 2000);
  }

  if (success) {
    return (
      <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white border border-green-200 rounded-xl p-8 text-center">
            <div className="w-16 h-16 mx-auto rounded-full bg-green-100 text-green-600 flex items-center justify-center mb-4">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">Laporan dikirim!</h2>
            <p className="text-gray-600 mb-4">
              Terima kasih telah melaporkan masalah. Pemilik kos akan segera meninjau laporan Anda.
            </p>
            <Link to="/" className="inline-flex items-center gap-2 text-pink-600 hover:text-pink-700 font-medium">
              Kembali ke home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-2xl mx-auto">
        <header className="mb-6">
          <Link to="/" className="inline-flex items-center gap-2 text-pink-600 hover:text-pink-700 font-medium mb-4">
            <ArrowLeft size={16} />
            Kembali
          </Link>
          <h1 className="text-3xl md:text-4xl font-semibold text-gray-900">
            Laporkan Masalah
          </h1>
          <p className="text-sm text-gray-600 mt-2">
            Laporkan kerusakan, masalah fasilitas, atau kebersihan kamar Anda kepada pemilik kos.
          </p>
        </header>

        <form className="bg-white border border-pink-200 rounded-xl p-6" onSubmit={handleSubmit}>
          {/* Kategori */}
          <div className="mb-5">
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Kategori Masalah <span className="text-red-500">*</span>
            </label>
            <select
              value={form.kategori}
              onChange={(e) => setForm({ ...form, kategori: e.target.value as any })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            >
              <option value="kerusakan">Kerusakan barang/fasilitas</option>
              <option value="fasilitas">Masalah fasilitas (air, listrik, dll)</option>
              <option value="kebersihan">Kebersihan kamar</option>
              <option value="lainnya">Lainnya</option>
            </select>
          </div>

          {/* Judul */}
          <div className="mb-5">
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Judul Laporan <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.judul}
              onChange={(e) => {
                setForm({ ...form, judul: e.target.value });
                setError("");
              }}
              placeholder="Contoh: Keran air bocor di kamar mandi"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            />
          </div>

          {/* Deskripsi */}
          <div className="mb-5">
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Deskripsi Detail <span className="text-red-500">*</span>
            </label>
            <textarea
              value={form.deskripsi}
              onChange={(e) => {
                setForm({ ...form, deskripsi: e.target.value });
                setError("");
              }}
              placeholder="Jelaskan masalah secara detail agar pemilik kos dapat menindaklanjuti dengan baik."
              rows={5}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent resize-none"
            />
          </div>

          {/* Prioritas */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Tingkat Prioritas
            </label>
            <div className="flex gap-3">
              {(["rendah", "sedang", "tinggi"] as const).map((level) => (
                <label key={level} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="prioritas"
                    value={level}
                    checked={form.prioritas === level}
                    onChange={(e) => setForm({ ...form, prioritas: e.target.value as any })}
                    className="w-4 h-4 text-pink-600"
                  />
                  <span className="text-sm font-medium text-gray-700 capitalize">{level}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-lg px-4 py-3 mb-6">
              <AlertCircle size={18} className="text-red-600 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Info Box */}
          <div className="flex items-start gap-3 bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 mb-6">
            <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            <p className="text-sm text-blue-700">
              Pemilik kos akan menerima notifikasi laporan Anda dan akan menghubungi untuk penyelesaian masalah.
            </p>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full px-4 py-3 bg-pink-600 hover:bg-pink-700 text-white font-semibold rounded-lg flex items-center justify-center gap-2 transition"
          >
            <Send size={18} />
            Kirim Laporan
          </button>
        </form>
      </div>
    </main>
  );
}