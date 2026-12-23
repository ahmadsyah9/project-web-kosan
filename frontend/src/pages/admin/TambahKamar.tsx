import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle } from "lucide-react";
import api from "../../lib/api";
import { Card, Button, Input } from "../../components/UI";

const colors = {
  pink_primary: "#E88BA8",
  pink_soft: "#F8C8D8",
  pink_light: "#FFF1F5",
  pink_accent: "#D96B91",
  text_primary: "#29232A",
  text_secondary: "#77717A",
  border_soft: "#F2DCE5",
};

export default function TambahKamar() {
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
      <main className="min-h-screen p-4 flex items-center justify-center" style={{ backgroundColor: colors.pink_light }}>
        <Card variant="elevated" padding="lg" className="text-center max-w-sm">
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4"
            style={{ backgroundColor: "#D1FAE5" }}
          >
            <CheckCircle className="text-green-600" size={32} />
          </div>
          <h2 className="text-xl font-semibold mb-2" style={{ color: colors.text_primary }}>
            Kamar berhasil ditambahkan!
          </h2>
          <p style={{ color: colors.text_secondary }} className="text-sm">
            Mengalihkan ke daftar kamar...
          </p>
        </Card>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-4 md:p-6" style={{ backgroundColor: colors.pink_light }}>
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            to="/admin/kamar"
            className="inline-flex items-center gap-1.5 text-sm font-semibold mb-4 rounded-lg px-2 py-1 transition"
            style={{ color: colors.pink_accent }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.pink_soft)}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
          >
            <ArrowLeft size={16} /> Kembali
          </Link>
          <h1 className="text-3xl md:text-4xl font-semibold mb-1" style={{ color: colors.text_primary }}>
            Tambah Kamar Baru
          </h1>
          <p className="text-sm" style={{ color: colors.text_secondary }}>
            Isi informasi kamar untuk menambahkan ke sistem
          </p>
        </div>

        {/* Form */}
        <Card variant="elevated" padding="lg">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Nomor Kamar */}
            <Input
              label="Nomor Kamar"
              name="nomor"
              value={formData.nomor}
              onChange={handleChange}
              placeholder="Contoh: 101, A1, Kamar Utama"
              required
              fullWidth
            />

            {/* Harga */}
            <Input
              label="Harga Sewa (Rp/bulan)"
              type="number"
              name="harga"
              value={formData.harga}
              onChange={handleChange}
              placeholder="Contoh: 500000"
              required
              min="0"
              fullWidth
            />

            {/* Fasilitas */}
            <div>
              <label className="block text-sm font-semibold mb-1.5" style={{ color: colors.text_primary }}>
                Fasilitas <span style={{ color: colors.text_secondary }}>(Opsional)</span>
              </label>
              <textarea
                name="fasilitas"
                value={formData.fasilitas}
                onChange={handleChange}
                rows={3}
                placeholder="Contoh: AC, Kasur, Lemari, WiFi, Kamar mandi pribadi"
                className="w-full px-3 py-2 rounded-lg border-2 focus:outline-none resize-none text-sm"
                style={{
                  borderColor: colors.border_soft,
                  backgroundColor: "white",
                  color: colors.text_primary,
                }}
              />
            </div>

            {/* Error */}
            {error && (
              <div
                className="p-3 rounded-lg text-sm"
                style={{ backgroundColor: "#FEF2F2", border: "1px solid #FECACA", color: "#b91c1c" }}
              >
                {error}
              </div>
            )}

            {/* Buttons */}
            <div className="flex gap-3 pt-4" style={{ borderTop: `2px solid ${colors.border_soft}` }}>
              <Link
                to="/admin/kamar"
                className="flex-1 px-4 py-2.5 text-center rounded-lg text-sm font-semibold transition"
                style={{
                  backgroundColor: "white",
                  color: colors.text_primary,
                  border: `2px solid ${colors.border_soft}`,
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.pink_light)}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "white")}
              >
                Batal
              </Link>
              <Button
                variant="primary"
                fullWidth
                type="submit"
                disabled={loading}
                loading={loading}
              >
                {loading ? "Menyimpan..." : "Tambah Kamar"}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </main>
  );
}
