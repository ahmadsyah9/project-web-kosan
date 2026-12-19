import { ArrowUpRight, CalendarDays, CreditCard } from "lucide-react";
import { Link } from "react-router-dom";
import {
  formatCurrency,
  selectCurrentLease,
  selectCurrentRoom,
  selectDisplayName,
  useKosanStore,
} from "../../lib/kosanStore";

interface KamarSayaProps {
  accountId: string | number;
}

export default function KamarSaya({ accountId }: KamarSayaProps) {
  const store = useKosanStore();
  const lease = selectCurrentLease(store, accountId);
  const room = selectCurrentRoom(store, accountId);
  const name = selectDisplayName(store, accountId);

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
          <p className="text-xs font-semibold text-pink-500 uppercase tracking-wide mb-2">
            Tempat tinggal
          </p>
          <h1 className="text-3xl md:text-4xl font-semibold text-gray-900">
            Kamar saya
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Detail kamar dan informasi sewa Anda.
          </p>
        </header>

        {lease && room ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Detail kamar */}
            <section className="lg:col-span-2 bg-white border border-pink-200 rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                <h2 className="font-semibold text-gray-900">
                  Detail Kamar No. {room.number}
                </h2>
                <span className="bg-pink-100 text-pink-700 text-xs font-semibold px-3 py-1 rounded-full">
                  Terisi
                </span>
              </div>

              <div className="p-5">
                <div className="bg-pink-50 rounded-lg py-8 text-center mb-5">
                  <div className="text-6xl font-extrabold text-pink-600 tracking-tight">
                    {room.number}
                  </div>
                  <div className="text-xs text-gray-500 mt-2">Nomor Kamar</div>
                </div>

                <dl className="text-sm divide-y divide-gray-100">
                  <div className="flex py-3">
                    <dt className="w-40 text-gray-500">Status Kamar</dt>
                    <dd className="text-pink-600 font-medium">Terisi</dd>
                  </div>
                  <div className="flex py-3">
                    <dt className="w-40 text-gray-500">Harga Sewa</dt>
                    <dd className="text-gray-800">
                      {formatCurrency(room.priceMonthly)} / bulan
                    </dd>
                  </div>
                  <div className="flex py-3">
                    <dt className="w-40 text-gray-500">Penyewa</dt>
                    <dd className="text-gray-800">{name}</dd>
                  </div>
                  <div className="flex py-3">
                    <dt className="w-40 text-gray-500">Fasilitas</dt>
                    <dd className="text-gray-800">{room.facilities.join(", ")}</dd>
                  </div>
                </dl>
              </div>
            </section>

            {/* Info sewa */}
            <aside className="bg-white border border-pink-200 rounded-xl p-5 h-fit">
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                <CalendarDays size={15} className="text-pink-500" /> Informasi sewa
              </div>
              <strong className="text-lg text-gray-900">Aktif</strong>
              <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                Sewa berlaku sampai {lease.coveredUntil}. Tagihan berikutnya
                tersedia pada {lease.nextDueAt}.
              </p>
              <Link
                to="/tagihan"
                className="inline-flex items-center gap-1 text-sm font-medium text-pink-600 hover:text-pink-700 mt-4"
              >
                Lihat tagihan <ArrowUpRight size={14} />
              </Link>
            </aside>
          </div>
        ) : (
          <div className="bg-white border border-dashed border-pink-300 rounded-xl p-10 text-center max-w-xl mx-auto">
            <div className="w-12 h-12 mx-auto rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center mb-3">
              <CreditCard size={24} />
            </div>
            <strong className="text-gray-900 block">Belum memiliki kamar</strong>
            <p className="text-sm text-gray-600 mt-1">
              Pilih kamar yang tersedia untuk mulai tinggal di Kosan H. Dadang.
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