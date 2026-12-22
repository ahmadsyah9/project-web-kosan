import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Home } from "lucide-react";
import api from "../../lib/api";

interface KamarSayaProps {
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
  fasilitas: string | null;
  status: string;
}

export default function KamarSaya({ accountId }: KamarSayaProps) {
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
      <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
        <p className="text-center text-gray-600">Memuat...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Link to="/" className="inline-flex items-center gap-2 text-red-700 hover:text-red-800 mb-4">
            <ArrowLeft size={16} /> Kembali
          </Link>
          <h1 className="text-3xl font-semibold text-gray-900">Kamar Saya</h1>
        </div>

        {kamar && sewa ? (
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center gap-4 mb-6 pb-6 border-b">
              <div className="p-4 bg-rose-100 rounded-lg">
                <Home size={32} className="text-red-700" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Kamar {kamar.nomor}</h2>
                <p className="text-gray-600">Status: {sewa.status}</p>
              </div>
            </div>

            <div className="space-y-6">
              {/* Nomor Kamar */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nomor Kamar
                </label>
                <p className="text-gray-900">{kamar.nomor}</p>
              </div>

              {/* Harga */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Harga Sewa
                </label>
                <p className="text-gray-900">Rp {kamar.harga?.toLocaleString("id-ID")} / bulan</p>
              </div>

              {/* Fasilitas */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fasilitas
                </label>
                <p className="text-gray-900">{kamar.fasilitas || "Standar"}</p>
              </div>

              {/* Tanggal Mulai */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tanggal Mulai
                </label>
                <p className="text-gray-900">
                  {new Date(sewa.tanggalMulai).toLocaleDateString("id-ID")}
                </p>
              </div>

              {/* Tanggal Selesai */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tanggal Selesai
                </label>
                <p className="text-gray-900">
                  {new Date(sewa.tanggalSelesai).toLocaleDateString("id-ID")}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <Home size={48} className="mx-auto mb-4 text-gray-400" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Belum ada kamar
            </h2>
            <p className="text-gray-600">
              Silakan pesan kamar untuk mulai menempati kosan.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
