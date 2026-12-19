import { Clock3, FileCheck2, Upload } from "lucide-react";
import {
  formatCurrency,
  selectTenantHistory,
  useKosanStore,
} from "../../lib/kosanStore";

interface RiwayatPembayaranProps {
  accountId: string | number;
}

export default function RiwayatPembayaran({ accountId }: RiwayatPembayaranProps) {
  const store = useKosanStore();
  const history = selectTenantHistory(store, accountId);
  const total = history.reduce(
    (sum, payment) => sum + Number(payment.amount || 0),
    0
  );

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
          <p className="text-xs font-semibold text-pink-500 uppercase tracking-wide mb-2">
            Catatan transaksi
          </p>
          <h1 className="text-3xl md:text-4xl font-semibold text-gray-900">
            Riwayat Pembayaran
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Rekap pembayaran sewa yang sudah Anda lakukan.
          </p>
        </header>

        {history.length ? (
          <>
            <section className="bg-white border border-pink-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm whitespace-nowrap">
                  <thead className="bg-pink-50 border-b border-pink-100">
                    <tr>
                      <th className="text-left px-5 py-3 text-pink-700 font-semibold text-xs uppercase">Bulan</th>
                      <th className="text-left px-5 py-3 text-pink-700 font-semibold text-xs uppercase">Tanggal Bayar</th>
                      <th className="text-left px-5 py-3 text-pink-700 font-semibold text-xs uppercase hidden sm:table-cell">Jenis</th>
                      <th className="text-left px-5 py-3 text-pink-700 font-semibold text-xs uppercase">Jumlah</th>
                      <th className="text-left px-5 py-3 text-pink-700 font-semibold text-xs uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((payment) => (
                      <tr
                        key={payment.id}
                        className="border-b border-gray-100 last:border-0 hover:bg-gray-50"
                      >
                        <td className="px-5 py-3 font-medium text-gray-900">
                          {payment.invoice?.periodStart || "-"}
                        </td>
                        <td className="px-5 py-3 text-gray-700">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock3 size={13} className="text-gray-400" />
                            {payment.paidAt}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-gray-700 hidden sm:table-cell">
                          {payment.termMonths} bulan
                        </td>
                        <td className="px-5 py-3 text-gray-700">
                          {formatCurrency(payment.amount)}
                        </td>
                        <td className="px-5 py-3">
                          <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                            <FileCheck2 size={12} /> Lunas
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="mt-5 bg-white border border-pink-200 rounded-xl p-5 flex items-center justify-between max-w-sm">
              <div>
                <span className="text-sm text-gray-600">
                  Total pembayaran tercatat
                </span>
                <strong className="text-2xl font-bold text-pink-600 block mt-1">
                  {formatCurrency(total)}
                </strong>
              </div>
              <span className="w-10 h-10 rounded-lg bg-pink-50 text-pink-600 flex items-center justify-center">
                <Upload size={18} />
              </span>
            </section>
          </>
        ) : (
          <div className="bg-white border border-dashed border-pink-300 rounded-xl p-10 text-center max-w-xl mx-auto">
            <div className="w-12 h-12 mx-auto rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center mb-3">
              <FileCheck2 size={24} />
            </div>
            <strong className="text-gray-900 block">
              Belum ada riwayat pembayaran
            </strong>
            <p className="text-sm text-gray-600 mt-1">
              Riwayat akan terisi setelah Anda menyelesaikan pemesanan kamar.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}