import { useMemo, useState } from "react";
import { Download, LockKeyhole, Plus, Search } from "lucide-react";
import { useParams } from "react-router-dom";
import {
  formatCurrency,
  selectAdminPayments,
  selectAdminTenants,
  toggleRoom,
  useKosanStore,
} from "../lib/kosanStore";

const configs = {
  penyewa: {
    title: "Data penyewa",
    subtitle: "Kelola identitas dan kamar yang ditempati.",
  },
  kamar: {
    title: "Data kamar",
    subtitle: "Pantau ketersediaan kamar di seluruh area kos.",
  },
  pembayaran: {
    title: "Pembayaran",
    subtitle: "Rekap dan kelola pembayaran sewa penyewa.",
  },
  laporan: { title: "Laporan", subtitle: "Ringkasan keuangan dan hunian kos." },
};
function Status({ children }) {
  return (
    <span
      className={`status-pill ${children.toLowerCase().replaceAll(" ", "-")}`}
    >
      {children}
    </span>
  );
}
function PageHeader({ title, subtitle, children }) {
  return (
    <header className="section-header">
      <div>
        <p className="eyebrow">Pengelolaan kos</p>
        <h1>{title}</h1>
        <p className="page-subtitle">{subtitle}</p>
      </div>
      {children}
    </header>
  );
}
function TenantAdmin() {
  const store = useKosanStore();
  const [query, setQuery] = useState("");
  const rows = useMemo(
    () =>
      selectAdminTenants(store).filter((row) =>
        row.name.toLowerCase().includes(query.toLowerCase()),
      ),
    [store, query],
  );
  return (
    <>
      <PageHeader title="Data penyewa" subtitle={configs.penyewa.subtitle}>
        <button className="primary-button">
          <Plus size={16} /> Tambah penyewa
        </button>
      </PageHeader>
      <div className="toolbar">
        <label className="search-box">
          <Search size={16} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari nama penyewa"
            aria-label="Cari nama penyewa"
          />
        </label>
        <span className="result-count">{rows.length} penyewa berprofil</span>
      </div>
      <section className="data-panel">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>No.</th>
                <th>Nama</th>
                <th>No. HP</th>
                <th>No. KTP</th>
                <th>No. kamar</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.no}>
                  <td>{row.no}</td>
                  <td className="cell-strong">{row.name}</td>
                  <td>{row.phone}</td>
                  <td>{row.ktp}</td>
                  <td>{row.room === "-" ? "-" : `Kamar ${row.room}`}</td>
                  <td>
                    <Status>{row.status}</Status>
                  </td>
                  <td>
                    <button className="table-action">Detail</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!rows.length && (
          <p className="empty-state">Belum ada data penyewa yang cocok.</p>
        )}
      </section>
      {/* <p className="helper-note">
        Data penyewa diambil dari profil yang dibuat melalui alur pemesanan
        frontend.
      </p> */}
    </>
  );
}
function RoomAdmin() {
  const store = useKosanStore();
  const [error, setError] = useState("");
  const occupied = store.rooms.filter(
    (room) => room.status === "occupied",
  ).length;
  function handleToggle(roomId) {
    const result = toggleRoom(roomId);
    if (!result.ok) setError(result.message);
    else setError("");
  }
  return (
    <>
      <PageHeader
        title={configs.kamar.title}
        subtitle={configs.kamar.subtitle}
      />
      <section className="mini-stats">
        <article>
          <span>Total kamar</span>
          <strong>{store.rooms.length}</strong>
        </article>
        <article>
          <span>Terisi</span>
          <strong className="pink-text">{occupied}</strong>
        </article>
        <article>
          <span>Kosong</span>
          <strong className="green-text">
            {store.rooms.length - occupied}
          </strong>
        </article>
      </section>
      <section className="room-grid" aria-label="Daftar status kamar">
        {store.rooms.map((room) => (
          <button
            className={`room-card ${room.status === "occupied" ? "occupied" : "vacant"} ${room.leaseId ? "room-locked" : ""}`}
            key={room.id}
            type="button"
            disabled={Boolean(room.leaseId)}
            aria-pressed={room.status === "occupied"}
            aria-label={`Kamar ${room.number}, ${room.status === "occupied" ? "terisi" : "kosong"}${room.leaseId ? ", terkunci karena ada sewa aktif" : ". Klik untuk mengubah status."}`}
            onClick={() => handleToggle(room.id)}
          >
            <div className="room-number">{room.number}</div>
            <div className="room-status">
              {room.status === "occupied" ? "Terisi" : "Kosong"}
            </div>
            <p>
              {formatCurrency(room.priceMonthly)} <span>/ bulan</span>
            </p>
            <span className="room-toggle">
              {room.leaseId ? (
                <>
                  <LockKeyhole size={10} /> Terkunci
                </>
              ) : (
                "Ubah status"
              )}
            </span>
          </button>
        ))}
      </section>
      {error && <p className="form-error">{error}</p>}
      {/* <p className="helper-note">
        Klik kamar tanpa sewa aktif untuk mengubah ketersediaan. Kamar yang
        sudah dipesan akan terkunci.
      </p> */}
    </>
  );
}
function PaymentAdmin() {
  const store = useKosanStore();
  const rows = selectAdminPayments(store);
  const total = store.payments
    .filter((payment) => payment.status === "confirmed")
    .reduce((sum, payment) => sum + payment.amount, 0);
  return (
    <>
      <PageHeader
        title={configs.pembayaran.title}
        subtitle={configs.pembayaran.subtitle}
      >
        <button className="primary-button">
          <Plus size={16} /> Catat pembayaran
        </button>
      </PageHeader>
      <section className="income-banner">
        <div>
          <span>Total pembayaran tercatat</span>
          <strong>{formatCurrency(total)}</strong>
        </div>
        <span className="income-period">Store demo</span>
      </section>
      <div className="toolbar">
        <span className="result-count">{rows.length} catatan pembayaran</span>
      </div>
      <section className="data-panel">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Nama penyewa</th>
                <th>Tanggal</th>
                <th>Jenis bayar</th>
                <th>Jumlah</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={`${row.name}-${index}`}>
                  <td className="cell-strong">{row.name}</td>
                  <td>{row.date}</td>
                  <td>{row.type}</td>
                  <td>{row.amount}</td>
                  <td>
                    <Status>{row.status}</Status>
                  </td>
                  <td>
                    <button className="table-action">{row.action}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!rows.length && (
          <p className="empty-state">Belum ada pembayaran tercatat.</p>
        )}
      </section>
    </>
  );
}
function ReportAdmin() {
  const store = useKosanStore();
  const paid = store.payments.filter(
    (payment) => payment.status === "confirmed",
  );
  const occupied = store.rooms.filter(
    (room) => room.status === "occupied",
  ).length;
  const occupancy = store.rooms.length
    ? Math.round((occupied / store.rooms.length) * 100)
    : 0;
  return (
    <>
      <PageHeader
        title={configs.laporan.title}
        subtitle={configs.laporan.subtitle}
      >
        <button className="secondary-button">
          <Download size={15} /> Unduh laporan
        </button>
      </PageHeader>
      <section className="data-panel report-panel">
        <div className="panel-heading">
          <h2>Ringkasan transaksi</h2>
          {/* <span className="panel-caption">Data store demo</span> */}
        </div>
        <div className="report-summary-grid">
          <div>
            <span>Total pemasukan</span>
            <strong>
              {formatCurrency(
                paid.reduce((sum, payment) => sum + payment.amount, 0),
              )}
            </strong>
          </div>
          <div>
            <span>Pembayaran sukses</span>
            <strong>{paid.length}</strong>
          </div>
          <div>
            <span>Belum ada pembayaran</span>
            <strong>{Math.max(0, store.profiles.length - paid.length)}</strong>
          </div>
        </div>
      </section>
      <section className="occupancy-panel">
        <div className="occupancy-heading">
          <h2>Tingkat hunian</h2>
          <strong>{occupancy}%</strong>
        </div>
        <div className="occupancy-track">
          <span style={{ width: `${occupancy}%` }} />
        </div>
        <div className="occupancy-details">
          <span>
            Total kamar <strong>{store.rooms.length} kamar</strong>
          </span>
          <span>
            Terisi <strong className="pink-text">{occupied} kamar</strong>
          </span>
          <span>
            Kosong{" "}
            <strong className="green-text">
              {store.rooms.length - occupied} kamar
            </strong>
          </span>
        </div>
      </section>
    </>
  );
}
export function AdminPage() {
  const { section } = useParams();
  const config = configs[section];
  if (!config)
    return (
      <main className="page-wrap">
        <PageHeader
          title="Halaman tidak ditemukan"
          subtitle="Pilih bagian pengelolaan dari navigasi."
        />
      </main>
    );
  return (
    <main className={`page-wrap admin-section admin-${section}`}>
      {section === "penyewa" && <TenantAdmin />}
      {section === "kamar" && <RoomAdmin />}
      {section === "pembayaran" && <PaymentAdmin />}
      {section === "laporan" && <ReportAdmin />}
      <footer className="page-foot">
        <span>{config.title}</span>
        <span>
          Kosan H. Dadang <i>•</i> Pengelolaan hunian
        </span>
      </footer>
    </main>
  );
}
