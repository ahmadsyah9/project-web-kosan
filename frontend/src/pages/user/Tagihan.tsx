import { Card, GlassPage } from "../../components/GlassPage";
import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  Upload,
  CheckCircle,
  Clock,
  XCircle,
  ReceiptText,
  History,
} from "lucide-react";
import { tagihanService, pembayaranService } from "../../services/tagihanService";
import PaymentHistory from "../../components/PaymentHistory";
import { Button, Badge, Input } from "../../components/UI";
import api from "../../lib/api";

interface Tagihan {
  id: number;
  sewaId: number;
  jenis: string;
  kamarNomor?: string;
  jumlah: number;
  jatuhTempo: string;
  status: string;
}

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

declare global {
  interface Window {
    snap: any;
  }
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

function formatJenisTagihan(tagihan: Tagihan) {
  if (tagihan.jenis === "SEWA_KAMAR") {
    return tagihan.kamarNomor ? `Kamar ${tagihan.kamarNomor}` : "Kamar";
  }
  return tagihan.jenis;
}

function formatTanggalJatuhTempo(value: string) {
  return new Date(value).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function compressProofImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("File bukan gambar yang valid"));
      img.onload = () => {
        const maxDimension = 1280;
        let width = img.width;
        let height = img.height;
        if (width > maxDimension || height > maxDimension) {
          const scale = maxDimension / Math.max(width, height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d");
        if (!context) {
          reject(new Error("Browser tidak mendukung pemrosesan gambar"));
          return;
        }
        context.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.75));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export default function Tagihan() {
  const [searchParams] = useSearchParams();
  const appliedPayParam = useRef(false);
  const [tagihans, setTagihans] = useState<Tagihan[]>([]);
  const [pembayaranMap, setPembayaranMap] = useState<{ [tagihanId: number]: Pembayaran }>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedTagihan, setSelectedTagihan] = useState<number | null>(null);
  const [jumlahBayar, setJumlahBayar] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [proofTagihanId, setProofTagihanId] = useState<number | null>(null);
  const [uploadingProof, setUploadingProof] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setError("");
        const tagihan = await tagihanService.getMyTagihan();
        setTagihans(tagihan);


        // Fetch pembayaran separately so errors don't affect tagihan display
        try {
          const pembayaran = await pembayaranService.getMyPembayaran();
          const map: { [tagihanId: number]: Pembayaran } = {};
          (pembayaran || []).forEach((p) => {
            if (!map[p.tagihanId]) {
              map[p.tagihanId] = p;
            }
          });
          setPembayaranMap(map);
        } catch (err) {
          console.error("Error fetching pembayaran:", err);
          setPembayaranMap({});
        }
      } catch (err: any) {
        console.error("Error fetching tagihan:", err);
        // Only show error if it's not a 404 (no data)
        if (err.response?.status !== 404) {
          setError(err.response?.data?.message || "Gagal memuat tagihan");
        }
        setTagihans([]);
        setPembayaranMap({});
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Cadangan sinkronisasi jika BroadcastChannel tidak tersedia
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (loading || appliedPayParam.current) return;
    const bayarTagihanId = Number(searchParams.get("bayar"));
    if (bayarTagihanId > 0 && tagihans.some((item) => item.id === bayarTagihanId)) {
      appliedPayParam.current = true;
      setSelectedTagihan(bayarTagihanId);
    }
  }, [loading, searchParams, tagihans]);

  useEffect(() => {
    if (selectedTagihan === null) return;
    const tagihan = tagihans.find((item) => item.id === selectedTagihan);
    if (!tagihan) return;
    setJumlahBayar(String(tagihan.jumlah));
  }, [selectedTagihan, tagihans]);

  useEffect(() => {
    if (!("BroadcastChannel" in window)) return;

    const channel = new BroadcastChannel("kosan-payment-status");
    channel.onmessage = (event) => {
      if (event.data?.type !== "PAYMENT_STATUS_CHANGED") return;

      Promise.all([
        tagihanService.getMyTagihan(),
        pembayaranService.getMyPembayaran(),
      ]).then(([tagihans, payments]) => {
        setTagihans(tagihans);
        const map: { [tagihanId: number]: Pembayaran } = {};
        (payments || []).forEach((payment) => {
          if (!map[payment.tagihanId]) map[payment.tagihanId] = payment;
        });
        setPembayaranMap(map);
        window.dispatchEvent(new Event("tenant-notifications-read"));
      });
    };

    return () => channel.close();
  }, []);

  const getTagihanStatus = (tagihan: Tagihan): "LUNAS" | "MENUNGGU_VERIFIKASI" | "BELUM_BAYAR" | "DITOLAK" => {
    if (tagihan.status === "LUNAS") return "LUNAS";

    const pembayaran = pembayaranMap[tagihan.id];
    if (!pembayaran) return "BELUM_BAYAR";

    if (pembayaran.status === "SUKSES") return "LUNAS";
    if (pembayaran.status === "MENUNGGU_VERIFIKASI") return "MENUNGGU_VERIFIKASI";
    if (pembayaran.status === "PENDING" && pembayaran.buktiTransfer) return "MENUNGGU_VERIFIKASI";
    if (pembayaran.status === "GAGAL") return "DITOLAK";

    return "BELUM_BAYAR";
  };

  const handlePayment = async (tagihan: Tagihan) => {
    if (!jumlahBayar || Number(jumlahBayar) !== tagihan.jumlah) {
      alert(
        `Jumlah pembayaran harus sesuai tagihan, yaitu Rp ${tagihan.jumlah.toLocaleString(
          "id-ID"
        )}`
      );
      return;
    }

    setSubmitting(true);
    try {
      const response = await pembayaranService.createPembayaran({
        tagihanId: tagihan.id,
        jumlah: Number(jumlahBayar),
        metode: "TRANSFER_BANK",
      });

      // Open Midtrans Snap payment UI if available
      if (response.data?.snapToken && window.snap) {
        window.snap.pay(response.data.snapToken, {
          onSuccess: function (_result: any) {
            alert("Pembayaran berhasil! Terima kasih.");
            setSelectedTagihan(null);
            setJumlahBayar("");
            tagihanService.getMyTagihan().then(setTagihans);
            pembayaranService.getMyPembayaran().then((data) => {
              const map: { [tagihanId: number]: Pembayaran } = {};
              (data || []).forEach((p) => {
                if (!map[p.tagihanId]) {
                  map[p.tagihanId] = p;
                }
              });
              setPembayaranMap(map);
            });
          },
          onPending: function (_result: any) {
            alert("Pembayaran sedang diproses. Silahkan selesaikan pembayaran Anda.");
          },
          onError: function (_result: any) {
            alert("Pembayaran gagal. Silahkan coba lagi.");
          },
          onClose: function () {
            setSubmitting(false);
          },
        });
      } else {
        alert("Pembayaran berhasil dibuat! Silahkan upload bukti transfer.");
        setSelectedTagihan(null);
        setJumlahBayar("");
        const data = await tagihanService.getMyTagihan();
        setTagihans(data);
        const pembayaran = await pembayaranService.getMyPembayaran();
        const map: { [tagihanId: number]: Pembayaran } = {};
        (pembayaran || []).forEach((p) => {
          if (!map[p.tagihanId]) {
            map[p.tagihanId] = p;
          }
        });
        setPembayaranMap(map);
        setSubmitting(false);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || "Gagal membuat pembayaran");
      setSubmitting(false);
    }
  };

  const handleUploadProof = (tagihanId: number) => {
    setProofTagihanId(tagihanId);
    document.getElementById("proof-upload-input")?.click();
  };

  const handleProofFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || proofTagihanId === null) return;
    if (!file.type.startsWith("image/")) {
      alert("File bukti harus berupa gambar.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert("Ukuran bukti maksimal 10 MB.");
      return;
    }

    const tagihan = tagihans.find((item) => item.id === proofTagihanId);
    if (!tagihan) return;

    setUploadingProof(true);
    try {
      let pembayaran = pembayaranMap[tagihan.id];

      if (!pembayaran) {
        const createResponse = await pembayaranService.createPembayaran({
          tagihanId: tagihan.id,
          jumlah: tagihan.jumlah,
          metode: "TRANSFER_BANK",
        });
        pembayaran = createResponse?.data?.pembayaran
          || createResponse?.pembayaran
          || createResponse?.data?.data?.pembayaran;
      }

      if (!pembayaran?.id) {
        throw new Error("Data pembayaran tidak ditemukan");
      }

      const buktiTransfer = await compressProofImage(file);
      await api.put(`/pembayaran/${pembayaran.id}/bukti`, { buktiTransfer });

      const pembayaranData = await pembayaranService.getMyPembayaran();
      const map: { [tagihanId: number]: Pembayaran } = {};
      (pembayaranData || []).forEach((item) => {
        if (!map[item.tagihanId]) map[item.tagihanId] = item;
      });
      setPembayaranMap(map);
      alert("Bukti transfer berhasil dikirim. Menunggu verifikasi admin.");
    } catch (error: any) {
      alert(error.response?.data?.message || error.message || "Gagal mengunggah bukti transfer");
    } finally {
      setUploadingProof(false);
      setProofTagihanId(null);
    }
  };

  const renderStatus = (tagihan: Tagihan) => {
    const status = getTagihanStatus(tagihan);
    const pembayaran = pembayaranMap[tagihan.id];
    const hasPendingPayment = pembayaran?.status === "PENDING" && !pembayaran.buktiTransfer;

    if (status === "LUNAS") {
      return (
        <Badge variant="success" size="sm">
          <CheckCircle size={13} className="inline mr-1 -mt-0.5" />
          Lunas
        </Badge>
      );
    }
    if (status === "MENUNGGU_VERIFIKASI") {
      return (
        <Badge variant="warning" size="sm">
          <Clock size={13} className="inline mr-1 -mt-0.5" />
          Menunggu Verifikasi
        </Badge>
      );
    }
    if (status === "DITOLAK") {
      return (
        <Badge variant="danger" size="sm">
          <XCircle size={13} className="inline mr-1 -mt-0.5" />
          Ditolak
        </Badge>
      );
    }
    return (
      <Badge variant="info" size="sm">
        <Clock size={13} className="inline mr-1 -mt-0.5" />
        {hasPendingPayment ? "Menunggu Pembayaran" : "Belum Bayar"}
      </Badge>
    );
  };

  if (loading) {
    return (
      <GlassPage className="min-h-screen p-4 md:p-6 lg:p-8">
        <p className="text-center" style={{ color: colors.text_secondary }}>Memuat...</p>
      </GlassPage>
    );
  }

  const totalTagihan = tagihans.reduce((sum, t) => sum + t.jumlah, 0);
  const totalLunas = tagihans
    .filter((t) => getTagihanStatus(t) === "LUNAS")
    .reduce((sum, t) => sum + t.jumlah, 0);
  const belumLunas = tagihans.filter((t) => getTagihanStatus(t) !== "LUNAS").length;

  return (
    <GlassPage className="min-h-screen p-4 md:p-6 lg:p-8">
      <input
        id="proof-upload-input"
        type="file"
        accept="image/*"
        onChange={handleProofFileChange}
        disabled={uploadingProof}
        style={{ display: "none" }}
      />
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-semibold mb-1" style={{ color: colors.text_primary, textAlign:"left" }}>
            Tagihan Saya
          </h1>
          <p className="text-sm" style={{ color: colors.text_secondary }}>
            Kelola dan bayar tagihan sewa Anda
          </p>
        </div>

        {error && (
          <div
            className="mb-6 flex items-start gap-3 rounded-xl px-4 py-3"
            style={{ backgroundColor: "#FEF2F2", border: "1px solid #FECACA" }}
          >
            <AlertCircle className="text-red-600 mt-0.5 flex-shrink-0" size={20} />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Ringkasan */}
        {tagihans.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <Card variant="elevated" padding="md">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium" style={{ color: colors.text_secondary }}>Total Tagihan</span>
                <ReceiptText size={18} style={{ color: colors.pink_primary }} />
              </div>
              <p className="text-2xl font-semibold" style={{ color: colors.pink_accent }}>
                Rp {totalTagihan.toLocaleString("id-ID")}
              </p>
              <p className="text-xs mt-1" style={{ color: colors.text_secondary }}>
                {tagihans.length} tagihan
              </p>
            </Card>
            <Card variant="elevated" padding="md">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium" style={{ color: colors.text_secondary }}>Sudah Lunas</span>
                <CheckCircle size={18} style={{ color: colors.pink_accent }} />
              </div>
              <p className="text-2xl font-semibold" style={{ color: colors.pink_accent }}>
                Rp {totalLunas.toLocaleString("id-ID")}
              </p>
              <p className="text-xs mt-1" style={{ color: colors.text_secondary }}>
                Terverifikasi
              </p>
            </Card>
            <Card variant="elevated" padding="md">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium" style={{ color: colors.text_secondary }}>Belum Lunas</span>
                <Clock size={18} style={{ color: colors.pink_accent }} />
              </div>
              <p className="text-2xl font-semibold" style={{ color: colors.pink_accent }}>
                {belumLunas} tagihan
              </p>
              <p className="text-xs mt-1" style={{ color: colors.text_secondary }}>
                Perlu diselesaikan
              </p>
            </Card>
          </div>
        )}

        {/* Daftar Tagihan */}
        {tagihans.length > 0 ? (
          <Card variant="elevated" padding="none" className="overflow-hidden mb-8">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead style={{ backgroundColor: colors.pink_light, borderBottom: `2px solid ${colors.border_soft}` }}>
                  <tr>
                    {["Jenis", "Nominal", "Jatuh Tempo", "Status", "Aksi"].map((head) => (
                      <th
                        key={head}
                        className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider"
                        style={{ color: colors.text_secondary }}
                      >
                        {head}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tagihans.map((tagihan, idx) => {
                    const status = getTagihanStatus(tagihan);
                    const pembayaran = pembayaranMap[tagihan.id];
                    const hasPendingPayment =
                      pembayaran?.status === "PENDING" && !pembayaran.buktiTransfer;

                    return (
                      <tr
                        key={tagihan.id}
                        style={{
                          borderBottom: idx < tagihans.length - 1 ? `1px solid ${colors.border_soft}` : undefined,
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.pink_light)}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium" style={{ color: colors.text_primary }}>
                          {formatJenisTagihan(tagihan)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold" style={{ color: colors.text_primary }}>
                          Rp {tagihan.jumlah.toLocaleString("id-ID")}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: colors.text_secondary }}>
                          {formatTanggalJatuhTempo(tagihan.jatuhTempo)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {renderStatus(tagihan)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {status === "BELUM_BAYAR" && hasPendingPayment ? (
                            <Button variant="secondary" size="sm" disabled={uploadingProof} onClick={() => handleUploadProof(tagihan.id)}>
                              <Upload size={14} /> {uploadingProof && proofTagihanId === tagihan.id ? "Mengunggah..." : "Upload Bukti"}
                            </Button>
                          ) : status === "BELUM_BAYAR" ? (
                            <Button variant="primary" size="sm" onClick={() => setSelectedTagihan(tagihan.id)}>
                              Bayar
                            </Button>
                          ) : status === "MENUNGGU_VERIFIKASI" && pembayaran && !pembayaran.buktiTransfer ? (
                            <Button variant="secondary" size="sm" disabled={uploadingProof} onClick={() => handleUploadProof(tagihan.id)}>
                              <Upload size={14} /> {uploadingProof && proofTagihanId === tagihan.id ? "Mengunggah..." : "Upload Bukti"}
                            </Button>
                          ) : status === "LUNAS" ? (
                            <span className="inline-flex items-center gap-1 font-medium" style={{ color: "#059669" }}>
                              <CheckCircle size={14} /> Lunas
                            </span>
                          ) : status === "DITOLAK" ? (
                            <Button variant="secondary" size="sm" disabled={uploadingProof} onClick={() => handleUploadProof(tagihan.id)}>
                              <Upload size={14} /> {uploadingProof && proofTagihanId === tagihan.id ? "Mengunggah..." : "Upload Bukti"}
                            </Button>
                          ) : (
                            <span style={{ color: colors.text_secondary }}>-</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        ) : (
          <Card variant="elevated" padding="lg" className="text-center mb-8">
            <ReceiptText size={40} className="mx-auto mb-3" style={{ color: colors.pink_primary }} />
            <p style={{ color: colors.text_secondary }}>Belum ada tagihan</p>
          </Card>
        )}

        {/* Payment History Section */}
        <div className="mt-10">
          <div className="flex items-center gap-2 mb-4">
            <History size={22} style={{ color: colors.pink_primary }} />
            <h2 className="text-2xl font-semibold" style={{ color: colors.text_primary, textAlign:"left" }}>
              Riwayat Pembayaran
            </h2>
          </div>
          <PaymentHistory
            pembayaran={Object.values(pembayaranMap)}
            onProofUploaded={() => {
              pembayaranService.getMyPembayaran().then((data) => {
                const map: { [tagihanId: number]: Pembayaran } = {};
                (data || []).forEach((p) => {
                  if (!map[p.tagihanId]) {
                    map[p.tagihanId] = p;
                  }
                });
                setPembayaranMap(map);
              });
            }}
          />
        </div>
      </div>

      {/* Modal Pembayaran */}
      {selectedTagihan !== null && (
        <div
          className="fixed inset-0 flex items-center justify-center p-4 z-50"
          style={{ backgroundColor: "rgba(41, 35, 42, 0.5)" }}
          onClick={() => !submitting && setSelectedTagihan(null)}
        >
          <div className="w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <Card variant="elevated" padding="lg">
              {(() => {
                const tagihan = tagihans.find((t) => t.id === selectedTagihan);
                if (!tagihan) return null;

                return (
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xl font-semibold" style={{ color: colors.text_primary, textAlign:"left" }}>
                        Pembayaran Tagihan
                      </h3>
                      <p className="text-sm mt-1" style={{ color: colors.text_secondary }}>
                        {formatJenisTagihan(tagihan)}
                      </p>
                    </div>

                    <div className="rounded-xl p-4" style={{ backgroundColor: colors.pink_light, border: `1px solid ${colors.border_soft}` }}>
                      <p className="text-xs font-medium uppercase tracking-wide" style={{ color: colors.text_secondary }}>
                        Jumlah Tagihan
                      </p>
                      <p className="text-2xl font-semibold mt-1" style={{ color: colors.pink_accent }}>
                        Rp {tagihan.jumlah.toLocaleString("id-ID")}
                      </p>
                    </div>

                    <Input
                      type="number"
                      label="Jumlah Pembayaran (Rp)"
                      value={jumlahBayar}
                      readOnly
                      placeholder={String(tagihan.jumlah)}
                      min={tagihan.jumlah}
                      fullWidth
                    />

                    <div
                      className="rounded-xl p-3 text-sm"
                      style={{ backgroundColor: colors.pink_light, border: `1px solid ${colors.border_soft}`, color: colors.text_secondary }}
                    >
                      <strong style={{ color: colors.text_primary }}>Metode:</strong> Virtual Account (Transfer Bank) via Midtrans
                    </div>

                    <div className="flex gap-3 pt-2">
                      <Button
                        variant="secondary"
                        fullWidth
                        onClick={() => setSelectedTagihan(null)}
                        disabled={submitting}
                      >
                        Batal
                      </Button>
                      <Button
                        variant="primary"
                        fullWidth
                        onClick={() => handlePayment(tagihan)}
                        disabled={submitting || !jumlahBayar}
                        loading={submitting}
                      >
                        {submitting ? "Memproses..." : "Bayar"}
                      </Button>
                    </div>
                  </div>
                );
              })()}
            </Card>
          </div>
        </div>
      )}
    </GlassPage>
  );
}
