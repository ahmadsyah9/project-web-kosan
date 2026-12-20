import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Check,
  UserRound,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import api from "../../lib/api";

const steps = ["Akun & data diri", "Kamar & tanggal"];

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: string;
}

function Field({ label, value, onChange, placeholder, type = "text" }: FieldProps) {
  return (
    <label className="wizard-field">
      <span>{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
    </label>
  );
}

interface BookingWizardProps {
  onAccountCreated?: (account: any) => void;
}

interface KamarData {
  id: number;
  nomor: string;
  harga: number;
  fasilitas?: string | null;
  status: string;
}

export default function BookingWizard({ onAccountCreated }: BookingWizardProps) {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  // Form data
  const [accountForm, setAccountForm] = useState({
    nama: "",
    email: "",
    password: "",
  });

  const [profileForm, setProfileForm] = useState({
    noHp: "",
    noKtp: "",
  });

  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [moveInDate, setMoveInDate] = useState("");

  // State
  const [kamarList, setKamarList] = useState<KamarData[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Fetch kamar list
  useEffect(() => {
    const fetchKamar = async () => {
      try {
        setLoading(true);
        const response = await api.get("/kamar");
        const kamarData = response.data.data || [];
        setKamarList(kamarData.filter((kamar: KamarData) => kamar.status === "KOSONG"));
        if (kamarData.length > 0 && kamarData[0].status === "KOSONG") {
          setSelectedRoomId(kamarData[0].id);
        }
      } catch (err) {
        console.error("Error fetching kamar:", err);
        setError("Gagal memuat daftar kamar");
      } finally {
        setLoading(false);
      }
    };

    fetchKamar();
  }, []);

  function validateStep1(): boolean {
    if (!accountForm.nama.trim()) {
      setError("Nama harus diisi");
      return false;
    }
    if (!accountForm.email.includes("@")) {
      setError("Email tidak valid");
      return false;
    }
    if (accountForm.password.length < 6) {
      setError("Password minimal 6 karakter");
      return false;
    }
    if (profileForm.noHp.length < 10) {
      setError("Nomor HP minimal 10 digit");
      return false;
    }
    return true;
  }

  function validateStep2(): boolean {
    if (!selectedRoomId) {
      setError("Pilih kamar terlebih dahulu");
      return false;
    }
    return true;
  }

  function handleStep1Next(e: React.FormEvent) {
    e.preventDefault();
    if (validateStep1()) {
      setError("");
      setStep(2);
    }
  }

  function handleStep2Next(e: React.FormEvent) {
    e.preventDefault();
    if (validateStep2()) {
      setError("");
      handleOrder();
    }
  }

  async function handleOrder() {
    if (submitting) return;

    if (!selectedRoomId) {
      setError("Kamar belum dipilih");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      // Prepare tanggal
      const today = new Date();
      const tanggalMulai = moveInDate ? new Date(moveInDate) : today;
      const tanggalSelesai = new Date(tanggalMulai);
      tanggalSelesai.setMonth(tanggalSelesai.getMonth() + 1); // Default 1 bulan

      const bookingData = {
        nama: accountForm.nama,
        email: accountForm.email,
        password: accountForm.password,
        noHp: profileForm.noHp,
        noKtp: profileForm.noKtp || null,
        kamarId: selectedRoomId,
        tanggalMulai: tanggalMulai.toISOString(),
        tanggalSelesai: tanggalSelesai.toISOString(),
      };

      // Call backend booking endpoint
      const response = await api.post("/sewa/bookings", bookingData);

      const { user, token } = response.data.data;

      // Save token & user to localStorage
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      // Call callback to trigger login in App.tsx
      if (onAccountCreated) {
        onAccountCreated(user);
      }

      setSuccess(true);

      // Redirect after 2 seconds
      setTimeout(() => {
        navigate("/", { replace: true });
      }, 2000);
    } catch (err: any) {
      setSubmitting(false);
      const errorMsg = err.response?.data?.message || err.message || "Gagal membuat booking";
      setError(errorMsg);
    }
  }

  if (success) {
    return (
      <main className="page-wrap tenant-section booking-page">
        <section className="booking-success">
          <span className="success-icon">
            <Check size={28} />
          </span>
          <p className="eyebrow">Pesanan berhasil</p>
          <h1>Selamat datang di kamar barumu.</h1>
          <p>
            Akun kamu telah dibuat dan kamar sudah terdaftar. Silakan menuju dashboard untuk melihat detail sewa dan tagihan.
          </p>
          <div className="success-actions">
            <Link className="primary-button" to="/">
              Buka dashboard penyewa
            </Link>
            <Link className="secondary-button" to="/kamar-saya">
              Lihat kamar
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="page-wrap tenant-section booking-page">
      <header className="section-header">
        <div>
          <p className="eyebrow">Langkah menuju kamar baru</p>
          <h1>Pesan kamar sekarang</h1>
        </div>
        <Link className="text-link" to="/">
          Kembali ke beranda
        </Link>
      </header>

      <div className="wizard-steps">
        {steps.map((label, index) => (
          <div
            className={`wizard-step ${step >= index + 1 ? "current" : ""}`}
            key={label}
          >
            <span>{index + 1}</span>
            {label}
          </div>
        ))}
      </div>

      {step === 1 && (
        <form className="wizard-card" onSubmit={handleStep1Next}>
          <div className="wizard-card-heading">
            <span className="wizard-icon">
              <UserRound size={18} />
            </span>
            <div>
              <h2>Buat akun dan isi data diri</h2>
            </div>
          </div>

          <div className="wizard-fields">
            <Field
              label="Nama lengkap"
              value={accountForm.nama}
              onChange={(value) => {
                setAccountForm({ ...accountForm, nama: value });
                setError("");
              }}
              placeholder="Nama sesuai identitas"
            />
            <Field
              label="Email"
              value={accountForm.email}
              onChange={(value) => {
                setAccountForm({ ...accountForm, email: value });
                setError("");
              }}
              placeholder="contoh@email.com"
              type="email"
            />
            <Field
              label="Password"
              value={accountForm.password}
              onChange={(value) => {
                setAccountForm({ ...accountForm, password: value });
                setError("");
              }}
              placeholder="Minimal 6 karakter"
              type="password"
            />
          </div>

          <div className="wizard-fields">
            <Field
              label="Nomor HP"
              value={profileForm.noHp}
              onChange={(value) => {
                setProfileForm({ ...profileForm, noHp: value });
                setError("");
              }}
              placeholder="08xxxxxxxxxx"
            />
            <Field
              label="Nomor KTP (opsional)"
              value={profileForm.noKtp}
              onChange={(value) => {
                setProfileForm({ ...profileForm, noKtp: value });
                setError("");
              }}
              placeholder="Nomor identitas"
            />
          </div>

          {error && <p className="form-error">{error}</p>}

          <button className="primary-button wizard-next" type="submit">
            Lanjut pilih kamar <ArrowRight size={16} />
          </button>
        </form>
      )}

      {step === 2 && (
        <form className="wizard-card wizard-room-step" onSubmit={handleStep2Next}>
          <div className="wizard-card-heading">
            <span className="wizard-icon">
              <BedDouble size={18} />
            </span>
            <div>
              <h2>Pilih kamar dan tanggal masuk</h2>
              <p>Semua kamar memiliki harga sewa Rp {kamarList[0]?.harga?.toLocaleString('id-ID')} per bulan.</p>
            </div>
          </div>

          {loading ? (
            <div className="empty-state-box">
              <p>Memuat kamar...</p>
            </div>
          ) : kamarList.length > 0 ? (
            <div className="booking-room-grid">
              {kamarList.map((kamar) => (
                <button
                  type="button"
                  key={kamar.id}
                  className={`booking-room-card ${
                    selectedRoomId === kamar.id ? "selected" : ""
                  }`}
                  onClick={() => {
                    setSelectedRoomId(kamar.id);
                    setError("");
                  }}
                >
                  <span className="booking-room-number">{kamar.nomor}</span>
                  <strong>Kamar {kamar.nomor}</strong>
                  <small>{kamar.fasilitas || "Fasilitas standar"}</small>
                  {selectedRoomId === kamar.id && (
                    <span className="selected-mark">
                      <Check size={13} />
                    </span>
                  )}
                </button>
              ))}
            </div>
          ) : (
            <div className="empty-state-box">
              <BedDouble size={24} />
              <strong>Belum ada kamar kosong</strong>
              <span>Silakan kembali lagi setelah pemilik membuka kamar.</span>
            </div>
          )}

          <label className="wizard-field move-in-field">
            <span>Tanggal masuk (opsional)</span>
            <input
              type="date"
              value={moveInDate}
              onChange={(event) => setMoveInDate(event.target.value)}
            />
          </label>

          {error && <p className="form-error">{error}</p>}

          <div className="wizard-actions">
            <button
              className="secondary-button"
              type="button"
              onClick={() => setStep(1)}
              disabled={submitting}
            >
              <ArrowLeft size={15} /> Kembali
            </button>
            <button
              className="primary-button"
              type="submit"
              disabled={submitting}
            >
             {submitting ? "Memproses..." : "Pesan Kamar"}
              {!submitting && <ArrowRight size={16} />}
            </button>
          </div>
        </form>
      )}
    </main>
  );
}