import { Plus } from "lucide-react";
import { formatCurrency, selectAdminPayments, useKosanStore } from "../../lib/kosanStore";
import PageHeader from "./components/PageHeader";
import Status from "./components/Status";

export default function Pembayaran() {
  const store = useKosanStore();
  const rows = selectAdminPayments(store);
  const total = store.payments
    .filter((payment) => payment.status === "confirmed")
    .reduce((sum, payment) => sum + payment.amount, 0);

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <PageHeader
          title="Pembayaran"
          subtitle="Rekap dan kelola pembayaran sewa penyewa."
        >
          <button className="bg-pink-600 hover:bg-pink-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors self-start md:self-auto">
            <Plus size={16} /> Catat pembayaran
          </button>
        </PageHeader>

        <section className="mb-6 bg-pink-50 border border-pink-200 rounded-lg p-6 flex flex-col md:flex-row md:justify-between md:items-center">
          <div>
            <div className="text-sm text-gray-600">Total pembayaran tercatat</div>
            <strong className="text-3xl text-gray-900 block mt-1">
              {formatCurrency(total)}
            </strong>
          </div>
          <span className="text-xs text-gray-500 mt-3 md:mt-0">
            {rows.length} catatan pembayaran
          </span>
        </section>

        <section className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm whitespace-nowrap">
              <thead className="bg-pink-50 border-b border-pink-100">
                <tr>
                  <th className="text-left px-5 py-3 text-pink-700 font-semibold text-xs uppercase">Nama penyewa</th>
                  <th className="text-left px-5 py-3 text-pink-700 font-semibold text-xs uppercase">Tanggal</th>
                  <th className="text-left px-5 py-3 text-pink-700 font-semibold text-xs uppercase hidden md:table-cell">Jenis bayar</th>
                  <th className="text-left px-5 py-3 text-pink-700 font-semibold text-xs uppercase">Jumlah</th>
                  <th className="text-left px-5 py-3 text-pink-700 font-semibold text-xs uppercase">Status</th>
                  <th className="text-left px-5 py-3 text-pink-700 font-semibold text-xs uppercase">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr
                    key={`${row.name}-${index}`}
                    className="border-b border-gray-100 last:border-0 hover:bg-gray-50"
                  >
                    <td className="px-5 py-3 font-medium text-gray-900">{row.name}</td>
                    <td className="px-5 py-3 text-gray-700">{row.date}</td>
                    <td className="px-5 py-3 text-gray-700 hidden md:table-cell">{row.type}</td>
                    <td className="px-5 py-3 text-gray-700">{row.amount}</td>
                    <td className="px-5 py-3">
                      <Status>{row.status}</Status>
                    </td>
                    <td className="px-5 py-3">
                      <button className="text-pink-600 hover:text-pink-700 font-medium text-sm">
                        {row.action}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!rows.length && (
            <p className="text-center py-8 text-gray-500 text-sm">
              Belum ada pembayaran tercatat.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}