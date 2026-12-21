import {
  ArrowLeft,
  CheckCircle,
  BedDouble,
  Calendar,
  AlertCircle,
  ChevronRight,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import api from "../../lib/api";
import userService from "../../services/userService";
import bookingService from "../../services/bookingService";
import type { User } from "../../types/auth";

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

  // States
  const [currentStep, setCurrentStep] = useState(1);
  const [profile, setProfile] = useState<User | null>(user || null);
  const [kamarList, setKamarList] = useState<KamarData[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Step 1: Data Diri
  const [formDataDiri, setFormDataDiri] = useState({
    nama: "",
    noHp: "",
    noKtp: "",
    alamat: "",
  });

  // Step 2: Pilih Kamar
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [moveInDate, setMoveInDate] = useState("");
  const [durasiButlan, setDurasiButlan] = useState("1");

  // Step 3: Pembayaran
  const [metodePayment, setMetodePayment] = useState("TRANSFER_BANK");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        if (!profile) {
          const profileData = await userService.getProfile();
          setProfile(profileData);
          setFormDataDiri({
            nama: profileData.nama || "",
            noHp: profileData.noHp || "",
            noKtp: profileData.noKtp || "",
            alamat: profileData.alamat || "",
          });
        } else {
          setFormDataDiri({
            nama: profile.nama || "",
            noHp: profile.noHp || "",
            noKtp: profile.noKtp || "",
            alamat: profile.alamat || "",
          });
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

  // Handle Step 1 - Save Data Diri
  const handleStep1Submit = async () => {
    if (!formDataDiri.nama || !formDataDiri.noHp || !formDataDiri.noKtp || !formDataDiri.alamat) {
      setError("Semua field harus diisi");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      await api.put("/user/profile", formDataDiri);
      setProfile({
        ...profile!,
        ...formDataDiri,
      });
      setCurrentStep(2);
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal menyimpan data diri");
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Step 2 - Lanjut ke Pembayaran
  const handleStep2Submit = () => {
    if (!selectedRoomId || !moveInDate) {
      setError("Pilih kamar dan tanggal masuk");
      return;
    }
    setError("");
    setCurrentStep(3);
  };

  // Handle Step 3 - Konfirmasi Pesanan
  const handleStep3Submit = async () => {
    setSubmitting(true);
    setError("");

    try {
      await bookingService.createBooking({
        kamarId: selectedRoomId!,
        tanggalMasuk: moveInDate,
        durasiButlan: parseInt(durasiButlan),
      });

      setSuccess(true);

      setTimeout(() => {
        navigate("/notifikasi", { replace: true });
      }, 2000);
    } catch (err: any) {
      setSubmitting(false);
      setError(err.response?.data?.message || "Gagal membuat pesanan");
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <p className="text-gray-600">Memuat data...</p>
      </main>
    );
  }

  if (success) {
    return (
      <main className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="max-w-sm text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
            <CheckCircle className="text-green-600" size={32} />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Pesanan Berhasil!</h2>
          <p className="text-gray-600 text-sm mb-6">
            Admin akan memeriksa pesanan Anda segera. Cek halaman notifikasi untuk melihat status.
          </p>
          <Link
            to="/notifikasi"
            className="inline-block px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium"
          >
            Lihat Notifikasi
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
          <Link to="/" className="inline-flex items-center gap-2 text-red-700 hover:text-red-800 mb-4 font-medium text-sm">
            <ArrowLeft size={16} /> Kembali
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Pesan Kamar</h1>
          <p className="text-gray-600 mt-2">Step {currentStep} dari 3</p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center flex-1">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm ${
                    step <= currentStep
                      ? "bg-red-700 text-white"
                      : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {step}
                </div>
                {step < 3 && (
                  <div
                    className={`flex-1 h-1 mx-2 ${
                      step < currentStep ? "bg-red-700" : "bg-gray-200"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between text-xs text-gray-600">
            <span>Data Diri</span>
            <span>Pilih Kamar</span>
            <span>Pembayaran</span>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
            <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={18} />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* STEP 1: DATA DIRI */}
        {currentStep === 1 && (
          <form onSubmit={(e) => { e.preventDefault(); handleStep1Submit(); }} className="bg-white rounded-lg p-6 md:p-8 space-y-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Lengkapi Data Diri</h2>

            {/* Nama */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Nama <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formDataDiri.nama}
                onChange={(e) => setFormDataDiri({ ...formDataDiri, nama: e.target.value })}
                placeholder="Nama lengkap"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-700"
                required
              />
            </div>

            {/* Nomor HP */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Nomor HP <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                value={formDataDiri.noHp}
                onChange={(e) => setFormDataDiri({ ...formDataDiri, noHp: e.target.value })}
                placeholder="08xx-xxxx-xxxx"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-700"
                required
              />
            </div>

            {/* Nomor KTP */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Nomor KTP <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formDataDiri.noKtp}
                onChange={(e) => setFormDataDiri({ ...formDataDiri, noKtp: e.target.value })}
                placeholder="Nomor identitas"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-700"
                required
              />
            </div>

            {/* Alamat */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Alamat <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formDataDiri.alamat}
                onChange={(e) => setFormDataDiri({ ...formDataDiri, alamat: e.target.value })}
                placeholder="Jalan, nomor, kota, provinsi"
                rows={3}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-700 resize-none"
                required
              />
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-4 border-t">
              <Link
                to="/"
                className="px-6 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
              >
                Batal
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 px-6 py-2.5 bg-red-700 hover:bg-red-800 disabled:bg-gray-300 text-white rounded-lg font-medium flex items-center justify-center gap-2"
              >
                Lanjut <ChevronRight size={18} />
              </button>
            </div>
          </form>
        )}

        {/* STEP 2: PILIH KAMAR */}
        {currentStep === 2 && (
          <form onSubmit={(e) => { e.preventDefault(); handleStep2Submit(); }} className="bg-white rounded-lg p-6 md:p-8 space-y-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Pilih Kamar & Durasi</h2>

            {/* Pilih Kamar */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                Pilih Kamar <span className="text-red-500">*</span>
              </label>
              {kamarList.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {kamarList.map((kamar) => (
                    <button
                      key={kamar.id}
                      type="button"
                      onClick={() => setSelectedRoomId(kamar.id)}
                      className={`p-4 border-2 rounded-lg text-left transition ${
                        selectedRoomId === kamar.id
                          ? "border-red-700 bg-rose-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-semibold text-gray-900">Kamar {kamar.nomor}</p>
                          <p className="text-xs text-gray-600 mt-1">{kamar.fasilitas || "Standar"}</p>
                          <p className="text-sm font-medium text-red-700 mt-2">
                            Rp {kamar.harga.toLocaleString('id-ID')}
                          </p>
                        </div>
                        {selectedRoomId === kamar.id && (
                          <CheckCircle className="text-red-700" size={20} />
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
                Tanggal Masuk <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={moveInDate}
                onChange={(e) => setMoveInDate(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-700"
                required
              />
            </div>

            {/* Durasi */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Durasi Sewa <span className="text-red-500">*</span>
              </label>
              <select
                value={durasiButlan}
                onChange={(e) => setDurasiButlan(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-700"
              >
                <option value="1">1 Bulan</option>
                <option value="3">3 Bulan</option>
              </select>
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-4 border-t">
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="px-6 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
              >
                Kembali
              </button>
              <button
                type="submit"
                className="flex-1 px-6 py-2.5 bg-red-700 hover:bg-red-800 text-white rounded-lg font-medium flex items-center justify-center gap-2"
              >
                Lanjut <ChevronRight size={18} />
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: PEMBAYARAN */}
        {currentStep === 3 && (
          <div className="bg-white rounded-lg p-6 md:p-8 space-y-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Konfirmasi Pembayaran</h2>

            {/* Summary */}
            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Kamar:</span>
                <span className="font-semibold text-gray-900">
                  Kamar {kamarList.find(k => k.id === selectedRoomId)?.nomor}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Harga:</span>
                <span className="font-semibold text-gray-900">
                  Rp {(kamarList.find(k => k.id === selectedRoomId)?.harga || 0).toLocaleString('id-ID')} / bulan
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Durasi:</span>
                <span className="font-semibold text-gray-900">{durasiButlan} Bulan</span>
              </div>
              <div className="flex justify-between text-sm border-t pt-3">
                <span className="text-gray-600">Total:</span>
                <span className="font-semibold text-red-700 text-lg">
                  Rp {((kamarList.find(k => k.id === selectedRoomId)?.harga || 0) * parseInt(durasiButlan)).toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            {/* Metode Pembayaran */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                Metode Pembayaran <span className="text-red-500">*</span>
              </label>
              <div className="space-y-2">
                {[
                  { value: 'TRANSFER_BANK', label: '🏦 Transfer Bank' },
                  { value: 'E_WALLET', label: '📱 E-Wallet (OVO, GCash, Dana)' },
                  { value: 'QRIS', label: '📲 QRIS' },
                  { value: 'TUNAI', label: '💵 Tunai' },
                ].map((method) => (
                  <label key={method.value} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      name="metode"
                      value={method.value}
                      checked={metodePayment === method.value}
                      onChange={(e) => setMetodePayment(e.target.value)}
                      className="w-4 h-4 text-red-700"
                    />
                    <span className="text-sm font-medium text-gray-900">{method.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-4 border-t">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="px-6 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
              >
                Kembali
              </button>
              <button
                onClick={handleStep3Submit}
                disabled={submitting}
                className="flex-1 px-6 py-2.5 bg-red-700 hover:bg-red-800 disabled:bg-gray-300 text-white rounded-lg font-medium"
              >
                {submitting ? "Memproses..." : "Konfirmasi Pesanan"}
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
