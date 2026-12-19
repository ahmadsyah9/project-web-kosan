import {
  ArrowUpRight,
  BedDouble,
  CalendarDays,
  CircleCheck,
  CreditCard,
  MapPin,
  UserRound,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  formatCurrency,
  selectAccount,
  selectCurrentInvoice,
  selectCurrentLease,
  selectCurrentRoom,
  selectDisplayName,
  useKosanStore,
} from "../lib/kosanStore";

export default function HomePenyewa({ accountId }) {
  const store = useKosanStore();
  const account = selectAccount(store, accountId);
  const name = selectDisplayName(store, accountId);
  const lease = selectCurrentLease(store, accountId);
  const room = selectCurrentRoom(store, accountId);
  const invoice = selectCurrentInvoice(store, accountId);
  // const firstName = name.split("Kamar")[0];
  return (
    <main className="page-wrap tenant-home">
      <section className="tenant-welcome">
        <div className="welcome-copy">
          <p className="eyebrow">
            Selamat datang
          </p>
          <h1>
            Halo,
            <br />
            Kamu
            {/* <em>{name}.</em> */}
          </h1>
          <p className="page-subtitle">
            {lease
              ? "Semoga betah dan nyaman tinggal di Kosan H. Dadang."
              : "Lengkapi data diri dan pesan kamar yang cocok untukmu."}
          </p>
          {lease ? (
            <Link className="primary-button" to="/kamar-saya">
              Lihat kamar saya <ArrowUpRight size={16} />
            </Link>
          ) : (
            <Link className="primary-button" to="/pesan-kamar">
              Pesan kamar sekarang <ArrowUpRight size={16} />
            </Link>
          )}
        </div>
        <div className="welcome-illustration" aria-hidden="true">
          <div className="sun-disc" />
          <div className="illustration-window">
            <div />
            <div />
            <div />
            <div />
          </div>
          <div className="illustration-bed">
            <span />
            <i />
          </div>
          <div className="illustration-plant">
            <b />
            <b />
            <b />
            <i />
          </div>
          <div className="illustration-caption">Ruang nyamanmu</div>
        </div>
      </section>
      {lease && room ? (
        <section className="tenant-overview">
          <article className="tenant-room-card">
            <div className="overview-label">
              <BedDouble size={16} /> Kamar saya
            </div>
            <strong>Kamar No. {room.number}</strong>
            <span className="room-detail">
              Lantai {room.floor} <i>•</i> {formatCurrency(room.priceMonthly)} /
              bulan
            </span>
            <Link to="/kamar-saya" className="subtle-link">
              Lihat detail <ArrowUpRight size={14} />
            </Link>
          </article>
          <article className="tenant-bill-card">
            <div className="bill-heading">
              <div className="overview-label">
                <CreditCard size={16} /> Tagihan berikutnya
              </div>
              <span className={`status-pill ${invoice ? "belum" : "lunas"}`}>
                {invoice ? "Menunggu" : "Aman"}
              </span>
            </div>
            <strong>
              {formatCurrency(invoice?.amount || room.priceMonthly)}
            </strong>
            <div className="bill-footer">
              <span>
                <CalendarDays size={15} /> Jatuh tempo{" "}
                {invoice?.dueAt || lease.nextDueAt}
              </span>
              <Link to="/tagihan" aria-label="Lihat tagihan">
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </article>
          <article className="tenant-date-card">
            <div className="overview-label">
              <CircleCheck size={16} /> Masa sewa
            </div>
            <strong>Aktif</strong>
            <span className="room-detail">
              Berlaku sampai {lease.coveredUntil}
            </span>
            <div className="tenant-date-rule">
              <span />
            </div>
            <span className="date-hint">Terima kasih sudah memilih kami.</span>
          </article>
        </section>
      ) : (
        <section className="onboarding-grid">
          <article className="onboarding-card">
            <span className="onboarding-icon">
              <UserRound size={19} />
            </span>
            <div>
              <h2>Data diri belum lengkap</h2>
              <p>Isi nama, nomor HP, dan KTP sebelum memesan kamar.</p>
            </div>
            <Link className="text-link" to="/pesan-kamar">
              Lengkapi sekarang <ArrowUpRight size={14} />
            </Link>
          </article>
          <article className="onboarding-card accent">
            <span className="onboarding-icon">
              <BedDouble size={19} />
            </span>
            <div>
              <h2>Kamar nyaman menunggumu</h2>
              <p>Lihat kamar yang masih tersedia dan pilih durasi sewamu.</p>
            </div>
            <Link className="text-link" to="/pesan-kamar">
              Mulai pesan <ArrowUpRight size={14} />
            </Link>
          </article>
        </section>
      )}
      <section className="tenant-bottom-row">
        <div className="welcome-note">
          <span className="note-icon">
            <MapPin size={16} />
          </span>
          <div>
            <h2>Butuh bantuan?</h2>
            <p>
              Hubungi pemilik kos jika ada kebutuhan perbaikan atau pertanyaan.
            </p>
          </div>
          <a href="tel:085123456789" className="text-link">
            Hubungi pemilik <ArrowUpRight size={14} />
          </a>
        </div>
        {/* <p className="tenant-signoff">Tempat pulang yang terasa dekat.</p> */}
      </section>
      <footer className="page-foot">
        <span>Selamat datang</span>
        <span>
          {account?.username} <i>•</i> Kosan H. Dadang
        </span>
      </footer>
    </main>
  );
}
