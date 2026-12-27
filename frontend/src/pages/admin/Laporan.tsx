import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Download, Search, WalletCards } from "lucide-react";
import api from "../../lib/api";

interface Pembayaran {
  id: number;
  tagihanId: number;
  namaPenyewa?: string;
  jumlah: number;
  metode: string;
  status: "PENDING" | "MENUNGGU_VERIFIKASI" | "SUKSES" | "GAGAL";
  tanggalBayar?: string;
  createdAt: string;
}

const T = {
  ink: "rgba(20,5,30,0.9)",
  textSub: "rgba(60,10,40,0.65)",
  blush: "#ff7eb6",
  blushDeep: "rgba(255,255,255,0.55)",
  roseLine: "rgba(255,255,255,0.55)",
  fontUi: '"Poppins", system-ui, sans-serif',
  fontDisp: '"Poppins", system-ui, sans-serif',
};

const css = `
  .lp-card { background:rgba(255,255,255,0.55); backdrop-filter:blur(40px) saturate(200%); -webkit-backdrop-filter:blur(40px) saturate(200%); border:1px solid rgba(255,255,255,0.5); border-radius:16px; box-shadow:0 4px 20px rgba(180,60,100,0.1),inset 0 1px 0 rgba(60,10,40,0.5); }
  .lp-header { width:100%; text-align:left; }
  .lp-header h1 { margin:0; text-align:left; font-size:clamp(1.7rem,4vw,2.3rem); line-height:1.15; font-weight:700; color:${T.ink}; }
  .lp-header p { margin:6px 0 0; text-align:left; font-size:.85rem; color:${T.textSub}; }
  .lp-control { background:rgba(255,255,255,0.55); border:1px solid rgba(255,255,255,0.5); border-radius:12px; height:42px; padding:0 14px; color:rgba(35,18,28,0.82); font-family:${T.fontUi}; font-size:.88rem; }
  .lp-control::placeholder { color:rgba(55,45,50,0.58); }
  .lp-export-button { display:inline-flex; align-items:center; justify-content:center; gap:8px; height:42px; padding:0 18px; border-radius:10px; border:1px solid rgba(255,255,255,0.2); background:rgba(20,5,15,0.78); color:#fff; font-weight:700; cursor:pointer; font-family:${T.fontUi}; }
`;

const statusLabel: Record<Pembayaran["status"], string> = {
  PENDING: "Pending",
  MENUNGGU_VERIFIKASI: "Menunggu Verifikasi",
  SUKSES: "Lunas",
  GAGAL: "Ditolak",
};

function rupiah(value: number) {
  return `Rp ${value.toLocaleString("id-ID")}`;
}

