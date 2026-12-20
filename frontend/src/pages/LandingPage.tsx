import { ArrowRight, Home, Shield, Clock, Zap, Users, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-pink-200">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-lg">
            <span className="text-pink-600">Kosan</span>
            <span className="text-pink-600">H. Dadang</span>
          </div>
          <Link
            to="/login"
            className="px-4 py-2 rounded-lg bg-pink-600 hover:bg-pink-700 text-white font-medium transition"
          >
            Login
          </Link>
        </div>
      </header>

      {/* Hero Section with Image */}
      <section className="bg-gradient-to-br from-pink-50 via-pink-50 to-white min-h-[600px] flex items-center">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-24 w-full">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            {/* Left: Content */}
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-pink-900 mb-4">
                Kosan H. Dadang
              </h1>
              <p className="text-lg text-pink-700 mb-6 leading-relaxed">
                Tempat tinggal nyaman dengan fasilitas lengkap. Kelola sewa, tagihan, dan kamar Anda dengan mudah melalui aplikasi kami.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <Link
                  to="/pesan-kamar"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-pink-600 hover:bg-pink-700 text-white font-semibold transition shadow-lg shadow-pink-200"
                >
                  Order Kamar
                  <ArrowRight size={18} />
                </Link>
                <a
                  href="#features"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-lg border-2 border-pink-600 text-pink-600 hover:bg-pink-50 font-semibold transition"
                >
                  Pelajari Lebih Lanjut
                </a>
              </div>
              <p className="text-sm text-pink-600">
                Sudah punya akun? <Link to="/login" className="text-pink-700 font-semibold hover:underline">Login di sini</Link>
              </p>
            </div>

            {/* Right: Illustration */}
            <div className="hidden md:flex items-center justify-center">
              <div className="relative">
                {/* Large pink circle background */}
                <div className="absolute inset-0 w-80 h-80 rounded-full bg-gradient-to-br from-pink-200 to-pink-100 blur-3xl opacity-50"></div>

                {/* House illustration with better design */}
                <svg className="relative w-80 h-80 drop-shadow-xl" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                  {/* Main house body */}
                  <rect x="30" y="80" width="140" height="90" fill="#EC407A" rx="8"/>

                  {/* Roof */}
                  <polygon points="30,80 100,20 170,80" fill="#E91E63"/>

                  {/* Door */}
                  <rect x="85" y="120" width="30" height="50" fill="#ffffff" opacity="0.9" rx="4"/>
                  <circle cx="112" cy="145" r="3" fill="#EC407A"/>

                  {/* Windows */}
                  <rect x="45" y="95" width="25" height="25" fill="#ffffff" opacity="0.9" rx="3"/>
                  <line x1="57.5" y1="95" x2="57.5" y2="120" stroke="#EC407A" strokeWidth="1"/>
                  <line x1="45" y1="107.5" x2="70" y2="107.5" stroke="#EC407A" strokeWidth="1"/>

                  <rect x="130" y="95" width="25" height="25" fill="#ffffff" opacity="0.9" rx="3"/>
                  <line x1="142.5" y1="95" x2="142.5" y2="120" stroke="#EC407A" strokeWidth="1"/>
                  <line x1="130" y1="107.5" x2="155" y2="107.5" stroke="#EC407A" strokeWidth="1"/>

                  {/* Chimney */}
                  <rect x="150" y="40" width="12" height="35" fill="#C2185B"/>
                  <rect x="150" y="38" width="12" height="4" fill="#A81860"/>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="bg-gradient-to-b from-pink-50 to-white py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-pink-900 text-center mb-12">
            Fitur Utama
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div className="bg-gradient-to-br from-pink-100 to-pink-50 rounded-xl p-6 border-2 border-pink-300 shadow-lg shadow-pink-100">
              <div className="w-12 h-12 rounded-lg bg-pink-300 text-pink-700 flex items-center justify-center mb-4">
                <Home size={24} />
              </div>
              <h3 className="text-lg font-semibold text-pink-900 mb-2">
                Kelola Kamar
              </h3>
              <p className="text-pink-700">
                Lihat informasi kamar Anda, fasilitas, dan status sewa dengan detail.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-gradient-to-br from-pink-100 to-pink-50 rounded-xl p-6 border-2 border-pink-300 shadow-lg shadow-pink-100">
              <div className="w-12 h-12 rounded-lg bg-pink-300 text-pink-700 flex items-center justify-center mb-4">
                <TrendingUp size={24} />
              </div>
              <h3 className="text-lg font-semibold text-pink-900 mb-2">
                Tagihan Transparan
              </h3>
              <p className="text-pink-700">
                Pantau tagihan sewa bulanan dan riwayat pembayaran Anda dengan mudah.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-gradient-to-br from-pink-100 to-pink-50 rounded-xl p-6 border-2 border-pink-300 shadow-lg shadow-pink-100">
              <div className="w-12 h-12 rounded-lg bg-pink-300 text-pink-700 flex items-center justify-center mb-4">
                <Zap size={24} />
              </div>
              <h3 className="text-lg font-semibold text-pink-900 mb-2">
                Lapor Masalah
              </h3>
              <p className="text-pink-700">
                Laporkan kerusakan atau masalah kamar langsung ke pemilik kos.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="bg-white py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-pink-900 text-center mb-12">
            Mengapa Memilih Kami?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-12 w-12 rounded-md bg-pink-600 text-white">
                  <Users size={20} />
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-pink-900">Komunitas Terpercaya</h3>
                <p className="text-pink-700 mt-2">Bergabung dengan ribuan penghuni kosan yang puas dan percaya pada layanan kami.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-12 w-12 rounded-md bg-pink-600 text-white">
                  <Shield size={20} />
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-pink-900">Aman & Terlindungi</h3>
                <p className="text-pink-700 mt-2">Data pribadi dan transaksi Anda dilindungi dengan enkripsi tingkat enterprise.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-12 w-12 rounded-md bg-pink-600 text-white">
                  <Zap size={20} />
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-pink-900">Proses Cepat</h3>
                <p className="text-pink-700 mt-2">Pesan kamar dalam hitungan menit tanpa perlu datang langsung ke kos.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-12 w-12 rounded-md bg-pink-600 text-white">
                  <Clock size={20} />
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-pink-900">Dukungan 24/7</h3>
                <p className="text-pink-700 mt-2">Tim kami siap membantu Anda kapan saja jika ada pertanyaan atau masalah.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-pink-600 to-pink-700 py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Siap untuk mulai?
          </h2>
          <p className="text-lg text-pink-100 mb-8 max-w-2xl mx-auto">
            Pesan kamar Kosan H. Dadang sekarang dan mulai tinggal dengan nyaman.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/pesan-kamar"
              className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-lg bg-white text-pink-600 hover:bg-pink-50 font-semibold transition shadow-lg"
            >
              Order Kamar Sekarang
              <ArrowRight size={18} />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center px-8 py-3 rounded-lg border-2 border-white text-white hover:bg-pink-500 font-semibold transition"
            >
              Login Ke Akun
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-pink-900 text-pink-100 py-8">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h4 className="text-white font-semibold mb-3">Tentang Kami</h4>
              <p className="text-pink-200 text-sm">Kosan H. Dadang adalah platform manajemen kosan terpercaya untuk kemudahan hidup Anda.</p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-3">Hubungi Kami</h4>
              <p className="text-pink-200 text-sm">Telepon: 085123456789</p>
              <p className="text-pink-200 text-sm">Email: info@kosanhDadang.com</p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-3">Ikuti Kami</h4>
              <p className="text-pink-200 text-sm">Instagram: @kosanhdadang</p>
              <p className="text-pink-200 text-sm">Facebook: Kosan H. Dadang</p>
            </div>
          </div>
          <div className="border-t border-pink-800 pt-8 text-center">
            <p className="text-pink-200">© 2026 Kosan H. Dadang. Semua hak dilindungi.</p>
          </div>
        </div>
      </footer>
    </main>
  );
}