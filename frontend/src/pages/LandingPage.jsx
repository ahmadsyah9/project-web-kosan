import {
  ArrowRight,
  BedDouble,
  Check,
  DoorOpen,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  formatCurrency,
  selectAvailableRooms,
  useKosanStore,
} from "../lib/kosanStore";

const rules = [
  "Tamu dan penghuni saling menjaga ketenangan bersama.",
  "Area bersama dirawat seperti rumah sendiri.",
  "Pembayaran sewa dilakukan sesuai periode yang dipilih.",
];

export default function LandingPage() {
  const store = useKosanStore();
  const availableRooms = selectAvailableRooms(store);
  const previewRooms = [
    ...availableRooms,
    ...store.rooms.filter((room) => room.status !== "available"),
  ].slice(0, 3);

  return (
    <main className="public-home">
      <section className="public-hero">
        <div className="public-nav">
          <Link
            to="/"
            className="public-brand"
            aria-label="Kosan H. Dadang beranda"
          >
            <span className="brand-mark">HD</span>
            <span>
              Kosan <b>H. Dadang</b>
            </span>
          </Link>
          <div className="public-nav-actions">
            <Link to="/login" className="public-login-link">
              Sudah punya akun?
            </Link>
            <Link to="/admin" className="public-admin-link">
              <DoorOpen size={15} /> Panel pemilik
            </Link>
          </div>
        </div>

        <div className="public-hero-grid">
          <div className="public-hero-copy">
            <p className="public-kicker">
              <Sparkles size={14} /> Hunian sederhana, rasa pulang
            </p>
            <h1>
              Tinggal nyaman di <em>rumah</em> yang dijaga bersama.
            </h1>
            <p className="public-hero-intro">
              Kosan H. Dadang hadir untuk kamu yang ingin tempat tinggal tenang,
              bersih, dan dekat dengan kebutuhan sehari-hari.
            </p>
            <div className="public-hero-actions">
              <Link to="/pesan-kamar" className="public-cta">
                Pesan kamar <ArrowRight size={17} />
              </Link>
              <a href="#tentang" className="public-quiet-link">
                Kenali tempatnya
              </a>
            </div>
            <div className="public-proof-row">
              <span>
                <Check size={15} /> Lingkungan tenang
              </span>
              <span>
                <Check size={15} /> Fasilitas siap pakai
              </span>
            </div>
          </div>
          <div
            className="public-hero-visual"
            aria-label="Ilustrasi kamar kos yang nyaman"
          >
            <div className="visual-sun" />
            <div className="visual-window">
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="visual-shelf">
              <i />
              <i />
              <i />
            </div>
            <div className="visual-bed">
              <span className="visual-pillow" />
              <span className="visual-blanket" />
            </div>
            <div className="visual-plant">
              <b />
              <b />
              <b />
              <i />
            </div>
            <span className="visual-note">Kamar yang terasa dekat</span>
          </div>
        </div>
      </section>

      <section className="public-section public-intro" id="tentang">
        <div className="public-section-heading">
          <p className="public-kicker">Tentang kos</p>
          <h2>Ruang kecil untuk hari-hari yang lebih tertata.</h2>
        </div>
        <div className="public-intro-copy">
          <p>
            Kami menyiapkan kamar dengan kebutuhan dasar yang jelas, aturan yang
            mudah dipahami, dan suasana yang menghargai waktu istirahat setiap
            penghuni.
          </p>
          <div className="public-location">
            <MapPin size={18} />
            <span>
              Jl Ibrahim Adjie Gang Sayuran Buah Batu Bandung 
              <br />
              <b>Hubungi Pak Dadang untuk detail lokasi</b>
            </span>
          </div>
        </div>
      </section>

      <section className="public-section public-rooms" id="kamar">
        <div className="public-section-heading rooms-heading">
          <div>
            <p className="public-kicker">Kamar dan harga</p>
            <h2>Pilih ruang yang cocok untukmu.</h2>
          </div>
          <span className="availability-note">
            <i /> {availableRooms.length} kamar siap dipilih
          </span>
        </div>
        <div className="public-room-grid">
          {previewRooms.map((room) => (
            <article
              className={`public-room-card ${room.status === "available" ? "is-available" : "is-occupied"}`}
              key={room.id}
            >
              <div className="public-room-top">
                <span>Kamar {room.number}</span>
                <span className="public-room-status">
                  {room.status === "available" ? "Tersedia" : "Terisi"}
                </span>
              </div>
              <div className="public-room-number">{room.number}</div>
              <div className="public-room-meta">
                <span>Lantai {room.floor}</span>
                <span>{room.facilities.slice(0, 2).join(" · ")}</span>
              </div>
              <strong>
                {formatCurrency(room.priceMonthly)} <small>/ bulan</small>
              </strong>
              {room.status === "available" ? (
                <Link to="/pesan-kamar" className="public-room-link">
                  Pilih kamar ini <ArrowRight size={14} />
                </Link>
              ) : (
                <span className="public-room-link disabled">
                  Sedang ditempati
                </span>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className="public-section public-rules" id="aturan">
        <div className="rules-stamp">
          <ShieldCheck size={25} />
          <span>
            Aturan
            <br />
            bersama
          </span>
        </div>
        <div className="rules-copy">
          <p className="public-kicker">Aturan kosan</p>
          <h2>Nyaman dimulai dari saling menghargai.</h2>
          <p>
            Aturan dibuat supaya semua penghuni bisa beristirahat dan
            beraktivitas dengan tenang.
          </p>
        </div>
        <ul>
          {rules.map((rule) => (
            <li key={rule}>
              <span>
                <Check size={15} />
              </span>
              {rule}
            </li>
          ))}
        </ul>
      </section>

      <section className="public-booking-banner">
        <div>
          <p className="public-kicker">Siap punya ruang sendiri?</p>
          <h2>Mulai dari satu langkah kecil.</h2>
        </div>
        <Link to="/pesan-kamar" className="public-cta light">
          Buat akun & pesan kamar <ArrowRight size={17} />
        </Link>
      </section>

      {/* <footer className="public-footer">
        <span>Kosan H. Dadang</span>
        <span>Tempat pulang yang terasa dekat.</span>
        <Link to="/admin">Akses panel pemilik</Link>
      </footer> */}
    </main>
  );
}
