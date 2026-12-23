import { ArrowRight, Home, Shield, Clock, Zap, Users, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";

// ── Token ─────────────────────────────────────────────────
const T = {
  ink:       "#111111",
  inkSoft:   "#3F3B42",
  paper:     "#FFFFFF",
  blush:     "#FFF6F9",
  blushDeep: "#FBEDF3",
  roseLine:  "#EFDAE6",
  pinkVivid: "#E8215A",
  pinkDeep:  "#C4174A",
  textSub:   "#6E6672",
  fontUi:    '"Manrope", system-ui, sans-serif',
  fontDisp:  '"Playfair Display", Georgia, serif',
};

// scoped hover helpers (sedikit CSS untuk hover — tidak masuk global)
const css = `
  .ld-feat:hover  { box-shadow: 0 6px 24px rgba(0,0,0,0.09); }
  .ld-btn-pink    { display:inline-flex;align-items:center;gap:8px;padding:12px 26px;border-radius:10px;background:${T.pinkVivid};color:#fff;font-weight:700;font-size:.9rem;border:2px solid ${T.pinkVivid};cursor:pointer;font-family:${T.fontUi};text-decoration:none; }
  .ld-btn-pink:hover { background:${T.pinkDeep};border-color:${T.pinkDeep};transform:translateY(-1px);box-shadow:0 4px 14px rgba(232,33,90,.32); }
  .ld-btn-blk     { display:inline-flex;align-items:center;gap:8px;padding:12px 26px;border-radius:10px;background:${T.ink};color:#fff;font-weight:700;font-size:.9rem;border:2px solid ${T.ink};cursor:pointer;font-family:${T.fontUi};text-decoration:none; }
  .ld-btn-blk:hover { background:#2a2a2a;transform:translateY(-1px);box-shadow:0 4px 14px rgba(0,0,0,.22); }
  .ld-btn-out     { display:inline-flex;align-items:center;gap:8px;padding:12px 26px;border-radius:10px;background:transparent;color:${T.ink};font-weight:700;font-size:.9rem;border:1.5px solid ${T.roseLine};cursor:pointer;font-family:${T.fontUi};text-decoration:none; }
  .ld-btn-out:hover { border-color:${T.pinkVivid};color:${T.pinkVivid}; }
  .ld-btn-ghost   { display:inline-flex;align-items:center;gap:8px;padding:12px 26px;border-radius:10px;background:transparent;color:#fff;font-weight:600;font-size:.9rem;border:1.5px solid rgba(255,255,255,.3);cursor:pointer;font-family:${T.fontUi};text-decoration:none; }
  .ld-btn-ghost:hover { background:rgba(255,255,255,.1); }
  .ld-benefit:hover { box-shadow:0 4px 16px rgba(0,0,0,.07); }
  .ld-nav-login { display:inline-flex;align-items:center;padding:7px 18px;border-radius:9px;background:${T.ink};color:#fff;font-weight:700;font-size:.82rem;text-decoration:none;font-family:${T.fontUi}; }
  .ld-nav-login:hover { background:#2a2a2a; }
`;

const features = [
  { Icon: Home,      title: "Kelola Kamar",         text: "Lihat informasi kamar, fasilitas, dan status sewa Anda dengan detail lengkap." },
  { Icon: TrendingUp, title: "Tagihan Transparan",   text: "Pantau tagihan sewa bulanan dan seluruh riwayat pembayaran Anda dengan mudah." },
  { Icon: Zap,       title: "Lapor Masalah",         text: "Laporkan kerusakan atau masalah kamar langsung ke pemilik kos kapan saja." },
];

const benefits = [
  { Icon: Users,  title: "Komunitas Terpercaya", text: "Bergabung dengan ribuan penghuni yang puas dan percaya pada layanan kami." },
  { Icon: Shield, title: "Aman & Terlindungi",   text: "Data pribadi dan transaksi dilindungi enkripsi tingkat enterprise." },
  { Icon: Zap,    title: "Proses Cepat",          text: "Pesan kamar dalam hitungan menit tanpa perlu datang langsung ke kos." },
  { Icon: Clock,  title: "Dukungan Penuh",         text: "Tim kami siap membantu kapan saja jika ada pertanyaan atau masalah." },
];

const wrap: React.CSSProperties = { maxWidth: 1152, margin: "0 auto", padding: "0 24px" };

export default function LandingPage() {
  return (
    <div style={{ minHeight: "100vh", backgroundColor: T.blush, fontFamily: T.fontUi, color: T.ink }}>
      <style>{css}</style>

      {/* ── Navbar ── */}
      <header style={{
        position: "sticky", top: 0, zIndex: 50,
        backgroundColor: "rgba(255,255,255,0.97)",
        borderBottom: `1px solid ${T.roseLine}`,
        backdropFilter: "blur(16px)",
      }}>
        <div style={{ ...wrap, height: 64, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontFamily: T.fontDisp, fontWeight: 700, fontSize: "1.25rem" }}>
            <span style={{ color: T.ink }}>Kosan</span>
            <span style={{ color: T.pinkVivid }}> H. Dadang</span>
          </span>
          <Link to="/login" className="ld-nav-login">Masuk</Link>
        </div>
      </header>

      {/* ── Hero ── */}
      <section style={{ ...wrap, paddingTop: 80, paddingBottom: 80 }}>
        <div style={{ maxWidth: 640 }}>
          <p style={{ fontSize: "0.78rem", fontWeight: 700, color: T.pinkVivid, letterSpacing: "0.09em", marginBottom: 20 }}>
            Platform manajemen kosan
          </p>
          <h1 style={{
            fontFamily: T.fontDisp,
            fontSize: "clamp(2.8rem, 7vw, 4.5rem)",
            fontWeight: 600,
            lineHeight: 1.07,
            letterSpacing: "-0.03em",
            color: T.ink,
            marginBottom: 24,
          }}>
            Tinggal nyaman,<br />
            <em style={{ color: T.pinkVivid, fontStyle: "italic" }}>kelola mudah.</em>
          </h1>
          <p style={{ fontSize: "1.05rem", color: T.textSub, lineHeight: 1.72, marginBottom: 36, maxWidth: 480 }}>
            Kosan H. Dadang — tempat tinggal nyaman dengan fasilitas lengkap. Pesan kamar, pantau tagihan, dan laporkan masalah langsung dari satu aplikasi.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <Link to="/pesan-kamar" className="ld-btn-pink">
              Pesan Kamar <ArrowRight size={17} />
            </Link>
            <a href="#features" className="ld-btn-out">Pelajari Lebih Lanjut</a>
          </div>
          <p style={{ marginTop: 20, fontSize: "0.85rem", color: T.textSub }}>
            Sudah punya akun?{" "}
            <Link to="/login" style={{ color: T.pinkVivid, fontWeight: 700 }}>Masuk di sini</Link>
          </p>
        </div>
      </section>

      {/* ── Divider ── */}
      <div style={{ ...wrap }}><div style={{ borderTop: `1px solid ${T.roseLine}` }} /></div>

      {/* ── Fitur ── */}
      <section id="features" style={{ ...wrap, paddingTop: 72, paddingBottom: 72, scrollMarginTop: 64 }}>
        <div style={{ marginBottom: 44 }}>
          <h2 style={{ fontFamily: T.fontDisp, fontSize: "clamp(1.7rem,4vw,2.4rem)", fontWeight: 600, color: T.ink, marginBottom: 10 }}>
            Semua yang Anda butuhkan
          </h2>
          <p style={{ color: T.textSub, fontSize: "0.95rem" }}>Fitur dirancang untuk membuat hidup di kos lebih menyenangkan.</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20 }}>
          {features.map(({ Icon, title, text }) => (
            <div key={title} className="ld-feat" style={{
              backgroundColor: T.paper,
              border: `1px solid ${T.roseLine}`,
              borderRadius: 20,
              padding: "28px 26px",
              transition: "box-shadow 160ms ease",
            }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, backgroundColor: T.blushDeep, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
                <Icon size={22} color={T.pinkVivid} />
              </div>
              <h3 style={{ fontFamily: T.fontDisp, fontSize: "1.1rem", fontWeight: 600, color: T.ink, marginBottom: 8 }}>{title}</h3>
              <p style={{ fontSize: "0.88rem", color: T.textSub, lineHeight: 1.72 }}>{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Mengapa kami ── */}
      <section style={{ backgroundColor: T.blushDeep, paddingTop: 72, paddingBottom: 72 }}>
        <div style={wrap}>
          <div style={{ marginBottom: 44 }}>
            <h2 style={{ fontFamily: T.fontDisp, fontSize: "clamp(1.7rem,4vw,2.4rem)", fontWeight: 600, color: T.ink, marginBottom: 10 }}>
              Mengapa memilih kami?
            </h2>
            <p style={{ color: T.textSub, fontSize: "0.95rem" }}>Layanan yang kami bangun dengan kepercayaan dan kejujuran.</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
            {benefits.map(({ Icon, title, text }) => (
              <div key={title} className="ld-benefit" style={{
                backgroundColor: T.paper,
                border: `1px solid ${T.roseLine}`,
                borderRadius: 18,
                padding: "22px 24px",
                display: "flex",
                gap: 18,
                transition: "box-shadow 160ms ease",
              }}>
                <div style={{ width: 44, height: 44, borderRadius: 11, backgroundColor: T.blushDeep, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon size={20} color={T.pinkVivid} />
                </div>
                <div>
                  <h3 style={{ fontFamily: T.fontDisp, fontSize: "1rem", fontWeight: 600, color: T.ink, marginBottom: 6 }}>{title}</h3>
                  <p style={{ fontSize: "0.85rem", color: T.textSub, lineHeight: 1.72 }}>{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ ...wrap, paddingTop: 72, paddingBottom: 72 }}>
        <div style={{
          backgroundColor: T.ink,
          borderRadius: 28,
          padding: "52px 56px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 32,
        }}>
          <div>
            <h2 style={{ fontFamily: T.fontDisp, fontSize: "clamp(1.7rem,4vw,2.4rem)", fontWeight: 600, color: "#fff", lineHeight: 1.1, marginBottom: 12 }}>
              Siap untuk memulai?
            </h2>
            <p style={{ fontSize: "0.9rem", color: "rgba(255,255,255,0.55)", maxWidth: 340, lineHeight: 1.72 }}>
              Pesan kamar Kosan H. Dadang sekarang dan mulai tinggal dengan nyaman bersama kami.
            </p>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <Link to="/pesan-kamar" className="ld-btn-pink">
              Pesan Kamar <ArrowRight size={17} />
            </Link>
            <Link to="/login" className="ld-btn-ghost">Masuk ke Akun</Link>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{ borderTop: `1px solid ${T.roseLine}`, backgroundColor: T.paper, paddingTop: 48, paddingBottom: 36 }}>
        <div style={wrap}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 32, marginBottom: 36 }}>
            <div>
              <span style={{ fontFamily: T.fontDisp, fontWeight: 700, fontSize: "1.1rem", color: T.ink, display: "block", marginBottom: 10 }}>Kosan H. Dadang</span>
              <p style={{ fontSize: "0.85rem", color: T.textSub, lineHeight: 1.72 }}>Platform manajemen kosan terpercaya untuk kemudahan hidup Anda.</p>
            </div>
            <div>
              <h3 style={{ fontSize: "0.82rem", fontWeight: 700, color: T.ink, marginBottom: 10 }}>Hubungi Kami</h3>
              <p style={{ fontSize: "0.85rem", color: T.textSub, marginBottom: 5 }}>085123456789</p>
              <p style={{ fontSize: "0.85rem", color: T.textSub }}>info@kosanhdadang.com</p>
            </div>
            <div>
              <h3 style={{ fontSize: "0.82rem", fontWeight: 700, color: T.ink, marginBottom: 10 }}>Ikuti Kami</h3>
              <p style={{ fontSize: "0.85rem", color: T.textSub, marginBottom: 5 }}>Instagram: @kosanhdadang</p>
              <p style={{ fontSize: "0.85rem", color: T.textSub }}>Facebook: Kosan H. Dadang</p>
            </div>
          </div>
          <div style={{ borderTop: `1px solid ${T.roseLine}`, paddingTop: 20, textAlign: "center", fontSize: "0.78rem", color: T.textSub }}>
            © 2026 Kosan H. Dadang. Semua hak dilindungi.
          </div>
        </div>
      </footer>
    </div>
  );
}
