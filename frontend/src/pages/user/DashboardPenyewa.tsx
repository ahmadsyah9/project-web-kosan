import { ArrowUpRight, Home, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import api from "../../lib/api";

interface DashboardPenyewaProps {
  accountId: string | number;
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

export default function DashboardPenyewa({ accountId }: DashboardPenyewaProps) {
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
      <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
        <div className="max-w-6xl mx-auto">
          <p className="text-center text-gray-600">Memuat...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
        <div className="max-w-6xl mx-auto">
          <p className="text-center text-red-600">{error}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl md:text-4xl font-semibold text-gray-900">
            Home
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Kelola kamar, tagihan, dan profil Anda di sini.
          </p>
        </header>

        {sewa && kamar ? (
          <>
            {/* Alert: Status */}
            <div className="flex items-start gap-3 bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 mb-6">
              <span className="text-blue-600 mt-0.5">
                <AlertCircle size={18} />
              </span>
              <p className="text-sm text-blue-700">
                Anda sedang menempati <strong>Kamar {kamar.nomor}</strong>. Status: <strong>{sewa.status}</strong>
              </p>
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {/* Card 1: Kamar */}
              <div className="bg-white rounded-lg shadow p-6 border-l-4 border-red-700">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Kamar Anda</p>
                    <h3 className="text-2xl font-bold text-gray-900">
                      Kamar {kamar.nomor}
                    </h3>
                  </div>
                  <div className="p-3 bg-rose-100 rounded-lg">
                    <Home size={24} className="text-red-700" />
                  </div>
                </div>
              </div>

              {/* Card 2: Harga */}
              <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-600">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Harga Sewa</p>
                    <h3 className="text-2xl font-bold text-gray-900">
                      Rp {kamar.harga?.toLocaleString("id-ID")}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">per bulan</p>
                  </div>
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <ArrowUpRight size={24} className="text-blue-600" />
                  </div>
                </div>
              </div>

              {/* Card 3: Status */}
              <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-600">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Status Sewa</p>
                    <h3 className="text-2xl font-bold text-gray-900">
                      {sewa.status === "AKTIF" ? "✓ Aktif" : sewa.status}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Masuk: {new Date(sewa.tanggalMulai).toLocaleDateString("id-ID")}
                    </p>
                  </div>
                  <div className="p-3 bg-green-100 rounded-lg">
                    <ArrowUpRight size={24} className="text-green-600" />
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-8">
              <Link
                to="/profil"
                className="bg-white rounded-lg shadow p-4 text-center hover:shadow-lg transition text-gray-700 hover:text-red-700"
              >
                👤 Profil
              </Link>
              <Link
                to="/kamar-saya"
                className="bg-white rounded-lg shadow p-4 text-center hover:shadow-lg transition text-gray-700 hover:text-red-700"
              >
                🏠 Kamar Saya
              </Link>
              <Link
                to="/tagihan"
                className="bg-white rounded-lg shadow p-4 text-center hover:shadow-lg transition text-gray-700 hover:text-red-700"
              >
                📝 Tagihan
              </Link>
              <Link
                to="/laporan-masalah"
                className="bg-white rounded-lg shadow p-4 text-center hover:shadow-lg transition text-gray-700 hover:text-red-700"
              >
                ⚠️ Lapor Masalah
              </Link>
            </div>

            {/* Tagihan Section */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Tagihan Mendatang</h2>
              {tagihans.length > 0 ? (
                <div className="space-y-3">
                  {tagihans.map((tagihan) => (
                    <div key={tagihan.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">{tagihan.jenis}</p>
                        <p className="text-sm text-gray-500">
                          Jatuh Tempo: {new Date(tagihan.jatuhTempo).toLocaleDateString("id-ID")}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">
                          Rp {tagihan.jumlah.toLocaleString("id-ID")}
                        </p>
                        <span className={`text-xs font-medium px-2 py-1 rounded ${
                          tagihan.status === "BELUM_LUNAS"
                            ? "bg-red-100 text-red-700"
                            : "bg-green-100 text-green-700"
                        }`}>
                          {tagihan.status === "BELUM_LUNAS" ? "Belum Lunas" : "Lunas"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">Tidak ada tagihan saat ini</p>
              )}
            </div>
          </>
        ) : (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <Home size={48} className="mx-auto mb-4 text-gray-400" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Belum ada sewa aktif
            </h2>
            <p className="text-gray-600 mb-6">
              Silakan pesan kamar untuk mulai menempati kosan.
            </p>
            <Link
              to="/pesan-kamar"
              className="inline-block px-6 py-2 bg-red-700 text-white rounded-lg hover:bg-red-800"
            >
              Pesan Kamar
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
