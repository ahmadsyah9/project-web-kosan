import { ArrowUpRight, Pencil, UserRound } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import {
  selectAccount,
  selectCurrentLease,
  selectCurrentRoom,
  selectDisplayName,
  selectProfile,
  useKosanStore,
} from "../lib/kosanStore";

export default function Profile({ accountId }) {
  const store = useKosanStore();
  const location = useLocation();
  const profile = selectProfile(store, accountId);
  const account = selectAccount(store, accountId);
  const lease = selectCurrentLease(store, accountId);
  const room = selectCurrentRoom(store, accountId);
  const displayName = selectDisplayName(store, accountId);
  return (
    <main className="page-wrap tenant-section profile-page">
      <header className="section-header">
        <div>
          <p className="eyebrow">Akun penyewa</p>
          <h1>Profil saya</h1>
          <p className="page-subtitle">Informasi identitas dan kontak Anda.</p>
        </div>
      </header>
      {location.state?.saved && (
        <div className="success-notice">
          <span>✓</span> Profil berhasil diperbarui.
        </div>
      )}
      {profile ? (
        <section className="profile-card">
          <div className="profile-card-heading">
            <h2>Data diri</h2>
            <Link className="secondary-button" to="/profile/edit">
              <Pencil size={14} /> Edit profil
            </Link>
          </div>
          <div className="profile-person">
            <div className="avatar">
              <UserRound size={25} />
            </div>
            <div>
              <h3>{displayName}</h3>
              <span className={`status-pill ${lease ? "aktif" : "kosong"}`}>
                {lease ? "Penyewa aktif" : "Belum menyewa"}
              </span>
            </div>
          </div>
          <dl className="profile-details">
            <div>
              <dt>Nomor HP</dt>
              <dd>{profile.phone}</dd>
            </div>
            <div>
              <dt>Nomor KTP</dt>
              <dd>{profile.ktp}</dd>
            </div>
            <div>
              <dt>Nomor kamar</dt>
              <dd>
                {room ? `Kamar No. ${room.number}` : "Belum memilih kamar"}
              </dd>
            </div>
            <div>
              <dt>Status sewa</dt>
              <dd className={lease ? "green-text" : ""}>
                {lease ? "Aktif" : "Belum aktif"}
              </dd>
            </div>
          </dl>
        </section>
      ) : (
        <section className="empty-state-box profile-empty">
          <span className="empty-state-icon">
            <UserRound size={23} />
          </span>
          <h2>Profil belum diisi</h2>
          <p>Isi data diri untuk melanjutkan pemesanan kamar.</p>
          <Link className="primary-button" to="/pesan-kamar">
            Isi data diri <ArrowUpRight size={15} />
          </Link>
        </section>
      )}
      <aside className="profile-callout">
        {/* <span>
          {account?.role === "tenant"
            ? "Data Anda tersimpan lokal di browser demo."
            : ""}
        </span> */}
        <a className="text-link" href="tel:085123456789">
          Hubungi pemilik <ArrowUpRight size={14} />
        </a>
      </aside>
      <footer className="page-foot">
        <span>Profil penyewa</span>
        <span>
          {account?.username} <i>•</i> Data Anda
        </span>
      </footer>
    </main>
  );
}
