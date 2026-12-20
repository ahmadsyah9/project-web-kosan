import { ArrowRight, Home, Shield, Clock } from "lucide-react";
import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-50 to-white">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-lg text-gray-900">
            <span className="text-pink-600">Kosan</span> H. Dadang
          </div>
          <Link
            to="/login"
            className="px-4 py-2 rounded-lg bg-pink-600 hover:bg-pink-700 text-white font-medium transition"
          >
            Login
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          {/* Left: Content */}
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Kosan H. Dadang
            </h1>
            <p className="text-lg text-gray-600 mb-6 leading-relaxed">
              Tempat tinggal nyaman dengan fasilitas lengkap. Kelola sewa, tagihan, dan kamar Anda dengan mudah melalui aplikasi kami.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                to="/pesan-kamar"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-pink-600 hover:bg-pink-700 text-white font-semibold transition"
              >
                Order Kamar
                <ArrowRight size={18} />
              </Link>
              <a
                href="#features"
                className="inline-flex items-center justify-center px-6 py-3 rounded-lg border border-pink-600 text-pink-600 hover:bg-pink-50 font-semibold transition"
              >
                Pelajari Lebih Lanjut
              </a>
            </div>
            <p className="text-sm text-gray-500 mt-6">
              Sudah punya akun? <Link to="/login" className="text-pink-600 font-medium hover:underline">Login di sini</Link>
            </p>
          </div>

          {/* Right: Illustration */}
          <div className="hidden md:flex items-center justify-center">
            <div className="w-64 h-64 rounded-full bg-gradient-to-br from-pink-100 to-pink-200 flex items-center justify-center">
              <Home size={120} className="text-pink-600 opacity-30" />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="bg-white py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 text-center mb-12">
            Fitur Utama
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div className="bg-gradient-to-br from-pink-50 to-pink-100 rounded-xl p-6 border border-pink-200">
              <div className="w-12 h-12 rounded-lg bg-pink-200 text-pink-600 flex items-center justify-center mb-4">
                <Home size={24} />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Kelola Kamar
              </h3>
              <p className="text-gray-600">
                Lihat informasi kamar Anda, fasilitas, dan status sewa dengan detail.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
              <div className="w-12 h-12 rounded-lg bg-blue-200 text-blue-600 flex items-center justify-center mb-4">
                <Clock size={24} />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Tagihan Transparan
              </h3>
              <p className="text-gray-600">
                Pantau tagihan sewa bulanan dan riwayat pembayaran Anda dengan mudah.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200">
              <div className="w-12 h-12 rounded-lg bg-green-200 text-green-600 flex items-center justify-center mb-4">
                <Shield size={24} />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Lapor Masalah
              </h3>
              <p className="text-gray-600">
                Laporkan kerusakan atau masalah kamar langsung ke pemilik kos.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-24">
        <div className="bg-gradient-to-r from-pink-600 to-pink-700 rounded-xl p-8 md:p-12 text-center text-white">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Siap untuk mulai?
          </h2>
          <p className="text-lg opacity-90 mb-6 max-w-2xl mx-auto">
            Pesan kamar Kosan H. Dadang sekarang dan mulai tinggal dengan nyaman.
          </p>
          <Link
            to="/pesan-kamar"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white text-pink-600 hover:bg-gray-100 font-semibold transition"
          >
            Order Kamar Sekarang
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-8">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 text-center">
          <p className="mb-2">© 2026 Kosan H. Dadang. Semua hak dilindungi.</p>
          <p className="text-sm">
            Hubungi: <span className="text-pink-400">085123456789</span>
          </p>
        </div>
      </footer>
    </main>
  );
}