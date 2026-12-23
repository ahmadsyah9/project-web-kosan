import { ArrowRight, Home, Shield, Clock, Zap, Users, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";

const colors = {
  pink_primary: '#E88BA8',
  pink_soft: '#F8C8D8',
  pink_light: '#FFF1F5',
  pink_accent: '#D96B91',
  text_primary: '#29232A',
  text_secondary: '#77717A',
  border_soft: '#F2DCE5',
};

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-white">
      {/* Header - Navbar */}
      <header className="sticky top-0 z-40 bg-white" style={{ borderBottom: `2px solid ${colors.pink_primary}` }}>
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-lg" style={{ color: colors.pink_primary }}>
            <span>Kosan</span>
            <span>H. Dadang</span>
          </div>
          <Link
            to="/login"
            className="px-4 py-2 rounded-lg text-white font-medium transition"
            style={{ backgroundColor: colors.pink_primary }}
            onMouseEnter={(e) => e.target.style.backgroundColor = colors.pink_accent}
            onMouseLeave={(e) => e.target.style.backgroundColor = colors.pink_primary}
          >
            Login
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-white min-h-[600px] flex items-center py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            {/* Left: Content */}
            <div className="flex flex-col justify-center">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight" style={{ color: colors.text_primary }}>
                Kosan H. Dadang
              </h1>
              <p className="text-lg mb-8 leading-relaxed" style={{ color: colors.text_secondary }}>
                Tempat tinggal nyaman dengan fasilitas lengkap. Kelola sewa, tagihan, dan kamar Anda dengan mudah melalui aplikasi kami.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <Link
                  to="/pesan-kamar"
                  className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl text-white font-semibold transition shadow-sm hover:shadow-md"
                  style={{ backgroundColor: colors.pink_primary }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = colors.pink_accent}
                  onMouseLeave={(e) => e.target.style.backgroundColor = colors.pink_primary}
                >
                  Order Kamar
                  <ArrowRight size={18} />
                </Link>
                <a
                  href="#features"
                  className="inline-flex items-center justify-center px-8 py-3 rounded-xl font-semibold transition"
                  style={{ border: `2px solid ${colors.pink_primary}`, color: colors.pink_primary, backgroundColor: 'white' }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = colors.pink_light}
                  onMouseLeave={(e) => e.target.style.backgroundColor = 'white'}
                >
                  Pelajari Lebih Lanjut
                </a>
              </div>
              <p className="text-sm" style={{ color: colors.text_secondary }}>
                Sudah punya akun? <Link to="/login" className="font-semibold transition" style={{ color: colors.pink_primary }} onMouseEnter={(e) => e.target.style.color = colors.pink_accent} onMouseLeave={(e) => e.target.style.color = colors.pink_primary}>Login di sini</Link>
              </p>
            </div>

            {/* Right: Illustration */}
            <div className="hidden md:flex items-center justify-center">
              <div className="relative w-80 h-80">
                {/* House illustration - Pink color scheme */}
                <svg className="w-full h-full drop-shadow-lg" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                  {/* Main house body */}
                  <rect x="30" y="80" width="140" height="90" fill={colors.pink_primary} rx="12"/>

                  {/* Roof */}
                  <polygon points="30,80 100,20 170,80" fill={colors.pink_accent}/>

                  {/* Door */}
                  <rect x="85" y="120" width="30" height="50" fill="#ffffff" opacity="0.95" rx="6"/>
                  <circle cx="112" cy="145" r="3" fill={colors.pink_primary}/>

                  {/* Door frame */}
                  <rect x="85" y="120" width="30" height="50" fill="none" stroke={colors.border_soft} strokeWidth="2" rx="6"/>

                  {/* Windows */}
                  <rect x="45" y="95" width="25" height="25" fill="#ffffff" opacity="0.95" rx="4"/>
                  <rect x="45" y="95" width="25" height="25" fill="none" stroke={colors.border_soft} strokeWidth="1.5" rx="4"/>
                  <line x1="57.5" y1="95" x2="57.5" y2="120" stroke={colors.border_soft} strokeWidth="1"/>
                  <line x1="45" y1="107.5" x2="70" y2="107.5" stroke={colors.border_soft} strokeWidth="1"/>

                  <rect x="130" y="95" width="25" height="25" fill="#ffffff" opacity="0.95" rx="4"/>
                  <rect x="130" y="95" width="25" height="25" fill="none" stroke={colors.border_soft} strokeWidth="1.5" rx="4"/>
                  <line x1="142.5" y1="95" x2="142.5" y2="120" stroke={colors.border_soft} strokeWidth="1"/>
                  <line x1="130" y1="107.5" x2="155" y2="107.5" stroke={colors.border_soft} strokeWidth="1"/>

                  {/* Chimney */}
                  <rect x="150" y="40" width="12" height="35" fill={colors.pink_accent} rx="2"/>
                  <rect x="150" y="38" width="12" height="4" fill="#B8556D" rx="1"/>

                  {/* Small decorative flower pot */}
                  <circle cx="40" cy="168" r="6" fill={colors.pink_soft}/>
                  <circle cx="40" cy="162" r="4" fill={colors.pink_accent}/>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 md:py-28" style={{ backgroundColor: colors.pink_light }}>
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16" style={{ color: colors.text_primary }}>
            Fitur Utama
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow" style={{ border: `2px solid ${colors.border_soft}` }}>
              <div className="w-14 h-14 rounded-xl flex items-center justify-center mb-6" style={{ backgroundColor: colors.pink_soft }}>
                <Home size={28} style={{ color: colors.pink_primary }} />
              </div>
              <h3 className="text-xl font-semibold mb-3" style={{ color: colors.text_primary }}>
                Kelola Kamar
              </h3>
              <p className="leading-relaxed" style={{ color: colors.text_secondary }}>
                Lihat informasi kamar Anda, fasilitas, dan status sewa dengan detail.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow" style={{ border: `2px solid ${colors.border_soft}` }}>
              <div className="w-14 h-14 rounded-xl flex items-center justify-center mb-6" style={{ backgroundColor: colors.pink_soft }}>
                <TrendingUp size={28} style={{ color: colors.pink_primary }} />
              </div>
              <h3 className="text-xl font-semibold mb-3" style={{ color: colors.text_primary }}>
                Tagihan Transparan
              </h3>
              <p className="leading-relaxed" style={{ color: colors.text_secondary }}>
                Pantau tagihan sewa bulanan dan riwayat pembayaran Anda dengan mudah.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow" style={{ border: `2px solid ${colors.border_soft}` }}>
              <div className="w-14 h-14 rounded-xl flex items-center justify-center mb-6" style={{ backgroundColor: colors.pink_soft }}>
                <Zap size={28} style={{ color: colors.pink_primary }} />
              </div>
              <h3 className="text-xl font-semibold mb-3" style={{ color: colors.text_primary }}>
                Lapor Masalah
              </h3>
              <p className="leading-relaxed" style={{ color: colors.text_secondary }}>
                Laporkan kerusakan atau masalah kamar langsung ke pemilik kos.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="bg-white py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16" style={{ color: colors.text_primary }}>
            Mengapa Memilih Kami?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Benefit 1 */}
            <div className="flex gap-6 p-6 rounded-2xl" style={{ backgroundColor: colors.pink_light, border: `1px solid ${colors.border_soft}` }}>
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-12 w-12 rounded-lg text-white" style={{ backgroundColor: colors.pink_primary }}>
                  <Users size={20} />
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2" style={{ color: colors.text_primary }}>
                  Komunitas Terpercaya
                </h3>
                <p style={{ color: colors.text_secondary }}>
                  Bergabung dengan ribuan penghuni kosan yang puas dan percaya pada layanan kami.
                </p>
              </div>
            </div>

            {/* Benefit 2 */}
            <div className="flex gap-6 p-6 rounded-2xl" style={{ backgroundColor: colors.pink_light, border: `1px solid ${colors.border_soft}` }}>
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-12 w-12 rounded-lg text-white" style={{ backgroundColor: colors.pink_primary }}>
                  <Shield size={20} />
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2" style={{ color: colors.text_primary }}>
                  Aman & Terlindungi
                </h3>
                <p style={{ color: colors.text_secondary }}>
                  Data pribadi dan transaksi Anda dilindungi dengan enkripsi tingkat enterprise.
                </p>
              </div>
            </div>

            {/* Benefit 3 */}
            <div className="flex gap-6 p-6 rounded-2xl" style={{ backgroundColor: colors.pink_light, border: `1px solid ${colors.border_soft}` }}>
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-12 w-12 rounded-lg text-white" style={{ backgroundColor: colors.pink_primary }}>
                  <Zap size={20} />
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2" style={{ color: colors.text_primary }}>
                  Proses Cepat
                </h3>
                <p style={{ color: colors.text_secondary }}>
                  Pesan kamar dalam hitungan menit tanpa perlu datang langsung ke kos.
                </p>
              </div>
            </div>

            {/* Benefit 4 */}
            <div className="flex gap-6 p-6 rounded-2xl" style={{ backgroundColor: colors.pink_light, border: `1px solid ${colors.border_soft}` }}>
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-12 w-12 rounded-lg text-white" style={{ backgroundColor: colors.pink_primary }}>
                  <Clock size={20} />
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2" style={{ color: colors.text_primary }}>
                  Dukungan 24/7
                </h3>
                <p style={{ color: colors.text_secondary }}>
                  Tim kami siap membantu Anda kapan saja jika ada pertanyaan atau masalah.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-20" style={{ backgroundColor: colors.pink_light }}>
        <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6" style={{ color: colors.text_primary }}>
            Siap untuk mulai?
          </h2>
          <p className="text-lg mb-8" style={{ color: colors.text_secondary }}>
            Pesan kamar Kosan H. Dadang sekarang dan mulai tinggal dengan nyaman.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/pesan-kamar"
              className="inline-flex items-center justify-center px-8 py-3 rounded-xl text-white font-semibold transition shadow-sm hover:shadow-md"
              style={{ backgroundColor: colors.pink_primary }}
              onMouseEnter={(e) => e.target.style.backgroundColor = colors.pink_accent}
              onMouseLeave={(e) => e.target.style.backgroundColor = colors.pink_primary}
            >
              Order Kamar Sekarang
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center px-8 py-3 rounded-xl font-semibold transition"
              style={{ border: `2px solid ${colors.pink_primary}`, color: colors.pink_primary, backgroundColor: 'white' }}
              onMouseEnter={(e) => e.target.style.backgroundColor = colors.pink_light}
              onMouseLeave={(e) => e.target.style.backgroundColor = 'white'}
            >
              Login Ke Akun
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="text-white py-12" style={{ backgroundColor: colors.text_primary }}>
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">Tentang Kami</h3>
              <p className="text-gray-300">
                Kosan H. Dadang adalah platform manajemen kosan terpercaya untuk kemudahan hidup Anda.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Hubungi Kami</h3>
              <p className="text-gray-300 mb-2">Telepon: 085123456789</p>
              <p className="text-gray-300">Email: info@kosanhDadang.com</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Ikuti Kami</h3>
              <p className="text-gray-300 mb-2">Instagram: @kosanhdadang</p>
              <p className="text-gray-300">Facebook: Kosan H. Dadang</p>
            </div>
          </div>
          <div className="border-t border-gray-700 pt-8 text-center text-gray-300">
            <p>© 2026 Kosan H. Dadang. Semua hak dilindungi.</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
