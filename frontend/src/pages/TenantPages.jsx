import {
  ArrowUpRight,
  CalendarDays,
  Clock3,
  CreditCard,
  FileCheck2,
  ReceiptText,
  Upload,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  formatCurrency,
  selectCurrentInvoice,
  selectCurrentLease,
  selectCurrentRoom,
  selectDisplayName,
  selectTenantHistory,
  useKosanStore,
} from "../lib/kosanStore";

function PageHeader({ eyebrow, title, subtitle }) {
  return (
    <header className="section-header">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="page-subtitle">{subtitle}</p>
      </div>
    </header>
  );
}
function TenantEmpty({ icon, title, description }) {
  return (
    <div className="empty-state-box tenant-empty">
      <span className="empty-state-icon">{icon}</span>
      <strong>{title}</strong>
      <span>{description}</span>
      <Link className="primary-button" to="/pesan-kamar">
        Pesan kamar sekarang <ArrowUpRight size={15} />
      </Link>
    </div>
  );
}
export function KamarSaya({ accountId }) {
  const store = useKosanStore();
  const lease = selectCurrentLease(store, accountId);
  const room = selectCurrentRoom(store, accountId);
  const name = selectDisplayName(store, accountId);
  return (
    <main className="page-wrap tenant-section tenant-room-page">
      <PageHeader
        eyebrow="Tempat tinggal"
        title="Kamar saya"
        subtitle="Detail kamar dan informasi sewa Anda."
      />
      {lease && room ? (
        <div className="tenant-room-layout">
          <section className="room-detail-card">
            <div className="room-detail-heading">
              <h2>Detail kamar</h2>
              <span className="status-pill terisi">Terisi</span>
            </div>
            <div className="room-hero">
              <span>Kamar</span>
              <strong>{room.number}</strong>
              <span>Lantai {room.floor}</span>
            </div>
            <dl className="profile-details">
              <div>
                <dt>Status kamar</dt>
                <dd className="pink-text">Terisi</dd>
              </div>
              <div>
                <dt>Harga sewa</dt>
                <dd>{formatCurrency(room.priceMonthly)} / bulan</dd>
              </div>
              <div>
                <dt>Penyewa</dt>
                <dd>{name}</dd>
              </div>
              <div>
                <dt>Fasilitas</dt>
                <dd>{room.facilities.join(", ")}</dd>
              </div>
            </dl>
          </section>
          <aside className="lease-card">
            <div className="overview-label">
              <CalendarDays size={16} /> Informasi sewa
            </div>
            <strong>Aktif</strong>
            <p>
              Sewa berlaku sampai {lease.coveredUntil}. Tagihan berikutnya
              tersedia pada {lease.nextDueAt}.
            </p>
            <Link to="/tagihan" className="text-link">
              Lihat tagihan <ArrowUpRight size={14} />
            </Link>
          </aside>
        </div>
      ) : (
        <TenantEmpty
          icon={<CreditCard size={24} />}
          title="Belum memiliki kamar"
          description="Pilih kamar yang tersedia untuk mulai tinggal di Kosan H. Dadang."
        />
      )}
      <footer className="page-foot">
        <span>Kamar saya</span>
        <span>
          Kosan H. Dadang <i>•</i>{" "}
          {room ? `Kamar No. ${room.number}` : "Belum dipesan"}
        </span>
      </footer>
    </main>
  );
}
export function Tagihan({ accountId }) {
  const store = useKosanStore();
  const lease = selectCurrentLease(store, accountId);
  const room = selectCurrentRoom(store, accountId);
  const invoice = selectCurrentInvoice(store, accountId);
  const name = selectDisplayName(store, accountId);
  return (
    <main className="page-wrap tenant-section bills-page">
      <PageHeader
        eyebrow="Pembayaran sewa"
        title="Tagihan"
        subtitle="Lihat tagihan dan status pembayaran sewa Anda."
      />
      {invoice && lease && room ? (
        <>
          <div className="bill-notice">
            <span>
              <ReceiptText size={18} />
            </span>
            <p>
              Tagihan berikutnya jatuh tempo pada {invoice.dueAt}. Pembayaran
              untuk periode sebelumnya sudah tercatat.
            </p>
          </div>
          <div className="bill-layout">
            <section className="tenant-invoice">
              <div className="invoice-heading">
                <div>
                  <p className="eyebrow">
                    Periode {invoice.periodStart} – {invoice.periodEnd}
                  </p>
                  <h2>Tagihan berikutnya</h2>
                </div>
                <span className="status-pill belum">Menunggu</span>
              </div>
              <dl className="profile-details">
                <div>
                  <dt>Nama penyewa</dt>
                  <dd>{name}</dd>
                </div>
                <div>
                  <dt>Nomor kamar</dt>
                  <dd>Kamar No. {room.number}</dd>
                </div>
                <div>
                  <dt>Jenis bayar</dt>
                  <dd>Bulanan</dd>
                </div>
                <div>
                  <dt>Jatuh tempo</dt>
                  <dd>{invoice.dueAt}</dd>
                </div>
              </dl>
              <div className="invoice-total">
                <span>Jumlah tagihan</span>
                <strong>{formatCurrency(invoice.amount)}</strong>
              </div>
              <div className="payment-pending">
                <Clock3 size={16} /> Menunggu pembayaran periode berikutnya
              </div>
            </section>
            <aside className="payment-method">
              <div className="overview-label">
                <CreditCard size={16} /> Metode pembayaran
              </div>
              <h2>Transfer bank / tunai</h2>
              <p>
                Untuk pembayaran berikutnya, transfer atau bayar langsung ke
                pemilik kos.
              </p>
              <span className="method-note">
                Ini adalah tampilan demo frontend.
              </span>
            </aside>
          </div>
        </>
      ) : (
        <TenantEmpty
          icon={<ReceiptText size={24} />}
          title="Belum ada tagihan"
          description="Tagihan akan muncul setelah Anda memilih kamar dan menyelesaikan pemesanan."
        />
      )}
      <footer className="page-foot">
        <span>Tagihan sewa</span>
        <span>
          Kosan H. Dadang <i>•</i>{" "}
          {invoice ? invoice.periodStart : "Belum tersedia"}
        </span>
      </footer>
    </main>
  );
}
export function RiwayatPembayaran({ accountId }) {
  const store = useKosanStore();
  const history = selectTenantHistory(store, accountId);
  const total = history.reduce(
    (sum, payment) => sum + Number(payment.amount || 0),
    0,
  );
  return (
    <main className="page-wrap tenant-section history-page">
      <PageHeader
        eyebrow="Catatan transaksi"
        title="Riwayat pembayaran"
        subtitle="Rekap pembayaran sewa yang sudah Anda lakukan."
      />
      {history.length ? (
        <>
          <section className="data-panel">
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Periode</th>
                    <th>Tanggal bayar</th>
                    <th>Jenis</th>
                    <th>Jumlah</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((payment) => (
                    <tr key={payment.id}>
                      <td className="cell-strong">
                        {payment.invoice?.periodStart || "-"}
                      </td>
                      <td>
                        <span className="date-cell">
                          <Clock3 size={13} />
                          {payment.paidAt}
                        </span>
                      </td>
                      <td>{payment.termMonths} bulan</td>
                      <td>{formatCurrency(payment.amount)}</td>
                      <td>
                        <span className="status-pill lunas">
                          <FileCheck2 size={12} /> Lunas
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <section className="history-total">
            <div>
              <span>Total pembayaran tercatat</span>
              <strong>{formatCurrency(total)}</strong>
            </div>
            <span className="history-total-icon">
              <Upload size={19} />
            </span>
          </section>
        </>
      ) : (
        <TenantEmpty
          icon={<FileCheck2 size={24} />}
          title="Belum ada riwayat pembayaran"
          description="Riwayat akan terisi setelah Anda menyelesaikan pemesanan kamar."
        />
      )}
      <footer className="page-foot">
        <span>Riwayat pembayaran</span>
        <span>
          Kosan H. Dadang <i>•</i> {history.length} pembayaran tercatat
        </span>
      </footer>
    </main>
  );
}
