import {
  ArrowUpRight,
  BedDouble,
  CircleDollarSign,
  Clock3,
  UsersRound,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  formatCurrency,
  selectAdminPayments,
  selectAdminTenants,
  useKosanStore,
} from "../../lib/kosanStore";
import StatCard from "./components/StatCard";
import SummaryTable from "./components/SummaryTable";

export default function DashboardAdmin() {
  const store = useKosanStore();
  const tenants = selectAdminTenants(store);
  const payments = selectAdminPayments(store);
  const occupied = store.rooms.filter(
    (room) => room.status === "occupied"
  ).length;
  const income = store.payments
    .filter((payment) => payment.status === "confirmed")
    .reduce((sum, payment) => sum + payment.amount, 0);

  const stats = [
    {
      label: "Total kamar",
      value: String(store.rooms.length),
      note: "Kapasitas kos",
      icon: BedDouble,
    },
    {
      label: "Kamar terisi",
      value: String(occupied),
      note: `${store.rooms.length - occupied} kamar kosong`,
      icon: UsersRound,
    },
    {
      label: "Pendapatan tercatat",
      value: formatCurrency(income),
      note: `${store.payments.length} pembayaran`,
      icon: CircleDollarSign,
    },
    {
      label: "Belum lunas",
      value: String(
        store.invoices.filter((invoice) => invoice.status !== "paid").length
      ),
      note: "Tagihan menunggu",
      icon: Clock3,
    },
  ];

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Welcome section */}
        <section className="mb-8 flex flex-col md:flex-row md:justify-between md:items-baseline gap-4">
          <div className="flex-1">
            <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
              Ringkasan pengelolaan kos
            </p>
            <h1 className="text-3xl md:text-4xl font-semibold text-gray-900 mb-1">
              Selamat datang, Pak Dadang
            </h1>
          </div>
          <Link
            to="/admin/laporan"
            className="text-pink-600 hover:text-pink-700 font-medium text-sm flex items-center gap-1 whitespace-nowrap"
          >
            Lihat laporan bulanan <ArrowUpRight size={15} />
          </Link>
        </section>

        {/* Stats grid */}
        <section className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Kondisi kos note */}
            <div className="bg-white border border-gray-200 rounded-lg p-4 flex flex-col gap-2">
              <span className="text-xs font-semibold text-gray-600">
                Kondisi kos
              </span>
              <strong className="text-lg text-gray-900">Semua terpantau.</strong>
              <span className="text-sm text-gray-600">
                Ada {store.rooms.length - occupied} kamar siap ditempati.
              </span>
            </div>

            {/* Stat cards */}
            {stats.map(({ label, value, note, icon }, index) => (
              <StatCard
                key={label}
                label={label}
                value={value}
                note={note}
                icon={icon}
                index={index}
              />
            ))}
          </div>
        </section>

        {/* Tables section */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <SummaryTable
            title="Penyewa berprofil"
            rows={tenants}
            kind="tenant"
          />
          <SummaryTable
            title="Status pembayaran"
            rows={payments}
            kind="payment"
          />
        </section>

        {/* Footer */}
        <footer className="border-t border-gray-200 pt-6 flex flex-col md:flex-row md:justify-between items-center gap-4 text-sm text-gray-600">
          <span>Ruang pengelolaan</span>
          <span>Kosan H. Dadang</span>
        </footer>
      </div>
    </main>
  );
}