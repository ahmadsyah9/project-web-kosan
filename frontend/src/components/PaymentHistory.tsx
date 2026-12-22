import { useState } from "react";
import { Upload, CheckCircle, XCircle, Clock } from "lucide-react";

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

export default function PaymentHistory({
  pembayaran,
  onProofUploaded,
}: PaymentHistoryProps) {
  const [selectedFile, setSelectedFile] = useState<{ [key: number]: File | null }>({});
  const [uploading, setUploading] = useState<number | null>(null);

  const handleFileSelect = (pembayaranId: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile((prev) => ({ ...prev, [pembayaranId]: file }));
    }
  };

  const handleUpload = async (pembayaranId: number) => {
    const file = selectedFile[pembayaranId];
    if (!file) {
      alert("Silahkan pilih file bukti transfer");
      return;
    }

    setUploading(pembayaranId);
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = e.target?.result as string;
        const token = localStorage.getItem("token");
        const response = await fetch(`/api/v1/pembayaran/${pembayaranId}/bukti`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ buktiTransfer: base64 }),
        });

        if (response.ok) {
          alert("Bukti transfer berhasil diupload!");
          setSelectedFile((prev) => ({ ...prev, [pembayaranId]: null }));
          onProofUploaded?.();
        } else {
          alert("Gagal upload bukti transfer");
        }
        setUploading(null);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      alert("Gagal upload bukti transfer: " + (error instanceof Error ? error.message : "Unknown error"));
      setUploading(null);
    }
  };

  if (pembayaran.length === 0) {
    return <p className="text-gray-500 text-sm">Belum ada riwayat pembayaran</p>;
  }

  return (
    <div className="space-y-4">
      {pembayaran.map((p) => (
        <div
          key={p.id}
          className="border border-gray-200 rounded-lg p-4 space-y-3"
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
              {p.status === "PENDING" && (
                <div className="flex items-center gap-1 bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs">
                  <Clock size={14} />
                  Menunggu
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
          {p.status === "PENDING" && !p.buktiTransfer && (
            <div className="border-t pt-3">
              <label className="block text-xs font-medium text-gray-700 mb-2">
                Upload Bukti Transfer
              </label>
              <div className="flex gap-2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileSelect(p.id, e)}
                  className="text-xs"
                />
                <button
                  onClick={() => handleUpload(p.id)}
                  disabled={!selectedFile[p.id] || uploading === p.id}
                  className="bg-blue-600 text-white px-3 py-1 rounded text-xs hover:bg-blue-700 disabled:bg-gray-400"
                >
                  {uploading === p.id ? "Upload..." : "Upload"}
                </button>
              </div>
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
      ))}
    </div>
  );
}
