import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Check,
  CreditCard,
  FileText,
  UserRound,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  commitBooking,
  createDemoTenantAccount,
  formatCurrency,
  saveDraft,
  selectAccount,
  selectAvailableRooms,
  selectDraft,
  selectProfile,
  readStore,
  useKosanStore,
} from "../lib/kosanStore";

const steps = ["Akun & data diri", "Kamar & tanggal", "Pembayaran"];
function Field({ label, value, onChange, placeholder, type = "text" }) {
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
export default function BookingWizard({ accountId, onAccountCreated }) {
  const navigate = useNavigate();
  const store = useKosanStore();
  const [guestAccount, setGuestAccount] = useState(null);
  const activeAccountId = accountId || guestAccount?.id || "";
  const account = selectAccount(store, activeAccountId);
  const savedProfile = selectProfile(store, activeAccountId);
  const savedDraft = selectDraft(store, activeAccountId);
  const availableRooms = selectAvailableRooms(store);
  const draftRoomIsAvailable = availableRooms.some(
    (room) => room.id === savedDraft?.roomId,
  );
  const [step, setStep] = useState(
    savedDraft?.step === 3 && !draftRoomIsAvailable
      ? 2
      : savedDraft?.step || (savedProfile ? 2 : 1),
  );
  const [profile, setProfile] = useState(
    savedDraft?.profile ||
      savedProfile || { fullName: account?.name || "", phone: "", ktp: "" },
  );
  const [accountForm, setAccountForm] = useState({
    username: "",
    password: "",
  });
  const [selectedRoomId, setSelectedRoomId] = useState(
    draftRoomIsAvailable ? savedDraft.roomId : availableRooms[0]?.id || "",
  );
  const [moveInDate, setMoveInDate] = useState(savedDraft?.moveInDate || "");
  const [termMonths, setTermMonths] = useState(savedDraft?.termMonths || 1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const selectedRoom = store.rooms.find((room) => room.id === selectedRoomId);
  function saveProfileAndNext(event) {
    event.preventDefault();
    let nextAccountId = activeAccountId;
    if (!nextAccountId) {
      const created = createDemoTenantAccount({
        username: accountForm.username,
        name: profile.fullName,
        password: accountForm.password,
      });
      setGuestAccount(created);
      nextAccountId = created.id;
    }
    saveDraft(nextAccountId, { step: 2, profile });
    setError("");
    setStep(2);
  }
  function chooseRoomAndNext(event) {
    event?.preventDefault();
    const latestAvailableRooms = selectAvailableRooms(readStore());
    const selectedRoomIsAvailable = latestAvailableRooms.some(
      (room) => room.id === selectedRoomId,
    );
    const roomId = selectedRoomIsAvailable
      ? selectedRoomId
      : latestAvailableRooms[0]?.id;

    if (!roomId) return setError("Belum ada kamar kosong untuk dipilih.");
    if (!activeAccountId)
      return setError("Akun belum siap. Kembali ke langkah data diri lalu coba lagi.");

    setSelectedRoomId(roomId);
    saveDraft(activeAccountId, { step: 3, profile, roomId, moveInDate });
    setError("");
    setStep(3);
  }
  function pay() {
    if (submitting) return;
    setSubmitting(true);
    try {
      const relaxedProfile = {
        fullName: profile.fullName || account?.name || "Penyewa Demo",
        phone: profile.phone || "Belum diisi",
        ktp: profile.ktp || "Belum diisi",
      };
      commitBooking({
        accountId: activeAccountId,
        profile: relaxedProfile,
        roomId: selectedRoomId,
        termMonths,
        moveInDate,
      });
      const completedAccount = selectAccount(readStore(), activeAccountId);
      if (completedAccount) onAccountCreated?.(completedAccount);
      setError("");
      navigate("/", { replace: true });
    } catch (bookingError) {
      setSubmitting(false);
      setError(bookingError.message);
    }
  }
  if (success)
    return (
      <main className="page-wrap tenant-section booking-page">
        <section className="booking-success">
          <span className="success-icon">
            <Check size={28} />
          </span>
          <p className="eyebrow">Pesanan berhasil</p>
          <h1>Selamat datang di kamar barumu.</h1>
          <p>
            Pembayaran simulasi berhasil dicatat. Profil, kamar, tagihan
            berikutnya, dan riwayat pembayaran sudah diperbarui.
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
  return (
    <main className="page-wrap tenant-section booking-page">
      <header className="section-header">
        <div>
          <p className="eyebrow">Langkah menuju kamar baru</p>
          <h1>Pesan kamar sekarang</h1>
          {/* <p className="page-subtitle">
            Isi seperlunya. Semua kolom boleh dilewati untuk kebutuhan demo.
          </p> */}
        </div>
        <Link className="text-link" to="/">
          Kembali ke profil kos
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
        <form className="wizard-card" onSubmit={saveProfileAndNext}>
          <div className="wizard-card-heading">
            <span className="wizard-icon">
              <UserRound size={18} />
            </span>
            <div>
              <h2>Buat akun dan isi data diri</h2>
              {/* <p>
                Kolom boleh dikosongkan. Sistem demo akan menyiapkan akun
                sementara.
              </p> */}
            </div>
          </div>
          {!activeAccountId && (
            <div className="wizard-fields">
              <Field
                label="Username "
                value={accountForm.username}
                onChange={(value) => {
                  setAccountForm({ ...accountForm, username: value });
                  setError("");
                }}
                placeholder="Contoh: siti"
              />
              <Field
                label="Password "
                value={accountForm.password}
                onChange={(value) => {
                  setAccountForm({ ...accountForm, password: value });
                  setError("");
                }}
                placeholder="Otomatis jika dikosongkan"
                type="password"
              />
            </div>
          )}
          <div className="wizard-fields">
            <Field
              label="Nama lengkap "
              value={profile.fullName}
              onChange={(value) => {
                setProfile({ ...profile, fullName: value });
                setError("");
              }}
              placeholder="Nama sesuai identitas"
            />
            <Field
              label="Nomor HP "
              value={profile.phone}
              onChange={(value) => {
                setProfile({ ...profile, phone: value });
                setError("");
              }}
              placeholder="08xxxxxxxxxx"
            />
            <Field
              label="Nomor KTP "
              value={profile.ktp}
              onChange={(value) => {
                setProfile({ ...profile, ktp: value });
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
        <form
          className="wizard-card wizard-room-step"
          onSubmit={chooseRoomAndNext}
        >
          <div className="wizard-card-heading">
            <span className="wizard-icon">
              <BedDouble size={18} />
            </span>
            <div>
              <h2>Pilih kamar dan tanggal masuk</h2>
              <p>Semua kamar memiliki harga sewa Rp 500.000 per bulan.</p>
            </div>
          </div>
          {availableRooms.length ? (
            <div className="booking-room-grid">
              {availableRooms.map((room) => (
                <button
                  type="button"
                  key={room.id}
                  className={`booking-room-card ${selectedRoomId === room.id ? "selected" : ""}`}
                  onClick={() => {
                    setSelectedRoomId(room.id);
                    setError("");
                  }}
                >
                  <span className="booking-room-number">{room.number}</span>
                  <strong>Kamar {room.number}</strong>
                  <small>
                    Lantai {room.floor} <i>•</i> Kosong
                  </small>
                  <small>{room.facilities.join(" · ")}</small>
                  {selectedRoomId === room.id && (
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
            >
              <ArrowLeft size={15} /> Kembali
            </button>
            <button
              className="primary-button"
              type="button"
              onClick={() => chooseRoomAndNext()}
            >
              Lanjut pembayaran <ArrowRight size={16} />
            </button>
          </div>
        </form>
      )}
      {step === 3 && (
        <section className="wizard-card">
          <div className="wizard-card-heading">
            <span className="wizard-icon">
              <CreditCard size={18} />
            </span>
            <div>
              <h2>Pilih durasi dan bayar</h2>
              {/* <p>
                Pembayaran ini adalah simulasi frontend, tanpa payment gateway.
              </p> */}
            </div>
          </div>
          <div className="selected-room-summary">
            <span>
              Kamar pilihan{moveInDate ? ` · masuk ${moveInDate}` : ""}
            </span>
            <strong>Kamar {selectedRoom?.number}</strong>
            <small>
              Rp {selectedRoom?.priceMonthly.toLocaleString("id-ID")} / bulan
            </small>
          </div>
          <div className="term-options">
            <button
              type="button"
              className={termMonths === 1 ? "selected" : ""}
              onClick={() => {
                setTermMonths(1);
                saveDraft(activeAccountId, {
                  step: 3,
                  profile,
                  roomId: selectedRoomId,
                  moveInDate,
                  termMonths: 1,
                });
              }}
            >
              <strong>1 bulan</strong>
              <span>
                {formatCurrency((selectedRoom?.priceMonthly || 0) * 1)}
              </span>
              <small>Tagihan berikutnya bulan depan</small>
            </button>
            <button
              type="button"
              className={termMonths === 3 ? "selected" : ""}
              onClick={() => {
                setTermMonths(3);
                saveDraft(activeAccountId, {
                  step: 3,
                  profile,
                  roomId: selectedRoomId,
                  moveInDate,
                  termMonths: 3,
                });
              }}
            >
              <strong>3 bulan</strong>
              <span>
                {formatCurrency((selectedRoom?.priceMonthly || 0) * 3)}
              </span>
              <small>Lebih praktis untuk tiga bulan</small>
            </button>
          </div>
          <div className="payment-total">
            <span>Total pembayaran</span>
            <strong>
              {formatCurrency((selectedRoom?.priceMonthly || 0) * termMonths)}
            </strong>
          </div>
          {error && <p className="form-error">{error}</p>}
          <div className="wizard-actions">
            <button
              className="secondary-button"
              type="button"
              onClick={() => setStep(2)}
            >
              <ArrowLeft size={15} /> Pilih ulang
            </button>
            <button className="primary-button" type="button" onClick={pay}>
              <FileText size={15} /> Bayar dan pesan
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
