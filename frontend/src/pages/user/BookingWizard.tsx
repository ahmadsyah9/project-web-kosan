import { GlassPage } from "../../components/GlassPage";
import {
  ArrowLeft,
  CheckCircle,
  BedDouble,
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
  onAccountCreated?: (user: User) => void;
}

const ink    = "rgba(20,5,30,0.9)";
const inkSub = "#77717A";
const pink   = "#E88BA8";

export default function BookingWizard({ user }: BookingWizardProps) {
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(1);
  const [profile, setProfile]         = useState<User | null>(user || null);
  const [kamarList, setKamarList]     = useState<KamarData[]>([]);
  const [loading, setLoading]         = useState(true);
  const [submitting, setSubmitting]   = useState(false);
  const [error, setError]             = useState("");
  const [success, setSuccess]         = useState(false);

  // Step 1: Data Diri
  const [formDataDiri, setFormDataDiri] = useState({
    nama: "", noHp: "", noKtp: "", alamat: "",
  });

  // Step 2: Pilih Kamar
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [moveInDate, setMoveInDate]         = useState("");
  const [durasiButlan, setDurasiButlan]     = useState("1");

  const selectedRoom = kamarList.find((kamar) => kamar.id === selectedRoomId);
  const totalHargaSewa = selectedRoom
    ? selectedRoom.harga * parseInt(durasiButlan)
    : 0;

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const profileData = await userService.getProfile();
        setProfile(profileData);
        setFormDataDiri({
          nama: profileData.nama || "", noHp: profileData.noHp || "",
          noKtp: profileData.noKtp || "", alamat: profileData.alamat || "",
        });
        const response = await api.get("/kamar");
        const kamarData = response.data.data || [];
        const availableKamar = kamarData.filter((k: KamarData) => k.status === "KOSONG");
        setKamarList(availableKamar);
        if (availableKamar.length > 0) setSelectedRoomId(availableKamar[0].id);
      } catch (err: any) {
        setError(err.response?.data?.message || "Gagal memuat data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Step 1 — simpan data diri lalu lanjut
  const handleStep1Submit = async () => {
    if (!formDataDiri.nama || !formDataDiri.noHp || !formDataDiri.noKtp || !formDataDiri.alamat) {
      setError("Semua field harus diisi"); return;
    }
    setSubmitting(true); setError("");
    try {
      await api.put("/user/profile", formDataDiri);
      setProfile({ ...profile!, ...formDataDiri });
      setCurrentStep(2);
    } catch (err: any) {
      setError(err.response?.data?.message || "Gagal menyimpan data diri");
    } finally { setSubmitting(false); }
  };

  // Step 2 — langsung submit booking
  const handleStep2Submit = async () => {
    if (!selectedRoomId || !moveInDate) {
      setError("Pilih kamar dan tanggal masuk"); return;
    }
    setSubmitting(true); setError("");
    try {
      await bookingService.createBooking({
        kamarId: selectedRoomId,
        tanggalMasuk: moveInDate,
        durasiButlan: parseInt(durasiButlan),
      });
      setSuccess(true);
      setTimeout(() => navigate("/notifikasi", { replace: true }), 2500);
    } catch (err: any) {
      setSubmitting(false);
      setError(err.response?.data?.message || "Gagal membuat pesanan");
    }
  };

  if (loading) {
    return (
      <GlassPage className="p-4 flex items-center justify-center">
        <p style={{ color: inkSub }}>Memuat data...</p>
      </GlassPage>
    );
  }

  if (success) {
    return (
      <GlassPage className="p-4 flex items-center justify-center">
        <div style={{ maxWidth: 420, width: "100%", textAlign: "center" }}>
          <div style={{ width: 72, height: 72, borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.55)", border: "1.5px solid rgba(255,255,255,0.6)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
            <CheckCircle size={36} color={pink} />
          </div>
          <h2 style={{ color: ink, fontWeight: 700, fontSize: "1.4rem", marginBottom: 10 }}>Pesanan Terkirim!</h2>
          <p style={{ color: inkSub, fontSize: ".9rem", marginBottom: 24, lineHeight: 1.6 }}>
            Pesanan kamu sudah dikirim ke admin untuk disetujui.<br />
            Tagihan akan muncul di menu <strong>Pembayaran</strong> setelah disetujui.
          </p>
          <Link to="/notifikasi">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, marginBottom: 16 }}>
            <Button style={{ backgroundColor: pink, color: "white", textAlign: "center" }}>
              Lihat Notifikasi
            </Button>
          </div>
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
          <Link to="/" style={{ color: pink }} className="inline-flex items-center gap-2 hover:opacity-80 mb-4 font-medium text-sm transition">
            <ArrowLeft size={16} /> Kembali
          </Link>
          <h1 style={{ color: ink }} className="text-2xl md:text-3xl font-bold">Pesan Kamar</h1>
          <p style={{ color: inkSub }} className="mt-2">Langkah {currentStep} dari 2</p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8" aria-label={`Langkah ${currentStep} dari 2`}>
          <div className="relative h-11 mb-3">
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                left: 22,
                right: 22,
                top: 21,
                height: 4,
                borderRadius: 99,
                backgroundColor: "#F2DCE5",
              }}
            />
            {currentStep > 1 && (
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  left: 22,
                  top: 21,
                  width: "calc(100% - 44px)",
                  height: 4,
                  borderRadius: 99,
                  backgroundColor: pink,
                }}
              />
            )}
            <div className="relative z-10 flex justify-between">
              {[1, 2].map((step) => (
                <div
                  key={step}
                  aria-current={step === currentStep ? "step" : undefined}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: "50%",
                    backgroundColor: step <= currentStep ? pink : "#F2DCE5",
                    color: step <= currentStep ? "white" : inkSub,
                    border: `3px solid ${step <= currentStep ? pink : "#F8EDF2"}`,
                    boxShadow: step === currentStep ? "0 4px 12px rgba(232,139,168,0.28)" : "none",
                  }}
                  className="flex items-center justify-center font-bold text-sm flex-shrink-0"
                >
                  {step}
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 text-xs font-medium">
            <span style={{ color: currentStep >= 1 ? ink : inkSub }}>Data Diri</span>
            <span style={{ color: currentStep >= 2 ? ink : inkSub, textAlign: "right" }}>Pilih Kamar</span>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div style={{ backgroundColor: "#FFEBEE", borderColor: "#FFCDD2", color: "#C62828" }} className="mb-6 p-4 border rounded-lg flex items-start gap-3">
            <AlertCircle className="flex-shrink-0 mt-0.5" size={18} />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* STEP 1: DATA DIRI */}
        {currentStep === 1 && (
          <div style={{ backgroundColor: "rgba(255,255,255,0.55)", borderRadius: "0.75rem", padding: "28px 24px" }}>
            <h2 style={{ color: ink }} className="text-xl font-semibold mb-6">Lengkapi Data Diri</h2>

            {[
              { label: "Nama Lengkap", key: "nama", type: "text", placeholder: "Nama lengkap" },
              { label: "Nomor HP", key: "noHp", type: "tel", placeholder: "08xx-xxxx-xxxx" },
              { label: "Nomor KTP", key: "noKtp", type: "text", placeholder: "Nomor identitas (16 digit)" },
            ].map(({ label, key, type, placeholder }) => (
              <div key={key} className="mb-5">
                <label style={{ color: ink }} className="block text-sm font-semibold mb-2">
                  {label} <span style={{ color: "#D96B91" }}>*</span>
                </label>
                <input
                  type={type}
                  value={formDataDiri[key as keyof typeof formDataDiri]}
                  onChange={(e) => setFormDataDiri({ ...formDataDiri, [key]: e.target.value })}
                  placeholder={placeholder}
                  style={{ borderColor: "#F2DCE5", outlineColor: pink, borderRadius: 10, border: "1.5px solid #F2DCE5", padding: "10px 14px", width: "100%", fontFamily: "inherit", fontSize: ".9rem", color: ink }}
                />
              </div>
            ))}

            <div className="mb-6">
              <label style={{ color: ink }} className="block text-sm font-semibold mb-2">
                Alamat <span style={{ color: "#D96B91" }}>*</span>
              </label>
              <textarea
                value={formDataDiri.alamat}
                onChange={(e) => setFormDataDiri({ ...formDataDiri, alamat: e.target.value })}
                placeholder="Alamat asal lengkap"
                rows={3}
                style={{ borderColor: "#F2DCE5", outlineColor: pink, borderRadius: 10, border: "1.5px solid #F2DCE5", padding: "10px 14px", width: "100%", fontFamily: "inherit", fontSize: ".9rem", color: ink, resize: "none" }}
              />
            </div>

            <div style={{ borderColor: "#F2DCE5" }} className="flex gap-3 pt-4 border-t">
              <Link to="/" className="flex-1">
                <Button variant="secondary" className="w-full">Batal</Button>
              </Link>
              <Button
                onClick={handleStep1Submit}
                disabled={submitting}
                className="flex-1 flex items-center justify-center gap-2"
                style={{ backgroundColor: pink, color: "white" }}
              >
                {submitting ? "Menyimpan..." : <><span>Lanjut</span><ChevronRight size={18} /></>}
              </Button>
            </div>
          </div>
        )}

        {/* STEP 2: PILIH KAMAR */}
        {currentStep === 2 && (
          <div style={{ backgroundColor: "rgba(255,255,255,0.55)", borderRadius: "0.75rem", padding: "28px 24px" }}>
            <h2 style={{ color: ink }} className="text-xl font-semibold mb-6">Pilih Kamar & Durasi</h2>

            {/* Pilih Kamar */}
            <div className="mb-5">
              <label style={{ color: ink }} className="block text-sm font-semibold mb-3">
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
                        borderColor: selectedRoomId === kamar.id ? pink : "#F2DCE5",
                        backgroundColor: selectedRoomId === kamar.id ? "#F8C8D8" : "rgba(255,255,255,0.7)",
                        borderRadius: 12, border: "2px solid", padding: 16, textAlign: "left", cursor: "pointer", transition: "all 150ms",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                        <div>
                          <p style={{ color: ink, fontWeight: 700, marginBottom: 4 }}>Kamar {kamar.nomor}</p>
                          <p style={{ color: inkSub, fontSize: ".78rem", marginBottom: 6 }}>{kamar.fasilitas || "Kosong"}</p>
                          <p style={{ color: pink, fontWeight: 600, fontSize: ".9rem" }}>Rp {kamar.harga.toLocaleString("id-ID")}<span style={{ color: inkSub, fontWeight: 400 }}>/bulan</span></p>
                        </div>
                        {selectedRoomId === kamar.id && <CheckCircle style={{ color: pink, flexShrink: 0 }} size={20} />}
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div style={{ backgroundColor: "#F8C8D8", borderRadius: 12, padding: "32px 24px", textAlign: "center" }}>
                  <BedDouble style={{ color: "#F2DCE5", margin: "0 auto 8px" }} size={32} />
                  <p style={{ color: inkSub, fontSize: ".9rem" }}>Belum ada kamar kosong saat ini</p>
                </div>
              )}
            </div>

            {/* Tanggal Masuk */}
            <div className="mb-5">
              <label style={{ color: ink }} className="block text-sm font-semibold mb-2">
                Tanggal Masuk <span style={{ color: "#D96B91" }}>*</span>
              </label>
              <input
                type="date"
                value={moveInDate}
                onChange={(e) => setMoveInDate(e.target.value)}
                style={{ borderColor: "#F2DCE5", outlineColor: pink, borderRadius: 10, border: "1.5px solid #F2DCE5", padding: "10px 14px", width: "100%", fontFamily: "inherit", fontSize: ".9rem", color: ink }}
              />
            </div>

            {/* Durasi */}
            <div className="mb-6">
              <label style={{ color: ink }} className="block text-sm font-semibold mb-2">
                Durasi Sewa <span style={{ color: "#D96B91" }}>*</span>
              </label>
              <select
                value={durasiButlan}
                onChange={(e) => setDurasiButlan(e.target.value)}
                style={{ borderColor: "#F2DCE5", outlineColor: pink, borderRadius: 10, border: "1.5px solid #F2DCE5", padding: "10px 14px", width: "100%", fontFamily: "inherit", fontSize: ".9rem", color: ink }}
              >
                <option value="1">1 Bulan</option>
                <option value="2">2 Bulan</option>
                <option value="3">3 Bulan</option>
                <option value="6">6 Bulan</option>
                <option value="12">12 Bulan</option>
              </select>
            </div>

            {selectedRoom && (
              <div style={{ marginBottom:24, padding:"16px", borderRadius:12, backgroundColor:"#F8C8D8", border:"1px solid #F2DCE5" }}>
                <p style={{ color: inkSub, fontSize:"0.78rem", marginBottom:4 }}>
                  Total Pembayaran — {durasiButlan} Bulan
                </p>
                <p style={{ color: ink, fontSize:"1.25rem", fontWeight:800 }}>
                  Rp {totalHargaSewa.toLocaleString("id-ID")}
                </p>
                <p style={{ color: inkSub, fontSize:"0.75rem", marginTop:4 }}>
                  Rp {selectedRoom.harga.toLocaleString("id-ID")} × {durasiButlan} bulan
                </p>
              </div>
            )}

            {/* Tombol */}
            <div style={{ borderColor: "#F2DCE5" }} className="flex gap-3 pt-4 border-t">
              <Button type="button" onClick={() => { setCurrentStep(1); setError(""); }} variant="secondary" className="flex-1">
                Kembali
              </Button>
              <Button
                onClick={handleStep2Submit}
                disabled={submitting || kamarList.length === 0}
                className="flex-1"
                style={{ backgroundColor: pink, color: "white" }}
              >
                {submitting ? "Mengirim..." : "Kirim Pesanan"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </GlassPage>
  );
}
