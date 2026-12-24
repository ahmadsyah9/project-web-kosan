import { GlassPage } from "../../components/GlassPage";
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
import { Button } from "../../components/UI";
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
      <GlassPage className="p-4 flex items-center justify-center">
        <p style={{ color: "#77717A" }}>Memuat data...</p>
      </GlassPage>
    );
  }

  if (success) {
    return (
      <GlassPage className="p-4 flex items-center justify-center">
        <div className="max-w-sm text-center">
          <div style={{ backgroundColor: "#F8C8D8" }} className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4">
            <CheckCircle style={{ color: "#E88BA8" }} size={32} />
          </div>
          <h2 style={{ color: "rgba(20,5,30,0.9)" }} className="text-xl font-bold mb-2">Pesanan Berhasil!</h2>
          <p style={{ color: "#77717A" }} className="text-sm mb-6">
            Admin akan memeriksa pesanan Anda segera. Cek halaman notifikasi untuk melihat status.
          </p>
          <Link to="/notifikasi">
            <Button style={{ backgroundColor: "#E88BA8", color: "white" }}>
              Lihat Notifikasi
            </Button>
          </Link>
        </div>
      </GlassPage>
    );
  }

  return (
    <GlassPage className="p-4 md:p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link to="/" style={{ color: "#E88BA8" }} className="inline-flex items-center gap-2 hover:opacity-80 mb-4 font-medium text-sm transition">
            <ArrowLeft size={16} /> Kembali
          </Link>
          <h1 style={{ color: "rgba(20,5,30,0.9)" }} className="text-2xl md:text-3xl font-bold">Pesan Kamar</h1>
          <p style={{ color: "#77717A" }} className="mt-2">Step {currentStep} dari 3</p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center flex-1">
                <div
                  style={{
                    backgroundColor: step <= currentStep ? "#E88BA8" : "#F2DCE5",
                    color: step <= currentStep ? "white" : "#77717A",
                  }}
                  className="w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm"
                >
                  {step}
                </div>
                {step < 3 && (
                  <div
                    style={{
                      backgroundColor: step < currentStep ? "#E88BA8" : "#F2DCE5",
                    }}
                    className="flex-1 h-1 mx-2"
                  />
                )}
              </div>
            ))}
          </div>
          <div style={{ color: "#77717A" }} className="flex justify-between text-xs">
            <span>Data Diri</span>
            <span>Pilih Kamar</span>
            <span>Pembayaran</span>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div style={{ backgroundColor: "#FFEBEE", borderColor: "#FFCDD2", color: "#C62828" }} className="mb-6 p-4 border rounded-lg flex items-start gap-3">
            <AlertCircle className="flex-shrink-0 mt-0.5" size={18} />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* STEP 1: DATA DIRI */}
        {currentStep === 1 && (
          <div style={{ backgroundColor: "rgba(255,255,255,0.55)", borderRadius: "0.5rem" }} className="p-6 md:p-8 space-y-6">
            <h2 style={{ color: "rgba(20,5,30,0.9)" }} className="text-xl font-semibold mb-6">Lengkapi Data Diri</h2>

            {/* Nama */}
            <div>
              <label style={{ color: "rgba(20,5,30,0.9)" }} className="block text-sm font-semibold mb-2">
                Nama <span style={{ color: "#D96B91" }}>*</span>
              </label>
              <input
                type="text"
                value={formDataDiri.nama}
                onChange={(e) => setFormDataDiri({ ...formDataDiri, nama: e.target.value })}
                placeholder="Nama lengkap"
                style={{ borderColor: "#F2DCE5", outlineColor: "#E88BA8" }}
                className="w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2"
                required
              />
            </div>

            {/* Nomor HP */}
            <div>
              <label style={{ color: "rgba(20,5,30,0.9)" }} className="block text-sm font-semibold mb-2">
                Nomor HP <span style={{ color: "#D96B91" }}>*</span>
              </label>
              <input
                type="tel"
                value={formDataDiri.noHp}
                onChange={(e) => setFormDataDiri({ ...formDataDiri, noHp: e.target.value })}
                placeholder="08xx-xxxx-xxxx"
                style={{ borderColor: "#F2DCE5", outlineColor: "#E88BA8" }}
                className="w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2"
                required
              />
            </div>

            {/* Nomor KTP */}
            <div>
              <label style={{ color: "rgba(20,5,30,0.9)" }} className="block text-sm font-semibold mb-2">
                Nomor KTP <span style={{ color: "#D96B91" }}>*</span>
              </label>
              <input
                type="text"
                value={formDataDiri.noKtp}
                onChange={(e) => setFormDataDiri({ ...formDataDiri, noKtp: e.target.value })}
                placeholder="Nomor identitas"
                style={{ borderColor: "#F2DCE5", outlineColor: "#E88BA8" }}
                className="w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2"
                required
              />
            </div>

            {/* Alamat */}
            <div>
              <label style={{ color: "rgba(20,5,30,0.9)" }} className="block text-sm font-semibold mb-2">
                Alamat <span style={{ color: "#D96B91" }}>*</span>
              </label>
              <textarea
                value={formDataDiri.alamat}
                onChange={(e) => setFormDataDiri({ ...formDataDiri, alamat: e.target.value })}
                placeholder="Jalan, nomor, kota, provinsi"
                rows={3}
                style={{ borderColor: "#F2DCE5", outlineColor: "#E88BA8" }}
                className="w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 resize-none"
                required
              />
            </div>

            {/* Buttons */}
            <div style={{ borderColor: "#F2DCE5" }} className="flex gap-3 pt-4 border-t">
              <Link to="/" className="flex-1">
                <Button variant="secondary" className="w-full">
                  Batal
                </Button>
              </Link>
              <Button
                onClick={handleStep1Submit}
                disabled={submitting}
                className="flex-1 flex items-center justify-center gap-2"
                style={{ backgroundColor: "#E88BA8", color: "white" }}
              >
                Lanjut <ChevronRight size={18} />
              </Button>
            </div>
          </div>
        )}

        {/* STEP 2: PILIH KAMAR */}
        {currentStep === 2 && (
          <div style={{ backgroundColor: "rgba(255,255,255,0.55)", borderRadius: "0.5rem" }} className="p-6 md:p-8 space-y-6">
            <h2 style={{ color: "rgba(20,5,30,0.9)" }} className="text-xl font-semibold mb-6">Pilih Kamar & Durasi</h2>

            {/* Pilih Kamar */}
            <div>
              <label style={{ color: "rgba(20,5,30,0.9)" }} className="block text-sm font-semibold mb-3">
                Pilih Kamar <span style={{ color: "#D96B91" }}>*</span>
              </label>
              {kamarList.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {kamarList.map((kamar) => (
                    <button
                      key={kamar.id}
                      type="button"
                      onClick={() => setSelectedRoomId(kamar.id)}
                      style={{
                        borderColor: selectedRoomId === kamar.id ? "#E88BA8" : "#F2DCE5",
                        backgroundColor: selectedRoomId === kamar.id ? "#F8C8D8" : "white",
                      }}
                      className="p-4 border-2 rounded-lg text-left transition"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p style={{ color: "rgba(20,5,30,0.9)" }} className="font-semibold">Kamar {kamar.nomor}</p>
                          <p style={{ color: "#77717A" }} className="text-xs mt-1">{kamar.fasilitas || "Standar"}</p>
                          <p style={{ color: "#E88BA8" }} className="text-sm font-medium mt-2">
                            Rp {kamar.harga.toLocaleString('id-ID')}
                          </p>
                        </div>
                        {selectedRoomId === kamar.id && (
                          <CheckCircle style={{ color: "#E88BA8" }} size={20} />
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div style={{ backgroundColor: "#F8C8D8", borderColor: "#F2DCE5" }} className="text-center py-8 rounded-lg border">
                  <BedDouble style={{ color: "#F2DCE5" }} className="mx-auto mb-2" size={32} />
                  <p style={{ color: "#77717A" }} className="text-sm">Belum ada kamar kosong</p>
                </div>
              )}
            </div>

            {/* Tanggal Masuk */}
            <div>
              <label style={{ color: "rgba(20,5,30,0.9)" }} className="block text-sm font-semibold mb-2">
                Tanggal Masuk <span style={{ color: "#D96B91" }}>*</span>
              </label>
              <input
                type="date"
                value={moveInDate}
                onChange={(e) => setMoveInDate(e.target.value)}
                style={{ borderColor: "#F2DCE5", outlineColor: "#E88BA8" }}
                className="w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2"
                required
              />
            </div>

            {/* Durasi */}
            <div>
              <label style={{ color: "rgba(20,5,30,0.9)" }} className="block text-sm font-semibold mb-2">
                Durasi Sewa <span style={{ color: "#D96B91" }}>*</span>
              </label>
              <select
                value={durasiButlan}
                onChange={(e) => setDurasiButlan(e.target.value)}
                style={{ borderColor: "#F2DCE5", outlineColor: "#E88BA8" }}
                className="w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2"
              >
                <option value="1">1 Bulan</option>
                <option value="3">3 Bulan</option>
              </select>
            </div>

            {/* Buttons */}
            <div style={{ borderColor: "#F2DCE5" }} className="flex gap-3 pt-4 border-t">
              <Button
                type="button"
                onClick={() => setCurrentStep(1)}
                variant="secondary"
                className="flex-1"
              >
                Kembali
              </Button>
              <Button
                onClick={handleStep2Submit}
                className="flex-1 flex items-center justify-center gap-2"
                style={{ backgroundColor: "#E88BA8", color: "white" }}
              >
                Lanjut <ChevronRight size={18} />
              </Button>
            </div>
          </div>
        )}

        {/* STEP 3: PEMBAYARAN */}
        {currentStep === 3 && (
          <div style={{ backgroundColor: "rgba(255,255,255,0.55)", borderRadius: "0.5rem" }} className="p-6 md:p-8 space-y-6">
            <h2 style={{ color: "rgba(20,5,30,0.9)" }} className="text-xl font-semibold mb-6">Konfirmasi Pembayaran</h2>

            {/* Summary */}
            <div style={{ backgroundColor: "#F8C8D8" }} className="rounded-lg p-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span style={{ color: "#77717A" }}>Kamar:</span>
                <span style={{ color: "rgba(20,5,30,0.9)" }} className="font-semibold">
                  Kamar {kamarList.find(k => k.id === selectedRoomId)?.nomor}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span style={{ color: "#77717A" }}>Harga:</span>
                <span style={{ color: "rgba(20,5,30,0.9)" }} className="font-semibold">
                  Rp {(kamarList.find(k => k.id === selectedRoomId)?.harga || 0).toLocaleString('id-ID')} / bulan
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span style={{ color: "#77717A" }}>Durasi:</span>
                <span style={{ color: "rgba(20,5,30,0.9)" }} className="font-semibold">{durasiButlan} Bulan</span>
              </div>
              <div style={{ borderColor: "#F2DCE5" }} className="flex justify-between text-sm border-t pt-3">
                <span style={{ color: "#77717A" }}>Total:</span>
                <span style={{ color: "#E88BA8" }} className="font-semibold text-lg">
                  Rp {((kamarList.find(k => k.id === selectedRoomId)?.harga || 0) * parseInt(durasiButlan)).toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            {/* Metode Pembayaran */}
            <div>
              <label style={{ color: "rgba(20,5,30,0.9)" }} className="block text-sm font-semibold mb-3">
                Metode Pembayaran <span style={{ color: "#D96B91" }}>*</span>
              </label>
              <div className="space-y-2">
                {[
                  { value: 'TRANSFER_BANK', label: '🏦 Transfer Bank' },
                  { value: 'E_WALLET', label: '📱 E-Wallet (OVO, GCash, Dana)' },
                  { value: 'QRIS', label: '📲 QRIS' },
                  { value: 'TUNAI', label: '💵 Tunai' },
                ].map((method) => (
                  <label
                    key={method.value}
                    style={{
                      borderColor: "#F2DCE5",
                      backgroundColor: metodePayment === method.value ? "#F8C8D8" : "white",
                    }}
                    className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition"
                  >
                    <input
                      type="radio"
                      name="metode"
                      value={method.value}
                      checked={metodePayment === method.value}
                      onChange={(e) => setMetodePayment(e.target.value)}
                      style={{ accentColor: "#E88BA8" }}
                      className="w-4 h-4"
                    />
                    <span style={{ color: "rgba(20,5,30,0.9)" }} className="text-sm font-medium">{method.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Buttons */}
            <div style={{ borderColor: "#F2DCE5" }} className="flex gap-3 pt-4 border-t">
              <Button
                type="button"
                onClick={() => setCurrentStep(2)}
                variant="secondary"
                className="flex-1"
              >
                Kembali
              </Button>
              <Button
                onClick={handleStep3Submit}
                disabled={submitting}
                className="flex-1"
                style={{ backgroundColor: "#E88BA8", color: "white" }}
              >
                {submitting ? "Memproses..." : "Konfirmasi Pesanan"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </GlassPage>
  );
}
