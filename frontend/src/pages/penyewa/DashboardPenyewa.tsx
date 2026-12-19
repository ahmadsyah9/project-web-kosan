import { ArrowUpRight, Home, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";
import {
  formatCurrency,
  selectCurrentInvoice,
  selectCurrentLease,
  selectCurrentRoom,
  selectDisplayName,
  useKosanStore,
} from "../../lib/kosanStore";

interface DashboardPenyewaProps {
  accountId: string | number;
}

export default function DashboardPenyewa({ accountId }: DashboardPenyewaProps) {
  const store = useKosanStore();
  const lease = selectCurrentLease(store, accountId);
  const room = selectCurrentRoom(store, accountId);
  const invoice = selectCurrentInvoice(store, accountId);
  const name = selectDisplayName(store, accountId);

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <header className="mb-8">
          <p className="text-xs font-semibold text-pink-500 uppercase tracking-wide mb-2">
            Selamat datang
          </p>
          <h1 className="text-3xl md:text-4xl font-semibold text-gray-900">
            Halo, {name || "Penyewa"}
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Kelola kamar, tagihan, dan profil Anda di sini.
          </p>
        </header>

        {lease && room && invoice ? (
          <>
            <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 mb-6">
              <span className="text-amber-600 mt-0.5">
                <AlertCircle size={18} />
              </span>
              <p className="text-sm text-amber-700">
                Tagihan berikutnya jatuh tempo pada <strong>{invoice.dueAt}</strong>. Pastikan
                pembayaran dilakukan tepat waktu.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-white border border-pink-200 rounded-xl p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-semibold text-pink-500 uppercase mb-1">
                      Kamar sewa
                    </p>
                    <h3 className="text-2xl font-bold text-gray-900">
                      {room.number}
                    </h3>
                    <p className="text-xs text-gray-600 mt-2">
                      {room.facilities.slice(0, 2).join(", ")}
                    </p>
                  </div>
                  <span className="w-10 h-10 rounded-lg bg-pink-100 text-pink-600 flex items-center justify-center flex-shrink-0">
                    <Home size={18} />
                  </span>
                </div>
              </div>

              <div className="bg-white border border-pink-200 rounded-xl p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-semibold text-pink-500 uppercase mb-1">
                      Sewa per bulan
                    </p>
                    <h3 className="text-2xl font-bold text-gray-900">
                      {formatCurrency(room.priceMonthly)}
                    </h3>
                    <p className="text-xs text-gray-600 mt-2">Dibayar bulanan</p>
                  </div>
                  <span className="w-10 h-10 rounded-lg bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0">
                    💵
                  </span>
                </div>
              </div>

              <div className="bg-white border border-pink-200 rounded-xl p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-semibold text-pink-500 uppercase mb-1">
                      Status sewa
                    </p>
                    <h3 className="text-2xl font-bold text-gray-900">Aktif</h3>
                    <p className="text-xs text-gray-600 mt-2">
                      Hingga {lease.coveredUntil}
                    </p>
                  </div>
                  <span className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
                    ✓
                  </span>
                </div>
              </div>
            </div>

            <section className="bg-white border border-pink-200 rounded-xl p-5">
              <h2 className="font-semibold text-gray-900 mb-4">Akses cepat</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Link
                  to="/kamar-saya"
                  className="flex items-center justify-between p-3 bg-pink-50 hover:bg-pink-100 rounded-lg transition"
                >
                  <span className="text-sm font-medium text-gray-900">
                    Lihat kamar saya
                  </span>
                  <ArrowUpRight size={14} className="text-pink-600" />
                </Link>
                <Link
                  to="/tagihan"
                  className="flex items-center justify-between p-3 bg-pink-50 hover:bg-pink-100 rounded-lg transition"
                >
                  <span className="text-sm font-medium text-gray-900">
                    Lihat tagihan
                  </span>
                  <ArrowUpRight size={14} className="text-pink-600" />
                </Link>
                <Link
                  to="/riwayat"
                  className="flex items-center justify-between p-3 bg-pink-50 hover:bg-pink-100 rounded-lg transition"
                >
                  <span className="text-sm font-medium text-gray-900">
                    Riwayat pembayaran
                  </span>
                  <ArrowUpRight size={14} className="text-pink-600" />
                </Link>
                <Link
                  to="/profil"
                  className="flex items-center justify-between p-3 bg-pink-50 hover:bg-pink-100 rounded-lg transition"
                >
                  <span className="text-sm font-medium text-gray-900">
                    Edit profil
                  </span>
                  <ArrowUpRight size={14} className="text-pink-600" />
                </Link>
              </div>
            </section>
          </>
        ) : (
          <div className="bg-white border border-dashed border-pink-300 rounded-xl p-10 text-center max-w-xl mx-auto">
            <div className="w-12 h-12 mx-auto rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center mb-3">
              <Home size={24} />
            </div>
            <strong className="text-gray-900 block">Belum memiliki kamar</strong>
            <p className="text-sm text-gray-600 mt-1">
              Mulai dengan memilih kamar yang tersedia di Kosan H. Dadang.
            </p>
            <Link
              to="/pesan-kamar"
              className="inline-flex items-center gap-1 mt-4 bg-pink-600 hover:bg-pink-700 text-white text-sm font-medium px-4 py-2 rounded-lg"
            >
              Pesan kamar sekarang <ArrowUpRight size={15} />
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}