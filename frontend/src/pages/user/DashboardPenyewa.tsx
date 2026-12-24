import { Card, GlassPage } from "../../components/GlassPage";
import { ArrowUpRight, Home, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import api from "../../lib/api";
import { Badge } from "../../components/UI";

interface DashboardPenyewaProps {
  accountId: string | number;
  tenantName?: string;
}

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
  status: string;
}

interface Tagihan {
  id: number;
  sewaId: number;
  jenis: string;
  jumlah: number;
  jatuhTempo: string;
  status: string;
}

const colors = {
  pink_primary: '#E88BA8',
  pink_soft: '#F8C8D8',
  pink_light: '#FFF1F5',
  pink_accent: '#D96B91',
  text_primary: '#29232A',
  text_secondary: '#77717A',
  border_soft: '#F2DCE5',
};

export default function DashboardPenyewa({ accountId, tenantName }: DashboardPenyewaProps) {
  const [sewa, setSewa] = useState<Sewa | null>(null);
  const [kamar, setKamar] = useState<Kamar | null>(null);
  const [tagihans, setTagihans] = useState<Tagihan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Fetch sewa penyewa
        try {
          const sewaResponse = await api.get("/sewa/my-sewa");
          console.log("Sewa response:", sewaResponse.data);
          const sewaData = Array.isArray(sewaResponse.data.data) ? sewaResponse.data.data : (sewaResponse.data.data ? [sewaResponse.data.data] : []);
          console.log("Sewa data array:", sewaData);
          const activeSewa = sewaData.find((s: Sewa) => s.status === "AKTIF");
          console.log("Active sewa found:", activeSewa);
          setSewa(activeSewa || null);

          if (activeSewa) {
            // Fetch kamar
            try {
              const kamarResponse = await api.get(`/kamar/${activeSewa.kamarId}`);
              console.log("Kamar response:", kamarResponse.data);
              setKamar(kamarResponse.data.data || null);
            } catch (kamarErr: any) {
              console.error("Kamar fetch error:", kamarErr);
            }

            // Fetch tagihan
            try {
              const tagihanResponse = await api.get("/tagihan/my-tagihan");
              console.log("Tagihan response:", tagihanResponse.data);
              const tagihanData = Array.isArray(tagihanResponse.data.data) ? tagihanResponse.data.data : [];
              setTagihans(tagihanData);
            } catch (tagihanErr: any) {
              console.error("Tagihan fetch error:", tagihanErr);
              setTagihans([]);
            }
          }
        } catch (sewaErr: any) {
          console.error("Sewa fetch error:", sewaErr);
          setError("Gagal memuat data sewa");
          setSewa(null);
        }

        setError("");
      } catch (err: any) {
        console.error("Error fetching data:", err);
        setError("Gagal memuat data dashboard");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <GlassPage className="min-h-screen p-4 md:p-6 lg:p-8">
        <div className="max-w-6xl mx-auto">
          <p className="text-center" style={{ color: colors.text_secondary }}>Memuat...</p>
        </div>
      </GlassPage>
    );
  }

  if (error) {
    return (
      <GlassPage className="min-h-screen p-4 md:p-6 lg:p-8">
        <div className="max-w-6xl mx-auto">
          <p className="text-center font-medium" style={{ color: '#DC2626' }}>{error}</p>
        </div>
      </GlassPage>
    );
  }

  return (
    <GlassPage className="min-h-screen p-4 md:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl md:text-4xl font-semibold" style={{ color: colors.text_primary, textAlign:"left" }}>
            Halo, {tenantName?.trim() || "Penyewa"}
          </h1>
          <p className="text-sm mt-1" style={{ color: colors.text_secondary }}>
            Kelola kamar, tagihan, dan profil Anda di sini.
          </p>
        </header>

        {sewa && kamar ? (
          <>
            {/* Alert: Status */}
            <div className="flex items-start gap-3 rounded-lg px-4 py-3 mb-6" style={{ backgroundColor: colors.pink_soft, border: `2px solid ${colors.border_soft}` }}>
              <span className="mt-0.5" style={{ color: colors.pink_primary }}>
                <AlertCircle size={18} />
              </span>
              <p className="text-sm" style={{ color: colors.text_primary }}>
                Anda sedang menempati <strong>Kamar {kamar.nomor}</strong>. Status: <strong>{sewa.status}</strong>
              </p>
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {/* Card 1: Kamar */}
              <Card variant="elevated" padding="md">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm mb-1" style={{ color: colors.text_secondary }}>Kamar Anda</p>
                    <h3 className="text-2xl font-bold" style={{ color: colors.text_primary, textAlign:"left" }}>
                      Kamar {kamar.nomor}
                    </h3>
                  </div>
                  <div className="p-3 rounded-lg" style={{ backgroundColor: colors.pink_soft }}>
                    <Home size={24} style={{ color: colors.pink_primary }} />
                  </div>
                </div>
              </Card>

              {/* Card 2: Harga */}
              <Card variant="elevated" padding="md">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm mb-1" style={{ color: colors.text_secondary }}>Harga Sewa</p>
                    <h3 className="text-2xl font-bold" style={{ color: colors.text_primary, textAlign:"left" }}>
                      Rp {kamar.harga?.toLocaleString("id-ID")}
                    </h3>
                    <p className="text-xs mt-1" style={{ color: colors.text_secondary }}>per bulan</p>
                  </div>
                  <div className="p-3 rounded-lg" style={{ backgroundColor: colors.pink_soft }}>
                    <ArrowUpRight size={24} style={{ color: colors.pink_primary }} />
                  </div>
                </div>
              </Card>

              {/* Card 3: Status */}
              <Card variant="elevated" padding="md">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm mb-1" style={{ color: colors.text_secondary }}>Status Sewa</p>
                    <h3 className="text-2xl font-bold" style={{ color: colors.text_primary, textAlign:"left" }}>
                      {sewa.status === "AKTIF" ? "✓ Aktif" : sewa.status}
                    </h3>
                    <p className="text-xs mt-1" style={{ color: colors.text_secondary }}>
                      Masuk: {new Date(sewa.tanggalMulai).toLocaleDateString("id-ID")}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg" style={{ backgroundColor: colors.pink_soft }}>
                    <ArrowUpRight size={24} style={{ color: colors.pink_primary }} />
                  </div>
                </div>
              </Card>
            </div>

            {/* Quick Links */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-8">
              <Link to="/profil">
                <Card variant="default" padding="md" className="text-center hover:shadow-md transition h-full">
                  <p className="text-2xl mb-2">👤</p>
                  <p style={{ color: colors.text_primary }} className="font-semibold">Profil</p>
                </Card>
              </Link>
              <Link to="/kamar-saya">
                <Card variant="default" padding="md" className="text-center hover:shadow-md transition h-full">
                  <p className="text-2xl mb-2">🏠</p>
                  <p style={{ color: colors.text_primary }} className="font-semibold">Kamar Saya</p>
                </Card>
              </Link>
              <Link to="/tagihan">
                <Card variant="default" padding="md" className="text-center hover:shadow-md transition h-full">
                  <p className="text-2xl mb-2">📝</p>
                  <p style={{ color: colors.text_primary }} className="font-semibold">Tagihan</p>
                </Card>
              </Link>
              <Link to="/laporan-masalah">
                <Card variant="default" padding="md" className="text-center hover:shadow-md transition h-full">
                  <div className="inline-flex items-center justify-center w-10 h-10 rounded-full mb-2" style={{ backgroundColor: "#25D366", color: "white" }}>
                    <svg viewBox="0 0 32 32" width="24" height="24" fill="currentColor" aria-hidden="true">
                      <path d="M16.01 3.2A12.74 12.74 0 0 0 5.2 22.16L3.5 28.43l6.42-1.68A12.73 12.73 0 1 0 16.01 3.2Zm0 23.3a10.58 10.58 0 0 1-5.39-1.47l-.39-.23-3.81 1 1.02-3.72-.25-.38A10.58 10.58 0 1 1 16 26.5Zm5.8-7.92c-.32-.16-1.88-.93-2.17-1.04-.29-.1-.5-.16-.71.16-.21.32-.82 1.04-1 1.25-.18.21-.37.24-.69.08-.32-.16-1.34-.49-2.55-1.57-.94-.84-1.58-1.87-1.76-2.19-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.55.16-.18.21-.32.32-.53.1-.21.05-.4-.03-.55-.08-.16-.71-1.71-.97-2.34-.26-.61-.52-.53-.71-.54h-.61c-.21 0-.55.08-.84.4-.29.32-1.1 1.08-1.1 2.63s1.13 3.05 1.29 3.26c.16.21 2.22 3.39 5.38 4.75.75.32 1.34.51 1.79.66.75.24 1.44.21 1.98.13.6-.09 1.88-.77 2.14-1.51.26-.74.26-1.38.18-1.51-.08-.13-.29-.21-.61-.37Z" />
                    </svg>
                  </div>
                  <p style={{ color: colors.text_primary }} className="font-semibold">Laporan Masalah</p>
                </Card>
              </Link>
            </div>

            {/* Tagihan Section */}
            <Card variant="elevated" padding="lg">
              <h2 className="text-xl font-semibold mb-4" style={{ color: colors.text_primary, textAlign:"left" }}>Tagihan Mendatang</h2>
              {tagihans.length > 0 ? (
                <div className="space-y-3">
                  {tagihans.map((tagihan) => (
                    <div key={tagihan.id} className="flex items-center justify-between p-4 rounded-lg" style={{ border: `2px solid ${colors.border_soft}`, backgroundColor: 'white' }}>
                      <div>
                        <p className="font-medium" style={{ color: colors.text_primary }}>{tagihan.jenis}</p>
                        <p className="text-sm" style={{ color: colors.text_secondary }}>
                          Jatuh Tempo: {new Date(tagihan.jatuhTempo).toLocaleDateString("id-ID")}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold" style={{ color: colors.text_primary }}>
                          Rp {tagihan.jumlah.toLocaleString("id-ID")}
                        </p>
                        <Badge variant={tagihan.status === "BELUM_LUNAS" ? "warning" : "success"} size="sm">
                          {tagihan.status === "BELUM_LUNAS" ? "Belum Lunas" : "Lunas"}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center py-4" style={{ color: colors.text_secondary }}>Tidak ada tagihan saat ini</p>
              )}
            </Card>
          </>
        ) : (
          <Card variant="elevated" padding="lg" className="text-center">
            <Home size={48} className="mx-auto mb-4" style={{ color: colors.text_secondary }} />
            <h2 className="text-xl font-semibold mb-2" style={{ color: colors.text_primary, textAlign:"left" }}>
              Belum ada sewa aktif
            </h2>
            <p className="mb-6" style={{ color: colors.text_secondary }}>
              Silakan pesan kamar untuk mulai menempati kosan.
            </p>
            <Link
              to="/pesan-kamar"
              className="inline-block px-6 py-2 text-white rounded-lg transition"
              style={{ backgroundColor: colors.pink_primary }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.pink_accent}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.pink_primary}
            >
              Pesan Kamar
            </Link>
          </Card>
        )}
      </div>
    </GlassPage>
  );
}
