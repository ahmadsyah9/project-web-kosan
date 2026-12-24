import { useState } from "react";
import { Upload, CheckCircle, XCircle, Clock, AlertCircle, Loader2 } from "lucide-react";
import api from "../lib/api";
import { Badge, Button } from "./UI";

interface Pembayaran {
  id: number;
  tagihanId: number;
  jumlah: number;
  metode: string;
  status: string;
  buktiTransfer?: string;
  catatanAdmin?: string;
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

// Kompres gambar di browser agar payload tidak terlalu besar (max 1280px, JPEG 75%)
function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("File bukan gambar yang valid"));
      img.onload = () => {
        const MAX_DIM = 1280;
        let width = img.width;
        let height = img.height;
        if (width > MAX_DIM || height > MAX_DIM) {
          const scale = MAX_DIM / Math.max(width, height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Browser tidak mendukung canvas"));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.75));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

function getErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null) {
    const anyErr = error as any;
    return (
      anyErr?.response?.data?.message ||
      anyErr?.response?.data?.error ||
      anyErr?.message ||
      "Terjadi kesalahan"
    );
  }
  return "Terjadi kesalahan";
}

export default function PaymentHistory({
  pembayaran,
  onProofUploaded,
}: PaymentHistoryProps) {
  const [selectedFile, setSelectedFile] = useState<{ [key: number]: File | null }>({});
  const [uploading, setUploading] = useState<number | null>(null);
  const [errors, setErrors] = useState<{ [key: number]: string }>({});
  const [success, setSuccess] = useState<{ [key: number]: string }>({});

  const handleFileSelect = (pembayaranId: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrors((prev) => ({ ...prev, [pembayaranId]: "" }));
    setSuccess((prev) => ({ ...prev, [pembayaranId]: "" }));

    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({
        ...prev,
        [pembayaranId]: "File harus berupa gambar (JPG, PNG, dll)",
      }));
      setSelectedFile((prev) => ({ ...prev, [pembayaranId]: null }));
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        [pembayaranId]: "Ukuran file maksimal 10MB",
      }));
      setSelectedFile((prev) => ({ ...prev, [pembayaranId]: null }));
      return;
    }

    setSelectedFile((prev) => ({ ...prev, [pembayaranId]: file }));
  };

  const handleUpload = async (pembayaranId: number) => {
    const file = selectedFile[pembayaranId];
    if (!file) {
      setErrors((prev) => ({
        ...prev,
        [pembayaranId]: "Silahkan pilih file bukti transfer terlebih dahulu",
      }));
      return;
    }

    setUploading(pembayaranId);
    setErrors((prev) => ({ ...prev, [pembayaranId]: "" }));
    setSuccess((prev) => ({ ...prev, [pembayaranId]: "" }));

    try {
      const base64 = await compressImage(file);

      await api.put(`/pembayaran/${pembayaranId}/bukti`, {
        buktiTransfer: base64,
      });

      setSuccess((prev) => ({
        ...prev,
        [pembayaranId]: "Bukti transfer berhasil diupload! Menunggu verifikasi admin.",
      }));
      setSelectedFile((prev) => ({ ...prev, [pembayaranId]: null }));
      onProofUploaded?.();
    } catch (error) {
      console.error("Gagal upload bukti transfer:", error);
      setErrors((prev) => ({
        ...prev,
        [pembayaranId]: "Gagal upload bukti transfer: " + getErrorMessage(error),
      }));
    } finally {
      setUploading(null);
    }
  };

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
        const canUpload = p.status === "PENDING" && !p.buktiTransfer;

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

            {/* Upload bukti untuk status PENDING */}
            {canUpload && (
              <div style={{ borderTop: `2px solid ${colors.border_soft}` }} className="pt-3">
                <label
                  className="block text-xs font-semibold mb-2"
                  style={{ color: colors.text_primary }}
                >
                  Upload Bukti Transfer
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileSelect(p.id, e)}
                    disabled={uploading === p.id}
                    className="text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:cursor-pointer disabled:opacity-50"
                    style={{ color: colors.text_secondary }}
                  />
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleUpload(p.id)}
                    disabled={!selectedFile[p.id] || uploading === p.id}
                  >
                    {uploading === p.id ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        Upload...
                      </>
                    ) : (
                      <>
                        <Upload size={14} />
                        Upload
                      </>
                    )}
                  </Button>
                </div>
                {selectedFile[p.id] && (
                  <p className="text-xs mt-2" style={{ color: colors.text_secondary }}>
                    File dipilih:{" "}
                    <span className="font-semibold" style={{ color: colors.text_primary }}>
                      {selectedFile[p.id]?.name}
                    </span>{" "}
                    ({((selectedFile[p.id]?.size || 0) / 1024).toFixed(0)} KB)
                  </p>
                )}
                {errors[p.id] && (
                  <p className="flex items-start gap-1 text-xs text-red-600 mt-2">
                    <AlertCircle size={14} className="mt-0.5 shrink-0" />
                    <span>{errors[p.id]}</span>
                  </p>
                )}
                {success[p.id] && (
                  <p className="flex items-start gap-1 text-xs text-green-600 mt-2">
                    <CheckCircle size={14} className="mt-0.5 shrink-0" />
                    <span>{success[p.id]}</span>
                  </p>
                )}
              </div>
            )}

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