export default function Laporan() {
  const now = new Date();
  const [bulan, setBulan] = useState(
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`,
  );
  const [query, setQuery] = useState("");
  const [pembayaran, setPembayaran] = useState<Pembayaran[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    api
      .get("/pembayaran")
      .then((response) => {
        if (!active) return;
        const result = response.data;
        setPembayaran(Array.isArray(result.data) ? result.data : []);
      })
      .catch((error) => {
        console.error("Gagal memuat laporan pembayaran:", error);
        if (active) setPembayaran([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const rows = useMemo(() => {
    const keyword = query.toLowerCase().trim();
    return pembayaran
      .filter((item) => {
        const date = new Date(item.tanggalBayar || item.createdAt);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
        if (monthKey !== bulan) return false;

        if (!keyword) return true;
        return (
          (item.namaPenyewa || "").toLowerCase().includes(keyword) ||
          item.metode.toLowerCase().includes(keyword) ||
          item.status.toLowerCase().includes(keyword) ||
          item.jumlah.toString().includes(keyword)
        );
      })
      .sort(
        (a, b) =>
          new Date(b.tanggalBayar || b.createdAt).getTime() -
          new Date(a.tanggalBayar || a.createdAt).getTime(),
      );
  }, [pembayaran, bulan, query]);

  const totalLunas = rows
    .filter((item) => item.status === "SUKSES")
    .reduce((sum, item) => sum + item.jumlah, 0);
  const totalPending = rows.filter(
    (item) =>
      item.status === "PENDING" || item.status === "MENUNGGU_VERIFIKASI",
  ).length;
  const totalDitolak = rows.filter((item) => item.status === "GAGAL").length;

  const periode = new Date(`${bulan}-01T12:00:00`).toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });

  const exportExcel = async () => {
    const ExcelJS = await import("exceljs");
    const workbook = new ExcelJS.Workbook();
    workbook.creator = "Kosan H. Dadang";
    workbook.created = new Date();

    const worksheet = workbook.addWorksheet("Laporan Pembayaran");
    worksheet.columns = [
      { header: "No", key: "no", width: 8 },
      { header: "Tanggal", key: "tanggal", width: 16 },
      { header: "Nama Penyewa", key: "nama", width: 24 },
      { header: "Nominal", key: "nominal", width: 18 },
      { header: "Metode", key: "metode", width: 20 },
      { header: "Status", key: "status", width: 20 },
    ];

    rows.forEach((item, index) => {
      worksheet.addRow({
        no: index + 1,
        tanggal: new Date(
          item.tanggalBayar || item.createdAt,
        ).toLocaleDateString("id-ID"),
        nama: item.namaPenyewa || "-",
        nominal: `Rp ${item.jumlah.toLocaleString("id-ID")}`,
        metode: item.metode === "TRANSFER_BANK" ? "Transfer Bank" : item.metode,
        status: statusLabel[item.status] || item.status,
      });
    });

    const headerRow = worksheet.getRow(1);
    headerRow.height = 24;
    headerRow.eachCell((cell) => {
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFE88BA8" },
      };
      cell.font = { color: { argb: "FF29232A" }, bold: true };
      cell.alignment = { vertical: "middle" };
      cell.border = {
        top: { style: "thin", color: { argb: "FF8A6A78" } },
        left: { style: "thin", color: { argb: "FF8A6A78" } },
        bottom: { style: "thin", color: { argb: "FF8A6A78" } },
        right: { style: "thin", color: { argb: "FF8A6A78" } },
      };
    });

    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return;
      row.eachCell((cell) => {
        cell.border = {
          top: { style: "thin", color: { argb: "FFBFC5CC" } },
          left: { style: "thin", color: { argb: "FFBFC5CC" } },
          bottom: { style: "thin", color: { argb: "FFBFC5CC" } },
          right: { style: "thin", color: { argb: "FFBFC5CC" } },
        };
        cell.alignment = { vertical: "middle" };
      });
      row.getCell(1).alignment = { horizontal: "center", vertical: "middle" };
      row.getCell(4).alignment = { horizontal: "right", vertical: "middle" };
    });

    const totalRowNumber = worksheet.rowCount + 1;
    worksheet.mergeCells(totalRowNumber, 1, totalRowNumber, 3);
    worksheet.mergeCells(totalRowNumber, 4, totalRowNumber, 6);

    const totalLabelCell = worksheet.getCell(totalRowNumber, 1);
    totalLabelCell.value = "Total Pembayaran Lunas";
    totalLabelCell.alignment = { horizontal: "right", vertical: "middle" };
    totalLabelCell.font = { bold: true, color: { argb: "FF29232A" } };

    const totalValueCell = worksheet.getCell(totalRowNumber, 4);
    totalValueCell.value = `Rp ${totalLunas.toLocaleString("id-ID")}`;
    totalValueCell.alignment = { horizontal: "right", vertical: "middle" };
    totalValueCell.font = { bold: true, color: { argb: "FF29232A" } };

    for (let column = 1; column <= 6; column++) {
      const cell = worksheet.getCell(totalRowNumber, column);
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFE88BA8" },
      };
      cell.border = {
        top: { style: "thin", color: { argb: "FF8A6A78" } },
        left: { style: "thin", color: { argb: "FF8A6A78" } },
        bottom: { style: "thin", color: { argb: "FF8A6A78" } },
        right: { style: "thin", color: { argb: "FF8A6A78" } },
      };
    }
    worksheet.getRow(totalRowNumber).height = 24;

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `laporan-pembayaran-${bulan}.xlsx`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <main
        style={{
          minHeight: "100vh",
          backgroundColor: T.blush,
          padding: "24px 20px",
          fontFamily: T.fontUi,
        }}
      >
        <p style={{ textAlign: "center", color: T.textSub }}>
          Memuat laporan...
        </p>
      </main>
    );
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        backgroundColor: T.blush,
        padding: "24px 20px",
        fontFamily: T.fontUi,
      }}
    >
      <style>{css}</style>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>
        <div className="lp-print-hide">
          <div className="lp-header" style={{ marginBottom: 20, textAlign: "left", width: "100%" }}>
            <h1>Laporan Bulanan</h1>
            <p>Ringkasan pembayaran penyewa periode {periode}</p>
          </div>
        </div>

        <div
          className="lp-print-hide"
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 20,
            alignItems: "center",
          }}
        >
          <div style={{ position: "relative", flex: 1, minWidth: 220 }}>
            <Search
              size={16}
              style={{
                position: "absolute",
                left: 12,
                top: "50%",
                transform: "translateY(-50%)",
                color: T.textSub,
              }}
            />
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nama penyewa..."
              className="lp-control"
              style={{ width: "100%", paddingLeft: 38 }}
            />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <CalendarDays size={17} style={{ color: T.textSub }} />
            <input
              type="month"
              value={bulan}
              onChange={(event) => setBulan(event.target.value)}
              className="lp-control"
            />
          </div>
          <button
            type="button"
            className="lp-export-button"
            onClick={exportExcel}
          >
            <Download size={17} /> Unduh Excel
          </button>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))",
            gap: 16,
            marginBottom: 24,
          }}
        >
          {[
            ["Total Transaksi", rows.length.toString()],
            ["Total Pembayaran Lunas", rupiah(totalLunas)],
            ["Menunggu", totalPending.toString()],
            ["Ditolak", totalDitolak.toString()],
          ].map(([label, value]) => (
            <div
              key={label}
              className="lp-card"
              style={{ padding: "18px 20px" }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 8,
                }}
              >
                <span
                  style={{
                    fontSize: "0.82rem",
                    fontWeight: 600,
                    color: T.textSub,
                  }}
                >
                  {label}
                </span>
                <WalletCards size={16} style={{ color: T.ink }} />
              </div>
              <p
                style={{
                  fontFamily: T.fontDisp,
                  fontSize: "1.55rem",
                  fontWeight: 700,
                  color: T.ink,
                  lineHeight: 1,
                }}
              >
                {value}
              </p>
            </div>
          ))}
        </div>

        <div className="lp-card" style={{ overflow: "hidden", padding: 0 }}>
          <div
            style={{
              padding: "16px 20px",
              borderBottom: `1px solid ${T.roseLine}`,
            }}
          >
            <h2
              style={{
                color: T.ink,
                fontFamily: T.fontDisp,
                margin: 0,
                fontSize: "1.1rem",
              }}
            >
              Laporan Pembayaran {periode}
            </h2>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  {[
                    "No",
                    "Tanggal",
                    "Nama Penyewa",
                    "Nominal",
                    "Metode",
                    "Status",
                  ].map((header) => (
                    <th
                      key={header}
                      style={{
                        padding: "12px 20px",
                        textAlign: "left",
                        fontSize: "0.75rem",
                        fontWeight: 700,
                        color: T.textSub,
                        borderBottom: `1px solid ${T.roseLine}`,
                      }}
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.length > 0 ? (
                  rows.map((item, index) => (
                    <tr
                      key={item.id}
                      style={{ borderBottom: `1px solid ${T.roseLine}` }}
                    >
                      <td
                        style={{
                          padding: "13px 20px",
                          color: T.textSub,
                          fontSize: "0.82rem",
                        }}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </td>
                      <td
                        style={{
                          padding: "13px 20px",
                          color: T.ink,
                          fontSize: "0.85rem",
                        }}
                      >
                        {new Date(
                          item.tanggalBayar || item.createdAt,
                        ).toLocaleDateString("id-ID")}
                      </td>
                      <td
                        style={{
                          padding: "13px 20px",
                          color: T.ink,
                          fontSize: "0.88rem",
                          fontWeight: 700,
                        }}
                      >
                        {item.namaPenyewa || "-"}
                      </td>
                      <td
                        style={{
                          padding: "13px 20px",
                          color: T.ink,
                          fontSize: "0.88rem",
                          fontWeight: 700,
                        }}
                      >
                        {rupiah(item.jumlah)}
                      </td>
                      <td
                        style={{
                          padding: "13px 20px",
                          color: T.textSub,
                          fontSize: "0.85rem",
                        }}
                      >
                        {item.metode === "TRANSFER_BANK"
                          ? "Transfer Bank"
                          : item.metode}
                      </td>
                      <td
                        style={{
                          padding: "13px 20px",
                          color: T.ink,
                          fontSize: "0.85rem",
                          fontWeight: 700,
                        }}
                      >
                        {statusLabel[item.status] || item.status}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      style={{
                        padding: "40px 20px",
                        textAlign: "center",
                        color: T.textSub,
                      }}
                    >
                      Tidak ada data pembayaran pada periode ini
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}
