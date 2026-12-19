import { Clock3, CreditCard, ReceiptText } from "lucide-react";
import { Link } from "react-router-dom";
import {
  formatCurrency,
  selectCurrentInvoice,
  selectCurrentLease,
  selectCurrentRoom,
  selectDisplayName,
  useKosanStore,
} from "../../lib/kosanStore";

interface TagihanProps {
  accountId: string | number;
}

export default function Tagihan({ accountId }: TagihanProps) {
  const store = useKosanStore();
  const lease = selectCurrentLease(store, accountId);
  const room = selectCurrentRoom(store, accountId);
  const invoice = selectCurrentInvoice(store, accountId);
  const name = selectDisplayName(store, accountId);

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
          <p className="text-xs font-semibold text-pink-500 uppercase tracking-wide mb-2">
            Pembayaran sewa
          </p>
          <h1 className="text-3xl md:text-4xl font-semibold text-gray-900">Tagihan</h1>
          <p className="text-sm text-gray-600 mt-1">
            Lihat tagihan dan status pembayaran sewa Anda.
          </p>
        </header>

        {invoice && lease && room ? (
          <>
            <div className="flex items-start gap-3 bg-pink-50 border border-pink-200 rounded-lg px-4 py-3 mb-5">
              <span className="text-pink-600 mt-0.5">
                <ReceiptText size={18} />
              </span>
              <p className="text-sm text-gray-700">
                Tagihan berikutnya jatuh tempo pada {invoice.dueAt}. Pembayaran
                untuk periode sebelumnya sudah tercatat.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <section className="lg:col-span-2 bg-white border border-pink-200 rounded-xl p-5">
                <div className="flex items-start justify-between pb-4 border-b border-gray-100">
                  <div>
                    <p className="text-xs font-semibold text-pink-500 uppercase">
                      Periode {invoice.periodStart} – {invoice.periodEnd}
                    </p>
                    <h2 className="text-lg font-semibold text-gray-900 mt-1">
                      Tagihan berikutnya
                    </h2>
                  </div>
                  <span className="bg-amber-100 text-amber-700 text-xs font-semibold px-3 py-1 rounded-full">
                    Menunggu
                  </span>
                </div>

                <dl className="text-sm divide-y divide-gray-100">
                  <div className="flex py-3">
                    <dt className="w-40 text-gray-500">Nama penyewa</dt>
                    <dd className="text-gray-800">{name}</dd>
                  </div>
                  <div className="flex py-3">
                    <dt className="w-40 text-gray-500">Nomor kamar</dt>
                    <dd className="text-gray-800">Kamar No. {room.number}</dd>
                  </div>
                  <div className="flex py-3">
                    <dt className="w-40 text-gray-500">Jenis bayar</dt>
                    <dd className="text-gray-800">Bulanan</dd>
                  </div>
                  <div className="flex py-3">
                    <dt className="w-40 text-gray-500">Jatuh tempo</dt>
                    <dd className="text-gray-800">{invoice.dueAt}</dd>
                  </div>
                </dl>

                <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-2">
                  <span className="text-sm text-gray-500">Jumlah tagihan</span>
                  <strong className="text-xl font-bold text-pink-600">
                    {formatCurrency(invoice.amount)}
                  </strong>
                </div>

                <div className="flex items-center gap-2 text-xs text-amber-700 mt-4">
                  <Clock3 size={15} /> Menunggu pembayaran periode berikutnya
                </div>
              </section>

              <aside className="bg-white border border-pink-200 rounded-xl p-5 h-fit">
                <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                  <CreditCard size={15} className="text-pink-500" /> Metode pembayaran
                </div>
                <h2 className="font-semibold text-gray-900">Transfer bank / tunai</h2>
                <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                  Untuk pembayaran berikutnya, transfer atau bayar langsung ke
                  pemilik kos.
                </p>
                <span className="block text-xs text-gray-500 pt-3 mt-3 border-t border-gray-100">
                  Ini adalah tampilan demo frontend.
                </span>
              </aside>
            </div>
          </>
        ) : (
          <div className="bg-white border border-dashed border-pink-300 rounded-xl p-10 text-center max-w-xl mx-auto">
            <div className="w-12 h-12 mx-auto rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center mb-3">
              <ReceiptText size={24} />
            </div>
            <strong className="text-gray-900 block">Belum ada tagihan</strong>
            <p className="text-sm text-gray-600 mt-1">
              Tagihan akan muncul setelah Anda memilih kamar dan menyelesaikan pemesanan.
            </p>
            <Link
              to="/pesan-kamar"
              className="inline-flex items-center gap-1 mt-4 bg-pink-600 hover:bg-pink-700 text-white text-sm font-medium px-4 py-2 rounded-lg"
            >
              Pesan kamar sekarang
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}