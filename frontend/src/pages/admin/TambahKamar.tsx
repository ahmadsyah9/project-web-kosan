import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle } from "lucide-react";
import api from "../../lib/api";
import { Button, Input } from "../../components/UI";

const colors = {
  pink_primary: "#E88BA8",
  pink_soft: "#F8C8D8",
  pink_light: "#FFF1F5",
  pink_accent: "#D96B91",
  text_primary: "#29232A",
  text_secondary: "#77717A",
  border_soft: "#F2DCE5",
};

const glassStyles = `
  .lg-glass {
    border-radius: 24px;
    background: linear-gradient(135deg, rgba(255,255,255,.22), rgba(255,255,255,.02) 55%, rgba(255,255,255,.12));
    -webkit-backdrop-filter: blur(4px) saturate(180%);
    backdrop-filter: blur(4px) saturate(180%);
    border: 1px solid rgba(255,255,255,.7);
    box-shadow:
      0 10px 30px rgba(217,107,145,.18),
      inset 0 1px 1px rgba(255,255,255,.95),
      inset 0 -8px 20px rgba(255,255,255,.12);
  }
  .lg-form input, .lg-form textarea {
    background: rgba(255,255,255,.2) !important;
    border: 1px solid rgba(255,255,255,.8) !important;
    border-radius: 16px !important;
    box-shadow: 0 6px 20px rgba(217,107,145,.14), inset 0 1px 1px rgba(255,255,255,.95);
  }
  .lg-form input:focus, .lg-form textarea:focus { outline: 2px solid #E88BA8; outline-offset: 1px; }
`;

const blobs = [
  { color: colors.pink_primary, className: "w-96 h-96 -top-24 -left-20" },
  { color: colors.pink_soft, className: "w-[30rem] h-[30rem] top-1/3 -right-32" },
  { color: colors.pink_accent, className: "w-72 h-72 top-52 left-1/3 opacity-50" },
  { color: colors.pink_soft, className: "w-96 h-96 -bottom-24 left-10" },
];

// Latar halaman bersama untuk tampilan form dan sukses
function Page({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative isolate min-h-screen p-4 md:p-6" style={{ backgroundColor: colors.pink_light }}>
      <style>{glassStyles}</style>
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
        {blobs.map((blob, i) => (
          <div key={i} className={`absolute rounded-full blur-2xl ${blob.className}`} style={{ backgroundColor: blob.color }} />
        ))}
      </div>
      <div className="relative max-w-2xl mx-auto">{children}</div>
    </main>
  );
}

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

  // Alihkan ke daftar kamar 2 detik setelah sukses, dibatalkan jika halaman ditutup
  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => navigate("/admin/kamar", { replace: true }), 2000);
    return () => clearTimeout(timer);
  }, [success, navigate]);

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
    } catch (err: any) {
      setLoading(false);
      setError(err.response?.data?.message || "Gagal tambah kamar");
    }
  };

  if (success) {
    return (
      <Page>
        <div className="lg-glass p-8 text-center max-w-sm mx-auto mt-24">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4" style={{ backgroundColor: "#D1FAE5" }}>
            <CheckCircle className="text-green-600" size={32} />
          </div>
          <h2 className="text-xl font-semibold mb-2" style={{ color: colors.text_primary }}>
            Kamar berhasil ditambahkan!
          </h2>
          <p style={{ color: colors.text_secondary }} className="text-sm">
            Mengalihkan ke daftar kamar...
          </p>
        </div>
      </Page>
    );
  }

  return (
    <Page>
      {/* Header */}
      <div className="mb-8">
        <Link
          to="/admin/kamar"
          className="inline-flex items-center gap-1.5 text-sm font-semibold mb-4 rounded-xl px-2 py-1 hover:bg-white/50 transition"
          style={{ color: colors.pink_accent }}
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
      <div className="lg-glass p-6 md:p-8">
        <form onSubmit={handleSubmit} className="lg-form space-y-6">
          <Input
            label="Nomor Kamar"
            name="nomor"
            value={formData.nomor}
            onChange={handleChange}
            placeholder="Contoh: 101, A1, Kamar Utama"
            required
            fullWidth
          />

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
              className="w-full px-3 py-2 resize-none text-sm"
              style={{ color: colors.text_primary }}
            />
          </div>

          {error && (
            <div
              className="p-3 rounded-2xl text-sm"
              style={{ backgroundColor: "#FEF2F2", border: "1px solid #FECACA", color: "#b91c1c" }}
            >
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-4" style={{ borderTop: `2px solid ${colors.border_soft}` }}>
            <Link
              to="/admin/kamar"
              className="flex-1 px-4 py-2.5 text-center rounded-2xl text-sm font-semibold border border-white/80 bg-white/20 hover:bg-white/50 transition"
              style={{ color: colors.text_primary }}
            >
              Batal
            </Link>
            <Button variant="primary" fullWidth type="submit" disabled={loading} loading={loading}>
              {loading ? "Menyimpan..." : "Tambah Kamar"}
            </Button>
          </div>
        </form>
      </div>
    </Page>
  );
}