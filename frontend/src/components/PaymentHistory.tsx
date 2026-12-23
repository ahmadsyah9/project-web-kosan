import { useState } from "react";
import { Upload, CheckCircle, XCircle, Clock, AlertCircle, Loader2 } from "lucide-react";
import api from "../lib/api";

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
    return <p className="text-gray-500 text-sm">Belum ada riwayat pembayaran</p>;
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
            className="border border-gray-200 rounded-lg p-4 space-y-3 scroll-mt-24"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Rp {p.jumlah.toLocaleString("id-ID")}
                </p>
                <p className="text-xs text-gray-500">
                  {new Date(p.createdAt).toLocaleDateString("id-ID")}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {p.status === "SUKSES" && (
                  <div className="flex items-center gap-1 bg-green-100 text-green-700 px-2 py-1 rounded text-xs">
                    <CheckCircle size={14} />
                    Lunas
                  </div>
                )}
                {isPendingVerification && (
                  <div className="flex items-center gap-1 bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs">
                    <Clock size={14} />
                    Menunggu Verifikasi
                  </div>
                )}
                {p.status === "PENDING" && !p.buktiTransfer && (
                  <div className="flex items-center gap-1 bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs">
                    <Clock size={14} />
                    Menunggu Pembayaran
                  </div>
                )}
                {p.status === "GAGAL" && (
                  <div className="flex items-center gap-1 bg-red-100 text-red-700 px-2 py-1 rounded text-xs">
                    <XCircle size={14} />
                    Ditolak
                  </div>
                )}
              </div>
            </div>

            {/* Upload bukti untuk status PENDING */}
            {canUpload && (
              <div className="border-t pt-3">
                <label className="block text-xs font-medium text-gray-700 mb-2">
                  Upload Bukti Transfer
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileSelect(p.id, e)}
                    disabled={uploading === p.id}
                    className="text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                  <button
                    onClick={() => handleUpload(p.id)}
                    disabled={!selectedFile[p.id] || uploading === p.id}
                    className="inline-flex items-center gap-1 bg-blue-600 text-white px-3 py-1.5 rounded text-xs hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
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
                  </button>
                </div>
                {selectedFile[p.id] && (
                  <p className="text-xs text-gray-600 mt-2">
                    File dipilih: <span className="font-medium">{selectedFile[p.id]?.name}</span> (
                    {((selectedFile[p.id]?.size || 0) / 1024).toFixed(0)} KB)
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
              <div className="border-t pt-3">
                <p className="text-xs font-medium text-gray-700 mb-2">
                  Bukti Transfer:
                </p>
                {p.buktiTransfer.startsWith("data:") ? (
                  <img
                    src={p.buktiTransfer}
                    alt="Bukti transfer"
                    className="w-full h-40 object-cover rounded border"
                  />
                ) : (
                  <a
                    href={p.buktiTransfer}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 text-xs underline"
                  >
                    Lihat Bukti
                  </a>
                )}
              </div>
            )}

            {/* Admin catatan jika ditolak */}
            {p.catatanAdmin && p.status === "GAGAL" && (
              <div className="border-t pt-3 bg-red-50 p-2 rounded text-xs text-red-700">
                <strong>Alasan penolakan:</strong> {p.catatanAdmin}
              </div>
            )}

            {/* Metode info */}
            <div className="text-xs text-gray-600">
              Metode: {p.metode === "TRANSFER_BANK" ? "Transfer Bank (VA)" : p.metode}
            </div>
          </div>
        );
      })}
    </div>
  );
}
