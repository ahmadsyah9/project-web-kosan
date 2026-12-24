import { Card, GlassPage } from "../../components/GlassPage";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Home, Zap, Calendar, MapPin } from "lucide-react";
import api from "../../lib/api";
import { Badge } from "../../components/UI";

interface Sewa {
  id: number;
  userId: number;
  kamarId: number;
  tanggalMulai: string;
  tanggalSelesai: string;
  status: string;
}

interface Kamar {
  id: number;
  nomor: string;
  harga: number;
  fasilitas: string | null;
  status: string;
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

export default function KamarSaya() {
  const [sewa, setSewa] = useState<Sewa | null>(null);
  const [kamar, setKamar] = useState<Kamar | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch sewa penyewa
        const sewaRes = await api.get("/sewa/my-sewa");
        const rawSewa = sewaRes.data.data;
        const sewas: Sewa[] = Array.isArray(rawSewa)
          ? rawSewa
          : rawSewa
          ? [rawSewa]
          : [];
        const activeSewa = sewas.find((s: Sewa) => s.status === "AKTIF");
        setSewa(activeSewa || null);

        // Fetch kamar jika ada sewa aktif
        if (activeSewa) {
          const kamarRes = await api.get(`/kamar/${activeSewa.kamarId}`);
          setKamar(kamarRes.data.data);
        }
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <GlassPage className="min-h-screen p-4 md:p-6 lg:p-8">
        <p className="text-center" style={{ color: colors.text_secondary }}>Memuat...</p>
      </GlassPage>
    );
  }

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
            Kamar Saya
          </h1>
          <p className="text-sm" style={{ color: colors.text_secondary }}>
            Detail kamar yang sedang Anda tempati
          </p>
        </div>

        {kamar && sewa ? (
          <div>
            {/* Hero Card */}
            <Card variant="elevated" padding="lg" className="mb-6">
              <div className="flex items-center gap-4 mb-6 pb-6" style={{ borderBottom: `2px solid ${colors.border_soft}` }}>
                <div className="p-4 rounded-xl" style={{ backgroundColor: colors.pink_light }}>
                  <Home size={28} style={{ color: colors.pink_primary }} />
                </div>
                <div>
                  <h2 className="text-2xl font-semibold" style={{ color: colors.text_primary, textAlign:"left" }}>
                    Kamar {kamar.nomor}
                  </h2>
                  <div className="mt-2">
                    <Badge variant="success" size="sm">
                      {sewa.status}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {/* Nomor Kamar */}
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-lg" style={{ backgroundColor: colors.pink_light }}>
                    <Home size={16} style={{ color: colors.pink_primary }} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.text_secondary }}>
                      Nomor Kamar
                    </p>
                    <p className="text-sm font-semibold mt-1" style={{ color: colors.text_primary }}>
                      {kamar.nomor}
                    </p>
                  </div>
                </div>

                {/* Harga */}
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-lg" style={{ backgroundColor: colors.pink_light }}>
                    <Zap size={16} style={{ color: colors.pink_primary }} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.text_secondary }}>
                      Harga Sewa
                    </p>
                    <p className="text-sm font-semibold mt-1" style={{ color: colors.text_primary }}>
                      Rp {kamar.harga?.toLocaleString("id-ID")} / bulan
                    </p>
                  </div>
                </div>

                {/* Fasilitas */}
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-lg" style={{ backgroundColor: colors.pink_light }}>
                    <Zap size={16} style={{ color: colors.pink_primary }} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.text_secondary }}>
                      Fasilitas
                    </p>
                    <p className="text-sm font-semibold mt-1" style={{ color: colors.text_primary }}>
                      {kamar.fasilitas || "Standar"}
                    </p>
                  </div>
                </div>

                {/* Tanggal Mulai */}
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-lg" style={{ backgroundColor: colors.pink_light }}>
                    <Calendar size={16} style={{ color: colors.pink_primary }} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.text_secondary }}>
                      Tanggal Mulai
                    </p>
                    <p className="text-sm font-semibold mt-1" style={{ color: colors.text_primary }}>
                      {new Date(sewa.tanggalMulai).toLocaleDateString("id-ID", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>

                {/* Tanggal Selesai */}
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-lg" style={{ backgroundColor: colors.pink_light }}>
                    <Calendar size={16} style={{ color: colors.pink_primary }} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.text_secondary }}>
                      Tanggal Selesai
                    </p>
                    <p className="text-sm font-semibold mt-1" style={{ color: colors.text_primary }}>
                      {new Date(sewa.tanggalSelesai).toLocaleDateString("id-ID", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        ) : (
          <Card variant="elevated" padding="lg" className="text-center">
            <Home size={48} className="mx-auto mb-4" style={{ color: colors.pink_primary, opacity: 0.3 }} />
            <h2 className="text-xl font-semibold mb-2" style={{ color: colors.text_primary, textAlign:"left" }}>
              Belum ada kamar
            </h2>
            <p style={{ color: colors.text_secondary }} className="text-sm">
              Silakan pesan kamar untuk mulai menempati kosan.
            </p>
            <Link
              to="/pesan-kamar"
              className="inline-block mt-4 px-4 py-2.5 rounded-lg text-sm font-semibold text-white transition"
              style={{ backgroundColor: colors.pink_primary }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.pink_accent)}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = colors.pink_primary)}
            >
              Pesan Kamar Sekarang
            </Link>
          </Card>
        )}
      </div>
    </GlassPage>
  );
}
