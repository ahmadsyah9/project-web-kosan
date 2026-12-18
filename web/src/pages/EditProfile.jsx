import { ArrowLeft, Save, UserRound } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  selectProfile,
  updateTenantProfile,
  useKosanStore,
} from "../lib/kosanStore";

export default function EditProfile({ accountId }) {
  const store = useKosanStore();
  const navigate = useNavigate();
  const profile = selectProfile(store, accountId) || {
    fullName: "",
    phone: "",
    ktp: "",
  };
  const [form, setForm] = useState(profile);
  const [error, setError] = useState("");
  function submit(event) {
    event.preventDefault();
    if (!form.fullName.trim() || !form.phone.trim() || !form.ktp.trim())
      return setError("Semua data harus diisi.");
    updateTenantProfile(accountId, form);
    navigate("/profile", { state: { saved: true } });
  }
  return (
    <main className="page-wrap tenant-section edit-profile-page">
      <header className="section-header">
        <div>
          <p className="eyebrow">Akun penyewa</p>
          <h1>Edit profil</h1>
          <p className="page-subtitle">
            Perbarui data diri yang tersimpan di browser demo.
          </p>
        </div>
        <Link className="text-link" to="/profile">
          <ArrowLeft size={14} /> Kembali ke profil
        </Link>
      </header>
      <form className="profile-edit-card" onSubmit={submit}>
        <div className="wizard-card-heading">
          <span className="wizard-icon">
            <UserRound size={18} />
          </span>
          <div>
            <h2>Data diri</h2>
            <p>Username dan password tidak diubah dari halaman ini.</p>
          </div>
        </div>
        <label className="wizard-field">
          <span>Nama lengkap</span>
          <input
            value={form.fullName}
            onChange={(event) =>
              setForm({ ...form, fullName: event.target.value })
            }
          />
        </label>
        <label className="wizard-field">
          <span>Nomor HP</span>
          <input
            value={form.phone}
            onChange={(event) =>
              setForm({ ...form, phone: event.target.value })
            }
          />
        </label>
        <label className="wizard-field">
          <span>Nomor KTP</span>
          <input
            value={form.ktp}
            onChange={(event) => setForm({ ...form, ktp: event.target.value })}
          />
        </label>
        {error && <p className="form-error">{error}</p>}
        <button className="primary-button" type="submit">
          <Save size={15} /> Simpan perubahan
        </button>
      </form>
    </main>
  );
}
