import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import api from "../../lib/api";

interface TagihanProps {
  accountId: string | number;
}

interface Tagihan {
  id: number;
  sewaId: number;
  jenis: string;
  jumlah: number;
  jatuhTempo: string;
  status: string;
}

export default function Tagihan({ accountId }: TagihanProps) {
  const [tagihans, setTagihans] = useState<Tagihan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTagihan = async () => {
      try {
        // TODO: Implement tagihan endpoint ketika tersedia
        // const response = await api.get("/tagihan");
        // setTagihans(response.data.data || []);
        setTagihans([]);
      } catch (err) {
        console.error("Error fetching tagihan:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTagihan();
  }, []);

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
          <Link to="/" className="inline-flex items-center gap-2 text-pink-600 hover:text-pink-700 mb-4">
            <ArrowLeft size={16} /> Kembali
          </Link>
          <h1 className="text-3xl font-semibold text-gray-900">Tagihan Saya</h1>
        </div>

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
    </main>
  );
}
