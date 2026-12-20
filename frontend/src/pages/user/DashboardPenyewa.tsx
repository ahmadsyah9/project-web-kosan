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
  const [tagihan, setTagihan] = useState<Tagihan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Fetch sewa penyewa
        const sewaResponse = await api.get("/sewa/my-sewa");
        const sewaData = sewaResponse.data.data || [];
        const activeSewa = sewaData.find((s: Sewa) => s.status === "AKTIF");
        setSewa(activeSewa || null);

        if (activeSewa) {
          // Fetch kamar
          const kamarResponse = await api.get(`/kamar/${activeSewa.kamarId}`);
          setKamar(kamarResponse.data.data);
        }

        // TODO: Fetch tagihan ketika endpoint tersedia
        setError("");
      } catch (err) {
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
              <div className="bg-white rounded-lg shadow p-6 border-l-4 border-pink-600">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Kamar Anda</p>
                    <h3 className="text-2xl font-bold text-gray-900">
                      Kamar {kamar.nomor}
                    </h3>
                  </div>
                  <div className="p-3 bg-pink-100 rounded-lg">
                    <Home size={24} className="text-pink-600" />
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
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <Link
                to="/profil"
                className="bg-white rounded-lg shadow p-4 text-center hover:shadow-lg transition text-gray-700 hover:text-pink-600"
              >
                👤 Profil
              </Link>
              <Link
                to="/kamar-saya"
                className="bg-white rounded-lg shadow p-4 text-center hover:shadow-lg transition text-gray-700 hover:text-pink-600"
              >
                🏠 Kamar Saya
              </Link>
              <Link
                to="/tagihan"
                className="bg-white rounded-lg shadow p-4 text-center hover:shadow-lg transition text-gray-700 hover:text-pink-600"
              >
                📝 Tagihan
              </Link>
              <Link
                to="/laporan-masalah"
                className="bg-white rounded-lg shadow p-4 text-center hover:shadow-lg transition text-gray-700 hover:text-pink-600"
              >
                ⚠️ Lapor Masalah
              </Link>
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
              to="/"
              className="inline-block px-6 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700"
            >
              Kembali ke Beranda
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
