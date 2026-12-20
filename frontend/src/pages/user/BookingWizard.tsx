import {
  ArrowLeft,
  CheckCircle,
  BedDouble,
  Calendar,
  AlertCircle,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import api from "../../lib/api";
import userService from "../../services/userService";
import bookingService from "../../services/bookingService";
import type { User, Booking } from "../../types/auth";

interface KamarData {
  id: number;
  nomor: string;
  harga: number;
  fasilitas?: string | null;
  status: string;
}

interface BookingWizardProps {
  user?: User | null;
}

export default function BookingWizard({ user }: BookingWizardProps) {
  const navigate = useNavigate();

  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [moveInDate, setMoveInDate] = useState("");
  const [durasiButlan, setDurasiButlan] = useState("1");

  const [profile, setProfile] = useState<User | null>(user || null);
  const [kamarList, setKamarList] = useState<KamarData[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [booking, setBooking] = useState<Booking | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        if (!profile) {
          const profileData = await userService.getProfile();
          setProfile(profileData);
        }

        if (profile?.status === 'PENDING_DATA') {
          setError('Lengkapi data diri terlebih dahulu');
          return;
        }

        const response = await api.get("/kamar");
        const kamarData = response.data.data || [];
        const availableKamar = kamarData.filter((kamar: KamarData) => kamar.status === "KOSONG");
        setKamarList(availableKamar);

        if (availableKamar.length > 0) {
          setSelectedRoomId(availableKamar[0].id);
        }
      } catch (err: any) {
        console.error("Error fetching data:", err);
        setError(err.response?.data?.message || "Gagal memuat data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [profile]);

  async function handleBooking(e: React.FormEvent) {
    e.preventDefault();

    if (!selectedRoomId || !moveInDate) {
      setError("Pilih kamar dan tanggal masuk");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const booking = await bookingService.createBooking({
        kamarId: selectedRoomId,
        tanggalMasuk: moveInDate,
        durasiButlan: parseInt(durasiButlan),
      });

      setBooking(booking);
      setSuccess(true);

      setTimeout(() => {
        navigate("/profil", { replace: true });
      }, 3000);
    } catch (err: any) {
      setSubmitting(false);
      setError(err.response?.data?.message || "Gagal membuat pesanan");
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <p className="text-gray-600">Memuat data...</p>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="max-w-sm text-center">
          <AlertCircle className="mx-auto text-red-600 mb-3" size={40} />
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Gagal Memuat Profil</h2>
          <p className="text-gray-600 text-sm mb-4">Silakan login terlebih dahulu</p>
          <Link to="/login" className="inline-block px-6 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 font-medium">
            Pergi ke Login
          </Link>
        </div>
      </main>
    );
  }

  if (profile.status === 'PENDING_DATA') {
    return (
      <main className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="max-w-sm bg-white rounded-lg p-6 border border-yellow-200">
          <AlertCircle className="text-yellow-600 mb-3" size={32} />
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Data Diri Belum Lengkap</h2>
          <p className="text-gray-600 text-sm mb-4">
            Lengkapi profil terlebih dahulu sebelum memesan kamar.
          </p>
          <Link
            to="/profil/edit"
            className="block w-full px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 text-center font-medium"
          >
            Lengkapi Data Diri
          </Link>
        </div>
      </main>
    );
  }

  if (success && booking) {
    return (
      <main className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="max-w-sm text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
            <CheckCircle className="text-green-600" size={32} />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Pesanan Berhasil!</h2>
          <p className="text-gray-600 text-sm mb-1">
            Nomor pesanan: <span className="font-semibold">#{booking.id}</span>
          </p>
          <p className="text-gray-600 text-sm mb-6">
            Admin akan memeriksa pesanan Anda segera.
          </p>
          <Link
            to="/profil"
            className="inline-block px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium"
          >
            Lihat Pesanan
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link to="/profil" className="inline-flex items-center gap-2 text-pink-600 hover:text-pink-700 mb-4 font-medium text-sm">
            <ArrowLeft size={16} /> Kembali
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Pesan Kamar</h1>
          <p className="text-gray-600 mt-2">Pilih kamar dan tanggal masuk Anda</p>
        </div>

        {/* Form */}
        <form onSubmit={handleBooking} className="bg-white rounded-lg p-6 md:p-8 space-y-6">
          {/* Pilih Kamar */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-3">
              Pilih Kamar
            </label>
            {kamarList.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {kamarList.map((kamar) => (
                  <button
                    key={kamar.id}
                    type="button"
                    onClick={() => {
                      setSelectedRoomId(kamar.id);
                      setError("");
                    }}
                    className={`p-4 border-2 rounded-lg text-left transition ${
                      selectedRoomId === kamar.id
                        ? "border-pink-600 bg-pink-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold text-gray-900">Kamar {kamar.nomor}</p>
                        <p className="text-xs text-gray-600 mt-1">{kamar.fasilitas || "Standar"}</p>
                        <p className="text-sm font-medium text-pink-600 mt-2">
                          Rp {kamar.harga.toLocaleString('id-ID')}
                        </p>
                      </div>
                      {selectedRoomId === kamar.id && (
                        <CheckCircle className="text-pink-600" size={20} />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 bg-gray-50 rounded-lg border border-gray-200">
                <BedDouble className="mx-auto text-gray-400 mb-2" size={32} />
                <p className="text-gray-600 text-sm">Belum ada kamar kosong</p>
              </div>
            )}
          </div>

          {/* Tanggal Masuk */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Tanggal Masuk
            </label>
            <input
              type="date"
              value={moveInDate}
              onChange={(e) => {
                setMoveInDate(e.target.value);
                setError("");
              }}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              required
            />
          </div>

          {/* Durasi */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Durasi Sewa
            </label>
            <select
              value={durasiButlan}
              onChange={(e) => setDurasiButlan(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            >
              <option value="1">1 Bulan</option>
              <option value="3">3 Bulan</option>
            </select>
          </div>

          {/* Error */}
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={18} />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            <Link
              to="/profil"
              className="px-6 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition"
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={submitting || !selectedRoomId || !moveInDate}
              className="flex-1 px-6 py-2.5 bg-pink-600 hover:bg-pink-700 disabled:bg-gray-300 text-white rounded-lg font-medium transition"
            >
              {submitting ? "Memproses..." : "Pesan Sekarang"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
