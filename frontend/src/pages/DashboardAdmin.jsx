import {
  ArrowDownRight,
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
} from "../lib/kosanStore";

function Status({ children }) {
  return (
    <span
      className={`status-pill ${children.toLowerCase().replaceAll(" ", "-")}`}
    >
      {children}
    </span>
  );
}
function SummaryTable({ title, rows, kind }) {
  return (
    <section className="data-panel">
      <div className="panel-heading">
        <h2>{title}</h2>
        <span className="panel-caption"></span>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              {kind === "tenant" ? (
                <>
                  <th>Nama</th>
                  <th>Kamar</th>
                  <th>Status</th>
                </>
              ) : (
                <>
                  <th>Nama</th>
                  <th>Jumlah</th>
                  <th>Status</th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, 5).map((row, index) => (
              <tr key={`${row.name}-${index}`}>
                <td className="cell-strong">{row.name}</td>
                {kind === "tenant" ? (
                  <td>{row.room === "-" ? "-" : `Kamar ${row.room}`}</td>
                ) : (
                  <td>{row.amount}</td>
                )}
                <td>
                  <Status>{row.status}</Status>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && <p className="empty-state">Belum ada data.</p>}
    </section>
  );
}
export default function DashboardAdmin() {
  const store = useKosanStore();
  const tenants = selectAdminTenants(store);
  const payments = selectAdminPayments(store);
  const occupied = store.rooms.filter(
    (room) => room.status === "occupied",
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
      tone: "rose",
    },
    {
      label: "Kamar terisi",
      value: String(occupied),
      note: `${store.rooms.length - occupied} kamar kosong`,
      icon: UsersRound,
      tone: "green",
    },
    {
      label: "Pendapatan tercatat",
      value: formatCurrency(income),
      note: `${store.payments.length} pembayaran`,
      icon: CircleDollarSign,
      tone: "rose",
    },
    {
      label: "Belum lunas",
      value: String(
        store.invoices.filter((invoice) => invoice.status !== "paid").length,
      ),
      note: "Tagihan menunggu",
      icon: Clock3,
      tone: "amber",
    },
  ];
  return (
    <main className="page-wrap admin-dashboard">
      <section className="welcome-row">
        <div>
          <p className="eyebrow">Ringkasan pengelolaan kos</p>
          <h1>Selamat datang, Pak Dadang</h1>
          {/* <p className="page-subtitle">
            Data di bawah ini mengikuti store frontend demo.
          </p> */}
        </div>
        <Link to="/admin/laporan" className="text-link">
          Lihat laporan bulanan <ArrowUpRight size={15} />
        </Link>
      </section>
      <section className="stats-grid" aria-label="Ringkasan kos">
        <div className="stats-note">
          <span className="note-kicker">Kondisi kos</span>
          <strong>Semua terpantau.</strong>
          <span className="note-copy">
            Ada {store.rooms.length - occupied} kamar yang siap ditempati.
          </span>
          {/* <span className="note-mark">HD</span> */}
        </div>
        {stats.map(({ label, value, note, icon: Icon, tone }, index) => (
          <article className={`stat-card stat-${tone}`} key={label}>
            <div className="stat-top">
              <span>{label}</span>
              <Icon size={17} strokeWidth={1.8} />
            </div>
            <strong>{value}</strong>
            <div className="stat-note">
              {index === 1 ? (
                <ArrowDownRight size={14} />
              ) : (
                <ArrowUpRight size={14} />
              )}{" "}
              {note}
            </div>
          </article>
        ))}
      </section>
      <section className="dashboard-tables">
        <SummaryTable title="Penyewa berprofil" rows={tenants} kind="tenant" />
        <SummaryTable
          title="Status pembayaran"
          rows={payments}
          kind="payment"
        />
      </section>
      <footer className="page-foot">
        <span>Ruang pengelolaan</span>
        <span>
          Kosan H. Dadang
        </span>
      </footer>
    </main>
  );
}
