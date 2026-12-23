import { ArrowLeft, Send, AlertCircle, CheckCircle } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Card, Button, Input } from "../../components/UI";

interface LaporanForm {
  kategori: "kerusakan" | "fasilitas" | "kebersihan" | "lainnya";
  judul: string;
  deskripsi: string;
  prioritas: "rendah" | "sedang" | "tinggi";
}

const colors = {
  pink_primary: "#E88BA8",
  pink_soft: "#F8C8D8",
  pink_light: "#FFF1F5",
  pink_accent: "#D96B91",
  text_primary: "#29232A",
  text_secondary: "#77717A",
  border_soft: "#F2DCE5",
};

export default function LaporanMasalah() {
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

    console.log("Laporan masalah:", {
      ...form,
      createdAt: new Date().toISOString(),
    });

    setSuccess(true);
    setError("");

    setTimeout(() => {
      navigate("/dashboard", { replace: true });
    }, 2000);
  }

  if (success) {
    return (
      <main className="min-h-screen p-4 flex items-center justify-center" style={{ backgroundColor: colors.pink_light }}>
        <Card variant="elevated" padding="lg" className="text-center max-w-sm">
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4"
            style={{ backgroundColor: "#D1FAE5" }}
          >
            <CheckCircle className="text-green-600" size={32} />
          </div>
          <h2 className="text-xl font-semibold mb-2" style={{ color: colors.text_primary }}>
            Laporan dikirim!
          </h2>
          <p style={{ color: colors.text_secondary }} className="text-sm">
            Terima kasih telah melaporkan masalah. Pemilik kos akan segera meninjau laporan Anda.
          </p>
        </Card>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-4 md:p-6 lg:p-8" style={{ backgroundColor: colors.pink_light }}>
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-semibold mb-4 rounded-lg px-2 py-1 transition"
            style={{ color: colors.pink_accent }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.pink_soft)}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
          >
            <ArrowLeft size={16} /> Kembali
          </Link>
          <h1 className="text-3xl md:text-4xl font-semibold mb-1" style={{ color: colors.text_primary }}>
            Laporkan Masalah
          </h1>
          <p className="text-sm" style={{ color: colors.text_secondary }}>
            Laporkan kerusakan, masalah fasilitas, atau kebersihan kamar Anda kepada pemilik kos.
          </p>
        </div>

        {/* Form Card */}
        <Card variant="elevated" padding="lg">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Kategori */}
            <div>
              <label className="block text-sm font-semibold mb-1.5" style={{ color: colors.text_primary }}>
                Kategori Masalah <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <select
                value={form.kategori}
                onChange={(e) => setForm({ ...form, kategori: e.target.value as any })}
                className="w-full px-3 py-2 rounded-lg border-2 focus:outline-none text-sm"
                style={{
                  borderColor: colors.border_soft,
                  backgroundColor: "white",
                  color: colors.text_primary,
                }}
              >
                <option value="kerusakan">Kerusakan barang/fasilitas</option>
                <option value="fasilitas">Masalah fasilitas (air, listrik, dll)</option>
                <option value="kebersihan">Kebersihan kamar</option>
                <option value="lainnya">Lainnya</option>
              </select>
            </div>

            {/* Judul */}
            <Input
              label="Judul Laporan"
              value={form.judul}
              onChange={(e) => {
                setForm({ ...form, judul: e.target.value });
                setError("");
              }}
              placeholder="Contoh: Keran air bocor di kamar mandi"
              required
              fullWidth
            />

            {/* Deskripsi */}
            <div>
              <label className="block text-sm font-semibold mb-1.5" style={{ color: colors.text_primary }}>
                Deskripsi Detail <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <textarea
                value={form.deskripsi}
                onChange={(e) => {
                  setForm({ ...form, deskripsi: e.target.value });
                  setError("");
                }}
                placeholder="Jelaskan masalah secara detail agar pemilik kos dapat menindaklanjuti dengan baik."
                rows={5}
                className="w-full px-3 py-2 rounded-lg border-2 focus:outline-none resize-none text-sm"
                style={{
                  borderColor: colors.border_soft,
                  backgroundColor: "white",
                  color: colors.text_primary,
                }}
                required
              />
            </div>

            {/* Prioritas */}
            <div>
              <label className="block text-sm font-semibold mb-2.5" style={{ color: colors.text_primary }}>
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
                      className="w-4 h-4"
                      style={{ accentColor: colors.pink_primary }}
                    />
                    <span className="text-sm font-medium capitalize" style={{ color: colors.text_primary }}>
                      {level === "rendah" ? "Rendah" : level === "sedang" ? "Sedang" : "Tinggi"}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="flex items-start gap-3 rounded-lg px-4 py-3" style={{ backgroundColor: "#FEF2F2", border: "1px solid #FECACA" }}>
                <AlertCircle size={18} className="text-red-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* Info Box */}
            <div
              className="flex items-start gap-3 rounded-lg px-4 py-3"
              style={{ backgroundColor: colors.pink_light, border: `1px solid ${colors.border_soft}` }}
            >
              <AlertCircle size={18} className="mt-0.5 flex-shrink-0" style={{ color: colors.pink_primary }} />
              <p className="text-sm" style={{ color: colors.text_primary }}>
                Pemilik kos akan menerima notifikasi laporan Anda dan akan menghubungi untuk penyelesaian masalah.
              </p>
            </div>

            {/* Submit Button */}
            <Button variant="primary" fullWidth type="submit">
              <Send size={16} /> Kirim Laporan
            </Button>
          </form>
        </Card>
      </div>
    </main>
  );
}
