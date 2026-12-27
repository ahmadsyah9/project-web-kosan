import { ArrowRight, Home, Shield, Clock, Zap, Users, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";

const css = `
  html, body, #root { background-color: #ff7eb6; }
  .ld-nav { position:sticky;top:0;z-index:50; background:rgba(255,255,255,0.1); backdrop-filter:blur(40px) saturate(200%); -webkit-backdrop-filter:blur(40px) saturate(200%); border-bottom:1px solid rgba(255,255,255,0.4); }
  .ld-glass { background:rgba(255,255,255,0.55); backdrop-filter:blur(40px) saturate(200%); -webkit-backdrop-filter:blur(40px) saturate(200%); border:1px solid rgba(255,255,255,0.45); border-radius:20px; box-shadow:0 4px 24px rgba(180,60,100,0.12),inset 0 1px 0 rgba(60,10,40,0.5); transition:box-shadow 200ms,transform 200ms; }
  .ld-glass:hover { box-shadow:0 10px 36px rgba(180,60,100,0.2),inset 0 1px 0 rgba(255,255,255,0.8); transform:translateY(-2px); }
  .ld-btn-pink { display:inline-flex;align-items:center;gap:8px;padding:12px 26px;border-radius:10px;background:rgba(255,255,255,0.2);color:#fff;font-weight:700;font-size:.9rem;border:1px solid rgba(255,255,255,0.55);text-decoration:none;backdrop-filter:blur(12px); }
  .ld-btn-pink:hover { background:rgba(255,255,255,0.55);transform:translateY(-1px);box-shadow:0 4px 14px rgba(255,255,255,0.25); }
  .ld-btn-dark { display:inline-flex;align-items:center;gap:8px;padding:12px 26px;border-radius:10px;background:rgba(20,5,15,0.78);color:#fff;font-weight:700;font-size:.9rem;border:1px solid rgba(255,255,255,0.2);text-decoration:none;backdrop-filter:blur(12px); }
  .ld-btn-dark:hover { background:rgba(40,10,25,0.9);transform:translateY(-1px);box-shadow:0 4px 14px rgba(0,0,0,0.3); }
  .ld-btn-out { display:inline-flex;align-items:center;gap:8px;padding:12px 26px;border-radius:10px;background:rgba(255,255,255,0.15);color:#ffffff;font-weight:700;font-size:.9rem;border:1.5px solid rgba(255,255,255,0.5);text-decoration:none;backdrop-filter:blur(12px); }
  .ld-btn-out:hover { background:rgba(255,255,255,0.55);border-color:rgba(255,255,255,0.8); }
  .ld-btn-ghost { display:inline-flex;align-items:center;gap:8px;padding:12px 26px;border-radius:10px;background:rgba(255,255,255,0.55);color:#fff;font-weight:600;font-size:.9rem;border:1.5px solid rgba(255,255,255,0.55);text-decoration:none;backdrop-filter:blur(10px); }
  .ld-btn-ghost:hover { background:rgba(255,255,255,0.55); }
  .ld-nav-login { display:inline-flex;align-items:center;padding:7px 18px;border-radius:9px;background:rgba(20,5,15,0.78);color:#fff;font-weight:700;font-size:.82rem;text-decoration:none;backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,0.2); }
  .ld-nav-login:hover { background:rgba(40,10,25,0.9); }
  .ld-cta { background:rgba(20,5,15,0.78); backdrop-filter:blur(40px) saturate(200%); -webkit-backdrop-filter:blur(40px) saturate(200%); border:1px solid rgba(255,255,255,0.2); border-radius:28px; }
  .ld-footer { background:rgba(255,255,255,0.1); backdrop-filter:blur(16px); -webkit-backdrop-filter:blur(16px); border-top:1px solid rgba(255,255,255,0.35); }
`;

const ink = "#ffffff";
const sub = "rgba(60,10,40,0.65)";
const fontDisp = '"Poppins", system-ui, sans-serif';
const fontUi   = '"Poppins", system-ui, sans-serif';
const wrap: React.CSSProperties = { maxWidth: 1152, margin: "0 auto", padding: "0 24px" };

const features = [
  { Icon: Home,       title: "Kelola Kamar",       text: "Lihat informasi kamar, fasilitas, dan status sewa Anda dengan detail lengkap." },
  { Icon: TrendingUp, title: "Tagihan Transparan",  text: "Pantau tagihan sewa bulanan dan seluruh riwayat pembayaran Anda dengan mudah." },
  { Icon: Zap,        title: "Lapor Masalah",       text: "Laporkan kerusakan atau masalah kamar langsung ke pemilik kos kapan saja." },
];

const benefits = [
  { Icon: Users,  title: "Komunitas Terpercaya", text: "Bergabung dengan ribuan penghuni yang puas dan percaya pada layanan kami." },
  { Icon: Shield, title: "Aman & Terlindungi",   text: "Data pribadi dan transaksi dilindungi enkripsi tingkat enterprise." },
  { Icon: Zap,    title: "Proses Cepat",          text: "Pesan kamar dalam hitungan menit tanpa perlu datang langsung ke kos." },
  { Icon: Clock,  title: "Dukungan Penuh",         text: "Tim kami siap membantu kapan saja jika ada pertanyaan atau masalah." },
];

export default function LandingPage() {
  return (
    <div style={{ minHeight: "100vh", fontFamily: fontUi, color: ink }}>
      <style>{css}</style>

      {/* Navbar */}
      <header className="ld-nav">
        <div style={{ ...wrap, height: 64, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontFamily: fontDisp, fontWeight: 700, fontSize: "1.25rem" }}>
            <span style={{ color: ink }}>Kosan</span>
            <span style={{ color: "rgba(20,5,30,0.9)" }}> H. Dadang</span>
          </span>
          <Link to="/login" className="ld-nav-login">Masuk</Link>
        </div>
      </header>

      {/* Hero */}
      <section style={{ ...wrap, paddingTop: 80, paddingBottom: 80 }}>
        <div style={{ maxWidth: 640 }}>
          <p style={{ fontSize: "0.78rem", fontWeight: 700, color: "rgba(20,5,30,0.9)", letterSpacing: "0.09em", marginBottom: 20 }}>
            Platform manajemen kosan
          </p>
          <h1 style={{ textAlign:"left", fontFamily: fontDisp, fontSize: "clamp(2.8rem,7vw,4.5rem)", fontWeight: 600, lineHeight: 1.07, letterSpacing: "-0.03em", color: ink, marginBottom: 24 }}>
            Tinggal nyaman,<br />
            <em style={{ color: "rgba(20,5,30,0.9)", fontStyle: "italic" }}>kelola mudah.</em>
          </h1>
          <p style={{ fontSize: "1.05rem", color: sub, lineHeight: 1.72, marginBottom: 36, maxWidth: 480 }}>
            Kosan H. Dadang — tempat tinggal nyaman dengan fasilitas lengkap. Pesan kamar, pantau tagihan, dan laporkan masalah langsung dari satu aplikasi.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <Link to="/pesan-kamar" className="ld-btn-pink">Pesan Kamar <ArrowRight size={17} /></Link>
            <a href="#features" className="ld-btn-out">Pelajari Lebih Lanjut</a>
          </div>
          <p style={{ marginTop: 20, fontSize: "0.85rem", color: sub }}>
            Sudah punya akun?{" "}
            <Link to="/login" style={{ color: "rgba(20,5,30,0.9)", fontWeight: 700 }}>Masuk di sini</Link>
          </p>
        </div>
      </section>

      {/* Divider */}
      <div style={wrap}><div style={{ borderTop: "1px solid rgba(255,255,255,0.4)" }} /></div>

      {/* Fitur */}
      <section id="features" style={{ ...wrap, paddingTop: 72, paddingBottom: 72, scrollMarginTop: 64 }}>
        <div style={{ marginBottom: 44 }}>
          <h2 style={{ textAlign:"left", fontFamily: fontDisp, fontSize: "clamp(1.7rem,4vw,2.4rem)", fontWeight: 600, color: ink, marginBottom: 10 }}>Semua yang Anda butuhkan</h2>
          <p style={{ color: sub, fontSize: "0.95rem" }}>Fitur dirancang untuk membuat hidup di kos lebih menyenangkan.</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 20 }}>
          {features.map(({ Icon, title, text }) => (
            <div key={title} className="ld-glass" style={{ padding: "28px 26px" }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: "rgba(255,255,255,0.25)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
                <Icon size={22} color="rgba(20,5,30,0.9)" />
              </div>
              <h3 style={{ textAlign:"left", fontFamily: fontDisp, fontSize: "1.1rem", fontWeight: 600, color: ink, marginBottom: 8 }}>{title}</h3>
              <p style={{ fontSize: "0.88rem", color: sub, lineHeight: 1.72 }}>{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Mengapa kami */}
      <section style={{ background: "rgba(255,255,255,0.55)", backdropFilter: "blur(12px)", borderTop: "1px solid rgba(255,255,255,0.55)", borderBottom: "1px solid rgba(255,255,255,0.55)", paddingTop: 72, paddingBottom: 72 }}>
        <div style={wrap}>
          <div style={{ marginBottom: 44 }}>
            <h2 style={{ textAlign:"left", fontFamily: fontDisp, fontSize: "clamp(1.7rem,4vw,2.4rem)", fontWeight: 600, color: ink, marginBottom: 10 }}>Mengapa memilih kami?</h2>
            <p style={{ color: sub, fontSize: "0.95rem" }}>Layanan yang kami bangun dengan kepercayaan dan kejujuran.</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 16 }}>
            {benefits.map(({ Icon, title, text }) => (
              <div key={title} className="ld-glass" style={{ padding: "22px 24px", display: "flex", gap: 18 }}>
                <div style={{ width: 44, height: 44, borderRadius: 11, background: "rgba(255,255,255,0.25)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon size={20} color="rgba(20,5,30,0.9)" />
                </div>
                <div>
                  <h3 style={{ textAlign:"left", fontFamily: fontDisp, fontSize: "1rem", fontWeight: 600, color: ink, marginBottom: 6 }}>{title}</h3>
                  <p style={{ fontSize: "0.85rem", color: sub, lineHeight: 1.72 }}>{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ ...wrap, paddingTop: 72, paddingBottom: 72 }}>
        <div className="ld-cta" style={{ padding: "52px 56px", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 32 }}>
          <div>
            <h2 style={{ textAlign:"left", fontFamily: fontDisp, fontSize: "clamp(1.7rem,4vw,2.4rem)", fontWeight: 600, color: "#fff", lineHeight: 1.1, marginBottom: 12 }}>Siap untuk memulai?</h2>
            <p style={{ fontSize: "0.9rem", color: "rgba(255,255,255,0.55)", maxWidth: 340, lineHeight: 1.72 }}>Pesan kamar Kosan H. Dadang sekarang dan mulai tinggal dengan nyaman.</p>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <Link to="/pesan-kamar" className="ld-btn-pink">Pesan Kamar <ArrowRight size={17} /></Link>
            <Link to="/login" className="ld-btn-ghost">Masuk ke Akun</Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="ld-footer" style={{ paddingTop: 48, paddingBottom: 36 }}>
        <div style={wrap}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 32, marginBottom: 36 }}>
            <div>
              <span style={{ fontFamily: fontDisp, fontWeight: 700, fontSize: "1.1rem", color: ink, display: "block", marginBottom: 10 }}>Kosan H. Dadang</span>
              <p style={{ fontSize: "0.85rem", color: sub, lineHeight: 1.72 }}>Platform manajemen kosan terpercaya untuk kemudahan hidup Anda.</p>
            </div>
            <div>
              <h3 style={{ textAlign:"left", fontSize: "0.82rem", fontWeight: 700, color: ink, marginBottom: 10 }}>Hubungi Kami</h3>
              <p style={{ fontSize: "0.85rem", color: sub, marginBottom: 5 }}>085123456789</p>
              <p style={{ fontSize: "0.85rem", color: sub }}>info@kosanhdadang.com</p>
            </div>
            <div>
              <h3 style={{ textAlign:"left", fontSize: "0.82rem", fontWeight: 700, color: ink, marginBottom: 10 }}>Ikuti Kami</h3>
              <p style={{ fontSize: "0.85rem", color: sub, marginBottom: 5 }}>Instagram: @kosanhdadang</p>
              <p style={{ fontSize: "0.85rem", color: sub }}>Facebook: Kosan H. Dadang</p>
            </div>
          </div>
          <div style={{ borderTop: "1px solid rgba(255,255,255,0.35)", paddingTop: 20, textAlign: "center", fontSize: "0.78rem", color: sub }}>
            © 2026 Kosan H. Dadang. Semua hak dilindungi.
          </div>
        </div>
      </footer>
    </div>
  );
}
