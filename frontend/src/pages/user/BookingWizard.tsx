import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Check,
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
  const [step, setStep] = useState(1);

  // Form data
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [moveInDate, setMoveInDate] = useState("");
  const [durasiButlan, setDurasiButlan] = useState("1");

  // State
  const [profile, setProfile] = useState<User | null>(user || null);
  const [kamarList, setKamarList] = useState<KamarData[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [booking, setBooking] = useState<Booking | null>(null);

  // Fetch profile & kamar list
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Get current user profile
        if (!profile) {
          const profileData = await userService.getProfile();
          setProfile(profileData);
        }

        // Check if profile is complete
        if (profile?.status === 'PENDING_DATA') {
          setError('Lengkapi data diri terlebih dahulu sebelum memesan kamar');
          setStep(0); // Block
          return;
        }

        // Fetch available rooms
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

  function validateStep1(): boolean {
    if (!selectedRoomId) {
      setError("Pilih kamar terlebih dahulu");
      return false;
    }
    if (!moveInDate) {
      setError("Pilih tanggal masuk");
      return false;
    }
    return true;
  }

  async function handleBooking(e: React.FormEvent) {
    e.preventDefault();

    if (!validateStep1()) {
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const booking = await bookingService.createBooking({
        kamarId: selectedRoomId!,
        tanggalMasuk: moveInDate,
        durasiButlan: parseInt(durasiButlan),
      });

      setBooking(booking);
      setSuccess(true);

      // Redirect after 3 seconds
      setTimeout(() => {
        navigate("/profil", { replace: true });
      }, 3000);
    } catch (err: any) {
      setSubmitting(false);
      const errorMsg = err.response?.data?.message || err.message || "Gagal membuat pesanan";
      setError(errorMsg);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-gray-600">Memuat data...</p>
        </div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <AlertCircle className="mx-auto mb-3 text-red-600" size={32} />
            <h2 className="text-xl font-semibold text-red-900 mb-2">Gagal Memuat Profil</h2>
            <p className="text-red-800 mb-4">Silakan login terlebih dahulu</p>
            <Link to="/login" className="inline-block px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
              Pergi ke Login
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (profile.status === 'PENDING_DATA') {
    return (
      <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <div className="flex items-start gap-4">
              <AlertCircle className="text-yellow-600 mt-0.5 flex-shrink-0" size={24} />
              <div>
                <h2 className="text-lg font-semibold text-yellow-900 mb-2">Data Diri Belum Lengkap</h2>
                <p className="text-yellow-800 mb-4">
                  Anda perlu melengkapi data diri (nomor HP, KTP, dan alamat) sebelum dapat memesan kamar.
                </p>
                <Link
                  to="/profil/edit"
                  className="inline-block px-6 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700"
                >
                  Lengkapi Data Diri
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (success && booking) {
    return (
      <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="text-green-600" size={32} />
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Pesanan Berhasil Dibuat!</h2>
          <p className="text-gray-600 mb-2">
            Nomor pesanan: <strong>#{booking.id}</strong>
          </p>
          <p className="text-gray-600 mb-6">
            Admin akan memeriksa pesanan Anda. Status akan diperbarui segera.
          </p>
          <Link
            to="/profil"
            className="inline-block px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Lihat Pesanan
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Link to="/profil" className="inline-flex items-center gap-2 text-pink-600 hover:text-pink-700 mb-4">
            <ArrowLeft size={16} /> Kembali
          </Link>
          <h1 className="text-3xl font-semibold text-gray-900">Pesan Kamar</h1>
          <p className="text-gray-600 mt-2">Pilih kamar dan tanggal masuk Anda</p>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-blue-900">
            <strong>Status:</strong> {profile.status === 'PROFILE_COMPLETE' ? '✓ Data diri lengkap' : 'Tidak lengkap'}
          </p>
        </div>

        <form onSubmit={handleBooking} className="bg-white rounded-lg shadow p-6 space-y-6">
          {/* Pilih Kamar */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <BedDouble size={18} />
              Pilih Kamar
            </label>
            {loading ? (
              <p className="text-gray-600">Memuat kamar...</p>
            ) : kamarList.length > 0 ? (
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
                        : "border-gray-300 hover:border-gray-400"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold text-gray-900">Kamar {kamar.nomor}</p>
                        <p className="text-sm text-gray-600">{kamar.fasilitas || "Fasilitas standar"}</p>
                        <p className="text-sm font-medium text-pink-600 mt-1">
                          Rp {kamar.harga.toLocaleString('id-ID')}/bulan
                        </p>
                      </div>
                      {selectedRoomId === kamar.id && (
                        <Check className="text-pink-600" size={20} />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 bg-gray-50 rounded-lg">
                <BedDouble size={32} className="mx-auto text-gray-400 mb-2" />
                <p className="text-gray-600">Belum ada kamar kosong</p>
              </div>
            )}
          </div>

          {/* Tanggal Masuk */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <Calendar size={18} />
              Tanggal Masuk
            </label>
            <input
              type="date"
              value={moveInDate}
              onChange={(e) => {
                setMoveInDate(e.target.value);
                setError("");
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-600"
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
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-600"
            >
              <option value="1">1 Bulan</option>
              <option value="3">3 Bulan</option>
            </select>
            <p className="text-xs text-gray-500 mt-1">
              Harga sewa untuk {durasiButlan} bulan
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-lg px-3 py-3">
              <span className="text-red-600 mt-0.5">⚠️</span>
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            <Link
              to="/profil"
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={submitting || !selectedRoomId || !moveInDate}
              className="flex-1 px-6 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {submitting ? "Memproses..." : (
                <>
                  Pesan Sekarang
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
