import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, AlertCircle, Upload, CheckCircle, Clock } from "lucide-react";
import { tagihanService, pembayaranService } from "../../services/tagihanService";
import PaymentHistory from "../../components/PaymentHistory";

interface Tagihan {
  id: number;
  sewaId: number;
  jenis: string;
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
  buktiTransfer?: string;
  catatanAdmin?: string;
  tanggalBayar?: string;
  createdAt: string;
}

declare global {
  interface Window {
    snap: any;
  }
}

export default function Tagihan() {
  const [tagihans, setTagihans] = useState<Tagihan[]>([]);
  const [pembayaranMap, setPembayaranMap] = useState<{ [tagihanId: number]: Pembayaran }>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedTagihan, setSelectedTagihan] = useState<number | null>(null);
  const [jumlahBayar, setJumlahBayar] = useState("");
  const [submitting, setSubmitting] = useState(false);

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

    // Setup polling untuk auto-update setiap 15 detik
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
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
    if (!jumlahBayar || Number(jumlahBayar) < tagihan.jumlah) {
      alert(
        `Jumlah pembayaran minimal harus Rp ${tagihan.jumlah.toLocaleString(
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
          onSuccess: function (result: any) {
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
          onPending: function (result: any) {
            alert("Pembayaran sedang diproses. Silahkan selesaikan pembayaran Anda.");
          },
          onError: function (result: any) {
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
    const pembayaran = pembayaranMap[tagihanId];
    if (!pembayaran) return;
    // Arahkan ke form upload bukti di bagian Riwayat Pembayaran
    const el = document.getElementById(`pembayaran-${pembayaran.id}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
        <p className="text-center text-gray-600">Memuat...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 text-red-700 hover:text-red-800 mb-4"
          >
            <ArrowLeft size={16} /> Kembali
          </Link>
          <h1 className="text-3xl font-semibold text-gray-900">Tagihan Saya</h1>
          <p className="text-gray-600 text-sm mt-1">Kelola dan bayar tagihan sewa Anda</p>
        </div>

        {error && (
          <div className="mb-6 flex items-start gap-3 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            <AlertCircle className="text-red-600 mt-0.5 flex-shrink-0" size={20} />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {tagihans.length > 0 ? (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Jenis
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Nominal
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Jatuh Tempo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {tagihans.map((tagihan) => {
                  const status = getTagihanStatus(tagihan);
                  const pembayaran = pembayaranMap[tagihan.id];
                  const hasPendingPayment =
                    pembayaran?.status === "PENDING" && !pembayaran.buktiTransfer;

                  return (
                    <tr key={tagihan.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {tagihan.jenis}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        Rp {tagihan.jumlah.toLocaleString("id-ID")}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {new Date(tagihan.jatuhTempo).toLocaleDateString("id-ID")}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
                            status === "LUNAS"
                              ? "bg-green-100 text-green-800"
                              : status === "MENUNGGU_VERIFIKASI"
                              ? "bg-yellow-100 text-yellow-800"
                              : status === "DITOLAK"
                              ? "bg-red-100 text-red-800"
                              : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {status === "LUNAS" && <CheckCircle size={14} />}
                          {status === "MENUNGGU_VERIFIKASI" && <Clock size={14} />}
                          {status === "LUNAS"
                            ? "Lunas"
                            : status === "MENUNGGU_VERIFIKASI"
                            ? "Menunggu Verifikasi"
                            : status === "DITOLAK"
                            ? "Ditolak"
                            : hasPendingPayment
                            ? "Menunggu Pembayaran"
                            : "Belum Bayar"}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                        {status === "BELUM_BAYAR" && hasPendingPayment ? (
                          <button
                            onClick={() => handleUploadProof(tagihan.id)}
                            className="text-blue-600 hover:text-blue-800 hover:bg-blue-50 px-3 py-1 rounded transition inline-flex items-center gap-1"
                          >
                            <Upload size={14} /> Upload Bukti
                          </button>
                        ) : status === "BELUM_BAYAR" ? (
                          <button
                            onClick={() => setSelectedTagihan(tagihan.id)}
                            className="text-red-600 hover:text-red-800 hover:bg-red-50 px-3 py-1 rounded transition"
                          >
                            Bayar
                          </button>
                        ) : status === "MENUNGGU_VERIFIKASI" && pembayaran && !pembayaran.buktiTransfer ? (
                          <button
                            onClick={() => handleUploadProof(tagihan.id)}
                            className="text-blue-600 hover:text-blue-800 hover:bg-blue-50 px-3 py-1 rounded transition inline-flex items-center gap-1"
                          >
                            <Upload size={14} /> Bukti
                          </button>
                        ) : status === "LUNAS" ? (
                          <span className="text-green-600 font-medium">✓ Lunas</span>
                        ) : status === "DITOLAK" ? (
                          <button
                            onClick={() => setSelectedTagihan(tagihan.id)}
                            className="text-orange-600 hover:text-orange-800 hover:bg-orange-50 px-3 py-1 rounded transition"
                          >
                            Bayar Ulang
                          </button>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-600">Belum ada tagihan</p>
          </div>
        )}

        {/* Payment History Section */}
        <div className="mt-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Riwayat Pembayaran</h2>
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
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Pembayaran Tagihan
            </h3>

            {(() => {
              const tagihan = tagihans.find((t) => t.id === selectedTagihan);
              if (!tagihan) return null;

              return (
                <div className="space-y-4">
                  <div className="bg-gray-50 rounded p-4">
                    <p className="text-sm text-gray-600">Jumlah Tagihan</p>
                    <p className="text-2xl font-bold text-gray-900">
                      Rp {tagihan.jumlah.toLocaleString("id-ID")}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Jumlah Pembayaran (Rp)
                    </label>
                    <input
                      type="number"
                      value={jumlahBayar}
                      onChange={(e) => setJumlahBayar(e.target.value)}
                      placeholder={String(tagihan.jumlah)}
                      min={tagihan.jumlah}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-700 text-sm"
                    />
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-sm text-blue-800">
                      <strong>Metode:</strong> Virtual Account (Transfer Bank) via Midtrans
                    </p>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      onClick={() => setSelectedTagihan(null)}
                      disabled={submitting}
                      className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium text-sm transition-colors disabled:opacity-50"
                    >
                      Batal
                    </button>
                    <button
                      onClick={() => handlePayment(tagihan)}
                      disabled={submitting || !jumlahBayar}
                      className="flex-1 px-4 py-2 bg-red-700 text-white rounded-lg hover:bg-red-800 font-medium text-sm transition-colors disabled:bg-gray-400"
                    >
                      {submitting ? "Memproses..." : "Bayar"}
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </main>
  );
}
