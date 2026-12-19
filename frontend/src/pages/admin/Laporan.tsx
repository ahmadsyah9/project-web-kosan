import { Download } from "lucide-react";
import { formatCurrency, useKosanStore } from "../../lib/kosanStore";
import PageHeader from "./components/PageHeader";

export default function Laporan() {
  const store = useKosanStore();
  const paid = store.payments.filter(
    (payment) => payment.status === "confirmed"
  );
  const occupied = store.rooms.filter(
    (room) => room.status === "occupied"
  ).length;
  const occupancy = store.rooms.length
    ? Math.round((occupied / store.rooms.length) * 100)
    : 0;

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <PageHeader
          title="Laporan"
          subtitle="Ringkasan keuangan dan hunian kos."
        >
          <button className="bg-pink-600 hover:bg-pink-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors self-start md:self-auto">
            <Download size={16} /> Unduh laporan
          </button>
        </PageHeader>

        <section className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white border border-gray-200 rounded-lg p-5">
            <div className="text-sm text-gray-500">Total pemasukan</div>
            <strong className="text-2xl text-gray-900 block mt-2">
              {formatCurrency(paid.reduce((s, p) => s + p.amount, 0))}
            </strong>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-5">
            <div className="text-sm text-gray-500">Pembayaran sukses</div>
            <strong className="text-2xl text-gray-900 block mt-2">{paid.length}</strong>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-5">
            <div className="text-sm text-gray-500">Belum ada pembayaran</div>
            <strong className="text-2xl text-gray-900 block mt-2">
              {Math.max(0, store.profiles.length - paid.length)}
            </strong>
          </div>
        </section>

        <section className="bg-white border border-gray-200 rounded-lg p-5 md:p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-medium text-gray-900">Tingkat hunian</h2>
            <strong className="text-2xl text-pink-600">{occupancy}%</strong>
          </div>
          <div className="w-full bg-pink-100 rounded-full h-2.5 overflow-hidden mb-5">
            <div
              className="bg-pink-600 h-full rounded-full transition-all"
              style={{ width: `${occupancy}%` }}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <div className="flex sm:flex-col justify-between sm:justify-start">
              <span className="text-gray-500">Total kamar</span>
              <strong className="text-gray-900 sm:mt-1">{store.rooms.length} kamar</strong>
            </div>
            <div className="flex sm:flex-col justify-between sm:justify-start">
              <span className="text-gray-500">Terisi</span>
              <strong className="text-pink-600 sm:mt-1">{occupied} kamar</strong>
            </div>
            <div className="flex sm:flex-col justify-between sm:justify-start">
              <span className="text-gray-500">Kosong</span>
              <strong className="text-green-600 sm:mt-1">
                {store.rooms.length - occupied} kamar
              </strong>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}