import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { tagihanService, pembayaranService } from "../../services/tagihanService";

interface Tagihan {
  id: number;
  sewaId: number;
  jenis: string;
  jumlah: number;
  jatuhTempo: string;
  status: string;
}

export default function Tagihan() {
  const [tagihans, setTagihans] = useState<Tagihan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedTagihan, setSelectedTagihan] = useState<number | null>(null);
  const [jumlahBayar, setJumlahBayar] = useState("");
  const [metode, setMetode] = useState("TRANSFER_BANK");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchTagihan = async () => {
      try {
        setError("");
        const data = await tagihanService.getMyTagihan();
        setTagihans(data);
      } catch (err: any) {
        console.error("Error fetching tagihan:", err);
        setError(err.response?.data?.message || "Gagal memuat tagihan");
        setTagihans([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTagihan();

    // Setup polling untuk auto-update tagihan setiap 15 detik
    const interval = setInterval(fetchTagihan, 15000);
    return () => clearInterval(interval);
  }, []);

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
      await pembayaranService.createPembayaran({
        tagihanId: tagihan.id,
        jumlah: Number(jumlahBayar),
        metode: metode as any,
      });

      alert("Pembayaran berhasil dibuat! Admin akan memverifikasi pembayaran Anda.");
      setSelectedTagihan(null);
      setJumlahBayar("");
      setMetode("TRANSFER_BANK");

      // Refresh tagihan
      const data = await tagihanService.getMyTagihan();
      setTagihans(data);
    } catch (err: any) {
      alert(
        err.response?.data?.message || "Gagal membuat pembayaran"
      );
    } finally {
      setSubmitting(false);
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
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 text-red-700 hover:text-red-800 mb-4"
          >
            <ArrowLeft size={16} /> Kembali
          </Link>
          <h1 className="text-3xl font-semibold text-gray-900">Tagihan Saya</h1>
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
                    Jumlah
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
                {tagihans.map((tagihan) => (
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
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          tagihan.status === "LUNAS"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {tagihan.status === "LUNAS" ? "Lunas" : "Belum Lunas"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {tagihan.status === "BELUM_LUNAS" ? (
                        <button
                          onClick={() => setSelectedTagihan(tagihan.id)}
                          className="text-red-600 hover:text-red-800 hover:bg-red-50 px-3 py-1 rounded transition"
                        >
                          Bayar
                        </button>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-600">Belum ada tagihan</p>
          </div>
        )}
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

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Metode Pembayaran
                    </label>
                    <select
                      value={metode}
                      onChange={(e) => setMetode(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-700 text-sm"
                    >
                      <option value="TRANSFER_BANK">Transfer Bank</option>
                      <option value="E_WALLET">E-Wallet</option>
                      <option value="QRIS">QRIS</option>
                      <option value="TUNAI">Tunai</option>
                    </select>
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
