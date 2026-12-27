import { CheckCircle, XCircle, Clock } from "lucide-react";
import { Badge } from "./UI";

interface Pembayaran {
  id: number;
  tagihanId: number;
  jumlah: number;
  metode: string;
  status: string;
  buktiTransfer?: string | null;
  catatanAdmin?: string | null;
  tanggalBayar?: string;
  createdAt: string;
}

interface PaymentHistoryProps {
  pembayaran: Pembayaran[];
  onProofUploaded?: () => void;
}

const colors = {
  pink_primary: "#E88BA8",
  pink_soft: "#F8C8D8",
  pink_light: "#FFF1F5",
  pink_accent: "#D96B91",
  text_primary: "#29232A",
  text_secondary: "#77717A",
  border_soft: "#F2DCE5",
};

export default function PaymentHistory({ pembayaran }: PaymentHistoryProps) {

  if (pembayaran.length === 0) {
    return (
      <div
        className="rounded-xl p-8 text-center"
        style={{ backgroundColor: "rgba(255,255,255,0.55)", border: `2px dashed ${colors.border_soft}` }}
      >
        <p className="text-sm" style={{ color: colors.text_secondary }}>
          Belum ada riwayat pembayaran
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {pembayaran.map((p) => {
        const isPendingVerification =
          p.status === "MENUNGGU_VERIFIKASI" || (p.status === "PENDING" && !!p.buktiTransfer);

        return (
          <div
            key={p.id}
            id={`pembayaran-${p.id}`}
            className="rounded-xl p-5 space-y-3 scroll-mt-24 transition-shadow hover:shadow-md"
            style={{
              backgroundColor: "rgba(255,255,255,0.55)",
              border: `2px solid ${colors.border_soft}`,
              boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
            }}
          >
            <div className="flex justify-between items-start gap-3 flex-wrap">
              <div>
                <p className="text-base font-semibold" style={{ color: colors.text_primary }}>
                  Rp {p.jumlah.toLocaleString("id-ID")}
                </p>
                <p className="text-xs mt-0.5" style={{ color: colors.text_secondary }}>
                  {new Date(p.createdAt).toLocaleDateString("id-ID", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {p.status === "SUKSES" && (
                  <Badge variant="success" size="sm">
                    <CheckCircle size={13} className="inline mr-1 -mt-0.5" />
                    Lunas
                  </Badge>
                )}
                {isPendingVerification && (
                  <Badge variant="warning" size="sm">
                    <Clock size={13} className="inline mr-1 -mt-0.5" />
                    Menunggu Verifikasi
                  </Badge>
                )}
                {p.status === "PENDING" && !p.buktiTransfer && (
                  <Badge variant="info" size="sm">
                    <Clock size={13} className="inline mr-1 -mt-0.5" />
                    Menunggu Pembayaran
                  </Badge>
                )}
                {p.status === "GAGAL" && (
                  <Badge variant="danger" size="sm">
                    <XCircle size={13} className="inline mr-1 -mt-0.5" />
                    Ditolak
                  </Badge>
                )}
              </div>
            </div>

            {/* Show bukti jika sudah upload */}
            {p.buktiTransfer && (
              <div style={{ borderTop: `2px solid ${colors.border_soft}` }} className="pt-3">
                <p className="text-xs font-semibold mb-2" style={{ color: colors.text_primary }}>
                  Bukti Transfer:
                </p>
                {p.buktiTransfer.startsWith("data:") ? (
                  <img
                    src={p.buktiTransfer}
                    alt="Bukti transfer"
                    className="w-full h-40 object-cover rounded-lg"
                    style={{ border: `2px solid ${colors.border_soft}` }}
                  />
                ) : (
                  <a
                    href={p.buktiTransfer}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs underline"
                    style={{ color: colors.pink_accent }}
                  >
                    Lihat Bukti
                  </a>
                )}
              </div>
            )}

            {/* Admin catatan jika ditolak */}
            {p.catatanAdmin && p.status === "GAGAL" && (
              <div
                className="rounded-lg p-3 text-xs"
                style={{ backgroundColor: "#FEF2F2", border: "1px solid #FECACA", color: "#b91c1c" }}
              >
                <strong>Alasan penolakan:</strong> {p.catatanAdmin}
              </div>
            )}

            {/* Metode info */}
            <div className="text-xs" style={{ color: colors.text_secondary }}>
              Metode: {p.metode === "TRANSFER_BANK" ? "Transfer Bank (VA)" : p.metode}
            </div>
          </div>
        );
      })}
    </div>
  );
}
