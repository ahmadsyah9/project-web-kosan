import { Card, GlassPage } from "../../components/GlassPage";
import { ArrowLeft, CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { Button, Input } from "../../components/UI";

// Isi nomor dengan format internasional, contoh: "628123456789"
const WHATSAPP_NUMBER = "";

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
  const [judul, setJudul] = useState("");
  const [kategori, setKategori] = useState("Kamar");
  const [prioritas, setPrioritas] = useState("SEDANG");
  const [deskripsi, setDeskripsi] = useState("");
  const [success, setSuccess] = useState(false);

  const submitReport = (event: React.FormEvent) => {
    event.preventDefault();
    const saved = localStorage.getItem("kosan-laporan");
    const reports = saved ? JSON.parse(saved) : [];
    const next = Array.isArray(reports) ? reports : [];
    next.unshift({
      id: Date.now(),
      userId: 0,
      kategori,
      judul: judul.trim(),
      deskripsi: deskripsi.trim(),
      prioritas,
      createdAt: new Date().toISOString(),
    });
    localStorage.setItem("kosan-laporan", JSON.stringify(next));
    setJudul("");
    setDeskripsi("");
    setSuccess(true);
  };

  const whatsappUrl = WHATSAPP_NUMBER
    ? `https://wa.me/${WHATSAPP_NUMBER}`
    : "https://wa.me/";

  return (
    <GlassPage className="min-h-screen p-4 md:p-6 lg:p-8">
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
          <h1 className="text-3xl md:text-4xl font-semibold mb-1" style={{ color: colors.text_primary, textAlign:"left" }}>
            Hubungi Pemilik Kos
          </h1>
          <p className="text-sm" style={{ color: colors.text_secondary }}>
            Sampaikan kerusakan atau masalah kamar melalui WhatsApp.
          </p>
        </div>

        {success && (
          <Card variant="elevated" padding="md" className="mb-4 flex items-center gap-3">
            <CheckCircle size={20} style={{ color: "#16A34A" }} />
            <p className="text-sm font-semibold" style={{ color: colors.text_primary }}>
              Laporan berhasil dikirim dan akan muncul di menu Laporan admin.
            </p>
          </Card>
        )}

        <Card variant="elevated" padding="lg">
          <form onSubmit={submitReport} className="space-y-5">
            <Input
              label="Judul Masalah"
              name="judul"
              value={judul}
              onChange={(event) => setJudul(event.target.value)}
              placeholder="Contoh: Lampu kamar mati"
              required
              fullWidth
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-1.5" style={{ color: colors.text_primary }}>Kategori</label>
                <select value={kategori} onChange={(event) => setKategori(event.target.value)} className="w-full px-3 py-2 rounded-lg border-2" style={{ borderColor: colors.border_soft, backgroundColor: "rgba(255,255,255,0.55)", color: colors.text_primary }}>
                  <option>Kamar</option>
                  <option>Fasilitas</option>
                  <option>Pembayaran</option>
                  <option>Lainnya</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5" style={{ color: colors.text_primary }}>Prioritas</label>
                <select value={prioritas} onChange={(event) => setPrioritas(event.target.value)} className="w-full px-3 py-2 rounded-lg border-2" style={{ borderColor: colors.border_soft, backgroundColor: "rgba(255,255,255,0.55)", color: colors.text_primary }}>
                  <option value="TINGGI">Tinggi</option>
                  <option value="SEDANG">Sedang</option>
                  <option value="RENDAH">Rendah</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5" style={{ color: colors.text_primary }}>Deskripsi</label>
              <textarea value={deskripsi} onChange={(event) => setDeskripsi(event.target.value)} rows={5} required placeholder="Jelaskan masalah secara singkat..." className="w-full px-3 py-2 rounded-lg border-2 resize-none" style={{ borderColor: colors.border_soft, backgroundColor: "rgba(255,255,255,0.55)", color: colors.text_primary }} />
            </div>
            <div className="flex flex-wrap gap-3">
              <Button type="submit" variant="primary">Kirim Laporan</Button>
              {WHATSAPP_NUMBER && (
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="px-4 py-2.5 rounded-lg text-sm font-semibold" style={{ backgroundColor: "#25D366", color: "#fff" }}>
                  Hubungi via WhatsApp
                </a>
              )}
            </div>
          </form>
        </Card>
      </div>
    </GlassPage>
  );
}
