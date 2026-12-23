import { useState, useEffect } from "react";
import { Plus, Search, Trash2, Users } from "lucide-react";
import api from "../../lib/api";
import PageHeader from "./components/PageHeader";
import Status from "./components/Status";
import authService from "../../services/authServices";
import { Card, Button, Input } from "../../components/UI";

interface User {
  id: number;
  nama: string;
  email: string;
  noHp: string;
  noKtp: string | null;
  role: string;
}

interface Sewa {
  id: number;
  userId: number;
  kamarId: number;
  status: string;
}

interface Kamar {
  id: number;
  nomor: string;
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

export default function DataPenyewa() {
  const [users, setUsers] = useState<User[]>([]);
  const [sewas, setSewas] = useState<Sewa[]>([]);
  const [kamars, setKamars] = useState<Kamar[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState<number | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setError("");

        // Check if user is admin
        const currentUser = authService.getUser();
        if (!currentUser || currentUser.role !== "ADMIN") {
          setError("Anda harus login sebagai admin");
          setLoading(false);
          return;
        }

        // Fetch all users
        try {
          const usersRes = await api.get("/user");
          console.log("Users response:", usersRes.data);
          setUsers(Array.isArray(usersRes.data.data) ? usersRes.data.data : []);
        } catch (userErr: any) {
          console.error("Users error:", userErr);
          setError(userErr.response?.data?.message || "Gagal load users");
        }

        // Fetch all sewas
        try {
          const sewasRes = await api.get("/sewa");
          console.log("Sewas response:", sewasRes.data);
          setSewas(Array.isArray(sewasRes.data.data) ? sewasRes.data.data : []);
        } catch (sewaErr: any) {
          console.error("Sewas error:", sewaErr);
        }

        // Fetch all kamars
        try {
          const kamarsRes = await api.get("/kamar");
          console.log("Kamars response:", kamarsRes.data);
          setKamars(Array.isArray(kamarsRes.data.data) ? kamarsRes.data.data : []);
        } catch (kamarErr: any) {
          console.error("Kamars error:", kamarErr);
        }
      } catch (err: any) {
        console.error("Error fetching data:", err);
        setError(err.response?.data?.message || "Gagal memuat data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Setup polling untuk auto-update data setiap 15 detik tanpa reload
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleDeleteUser = async (userId: number) => {
    setDeleting(userId);
    try {
      await api.delete(`/user/${userId}`);
      setUsers(users.filter(u => u.id !== userId));
      setShowDeleteDialog(null);
    } catch (err: any) {
      alert(err.response?.data?.message || "Gagal menghapus penyewa");
    } finally {
      setDeleting(null);
    }
  };

  const rows = users
    .filter((user) => user.role === "PENYEWA")
    .filter((user) => user.nama.toLowerCase().includes(query.toLowerCase()))
    .map((user) => {
      const userSewa = sewas.find((s) => s.userId === user.id && s.status === "AKTIF");
      const kamar = userSewa ? kamars.find((k) => k.id === userSewa.kamarId) : null;

      return {
        id: user.id,
        no: String(user.id).padStart(2, "0"),
        name: user.nama,
        phone: user.noHp || "-",
        ktp: user.noKtp || "-",
        room: kamar?.nomor || "-",
        status: userSewa ? "Aktif" : "Belum pesan",
      };
    });

  if (loading) {
    return (
      <main className="min-h-screen p-4 md:p-6 lg:p-8" style={{ backgroundColor: colors.pink_light }}>
        <p className="text-center" style={{ color: colors.text_secondary }}>Memuat...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen p-4 md:p-6 lg:p-8" style={{ backgroundColor: colors.pink_light }}>
        <div className="max-w-7xl mx-auto">
          <Card variant="elevated" padding="lg" className="text-center">
            <p className="text-red-600 bg-red-50 p-4 rounded-lg">{error}</p>
          </Card>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-4 md:p-6 lg:p-8" style={{ backgroundColor: colors.pink_light }}>
      <div className="max-w-7xl mx-auto">
        <PageHeader
          title="Data penyewa"
          subtitle="Kelola identitas dan kamar yang ditempati."
        >
          <Button variant="primary" size="sm" className="self-start md:self-auto">
            <Plus size={16} /> Tambah penyewa
          </Button>
        </PageHeader>

        <div className="mb-5 flex flex-col md:flex-row md:items-center gap-3">
          <div className="flex-1">
            <Input
              placeholder="Cari penyewa..."
              icon={<Search size={16} />}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              fullWidth
            />
          </div>
        </div>

        <Card variant="elevated" padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead
                style={{
                  backgroundColor: colors.pink_light,
                  borderBottom: `2px solid ${colors.border_soft}`,
                }}
              >
                <tr>
                  {["No", "Nama", "HP", "KTP", "Kamar", "Status", "Aksi"].map((head) => (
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
                {rows.length > 0 ? (
                  rows.map((row, idx) => (
                    <tr
                      key={row.id}
                      style={{
                        borderBottom:
                          idx < rows.length - 1 ? `1px solid ${colors.border_soft}` : undefined,
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.pink_light)}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: colors.text_secondary }}>
                        {row.no}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium" style={{ color: colors.text_primary }}>
                        {row.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: colors.text_secondary }}>
                        {row.phone}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: colors.text_secondary }}>
                        {row.ktp}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium" style={{ color: colors.text_primary }}>
                        {row.room}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <Status status={row.status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <button
                          onClick={() => setShowDeleteDialog(row.id)}
                          disabled={deleting === row.id}
                          className="p-2 rounded-lg transition disabled:opacity-50"
                          style={{ color: "#dc2626" }}
                          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#FEE2E2")}
                          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                          title="Hapus penyewa"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="px-6 py-10 text-center">
                      <Users size={36} className="mx-auto mb-2" style={{ color: colors.pink_primary }} />
                      <span className="text-sm" style={{ color: colors.text_secondary }}>
                        Belum ada penyewa
                      </span>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Delete Confirmation Dialog */}
      {showDeleteDialog && (
        <div
          className="fixed inset-0 flex items-center justify-center p-4 z-50"
          style={{ backgroundColor: "rgba(41, 35, 42, 0.5)" }}
          onClick={() => deleting === null && setShowDeleteDialog(null)}
        >
          <div className="w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <Card variant="elevated" padding="lg">
              <h3 className="text-lg font-semibold mb-2" style={{ color: colors.text_primary }}>
                Hapus Penyewa?
              </h3>
              <p className="text-sm mb-6" style={{ color: colors.text_secondary }}>
                Penyewa dan semua data terkait (booking, sewa, tagihan) akan dihapus. Tindakan ini tidak bisa dibatalkan.
              </p>
              <div className="flex gap-3">
                <Button
                  variant="secondary"
                  fullWidth
                  onClick={() => setShowDeleteDialog(null)}
                  disabled={deleting !== null}
                >
                  Batal
                </Button>
                <Button
                  variant="primary"
                  fullWidth
                  onClick={() => handleDeleteUser(showDeleteDialog)}
                  disabled={deleting !== null}
                  loading={deleting === showDeleteDialog}
                  className="!bg-red-600 hover:!bg-red-700"
                >
                  {deleting === showDeleteDialog ? "Menghapus..." : "Hapus"}
                </Button>
              </div>
            </Card>
          </div>
        </div>
      )}
    </main>
  );
}
