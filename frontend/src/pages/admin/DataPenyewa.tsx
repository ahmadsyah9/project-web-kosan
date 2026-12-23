import { useState, useEffect } from "react";
import { Plus, Search, Trash2, Users } from "lucide-react";
import api from "../../lib/api";
import PageHeader from "./components/PageHeader";
import Status from "./components/Status";
import authService from "../../services/authServices";
import { Button, Input } from "../../components/UI";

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

const glassStyles = `
  .lg-glass {
    border-radius: 24px;
    background: linear-gradient(135deg, rgba(255,255,255,.0), rgba(255,255,255,.0) 55%, rgba(255,255,255,.0));
    -webkit-backdrop-filter: blur(1px) saturate(180%);
    backdrop-filter: blur(4px) saturate(180%);
    border: 1px solid rgba(255,255,255,.7);
    box-shadow:
      0 10px 30px rgba(217,107,145,.18),
      inset 0 1px 1px rgba(255,255,255,.95),
      inset 0 -8px 20px rgba(255,255,255,.12);
  }
  .lg-input input {
    background: rgba(255,255,255,.2) !important;
    -webkit-backdrop-filter: blur(4px) saturate(180%);
    backdrop-filter: blur(4px) saturate(180%);
    border-color: rgba(255,255,255,.8) !important;
    border-radius: 16px !important;
    box-shadow: 0 6px 20px rgba(217,107,145,.14), inset 0 1px 1px rgba(255,255,255,.95);
  }
  .lg-row { transition: background-color .2s ease; }
  .lg-row:hover { background-color: rgba(255,255,255,.3); }
`;

// Bola warna di belakang kaca, supaya efek tembusnya terlihat
function Background() {
  const blobs = [
    { color: colors.pink_primary, className: "w-96 h-96 -top-24 -left-20" },
    { color: colors.pink_soft, className: "w-[30rem] h-[30rem] top-1/3 -right-32" },
    { color: colors.pink_accent, className: "w-72 h-72 top-52 left-1/3 opacity-50" },
    { color: colors.pink_soft, className: "w-96 h-96 -bottom-24 left-10" },
  ];

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
      {blobs.map((blob, i) => (
        <div
          key={i}
          className={`absolute rounded-full blur-2xl ${blob.className}`}
          style={{ backgroundColor: blob.color }}
        />
      ))}
    </div>
  );
}

// Latar halaman bersama untuk tampilan loading, error, dan utama
function Page({ children }: { children: React.ReactNode }) {
  return (
    <main
      className="relative isolate min-h-screen p-4 md:p-6 lg:p-8"
      style={{ backgroundColor: colors.pink_light }}
    >
      <style>{glassStyles}</style>
      <Background />
      <div className="relative max-w-7xl mx-auto">{children}</div>
    </main>
  );
}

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
          setUsers(Array.isArray(usersRes.data.data) ? usersRes.data.data : []);
        } catch (userErr: any) {
          console.error("Users error:", userErr);
          setError(userErr.response?.data?.message || "Gagal load users");
        }

        // Fetch all sewas
        try {
          const sewasRes = await api.get("/sewa");
          setSewas(Array.isArray(sewasRes.data.data) ? sewasRes.data.data : []);
        } catch (sewaErr: any) {
          console.error("Sewas error:", sewaErr);
        }

        // Fetch all kamars
        try {
          const kamarsRes = await api.get("/kamar");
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
      <Page>
        <p className="text-center" style={{ color: colors.text_secondary }}>Memuat...</p>
      </Page>
    );
  }

  if (error) {
    return (
      <Page>
        <div className="lg-glass p-8 text-center">
          <p className="text-red-600 bg-red-50/60 p-4 rounded-2xl">{error}</p>
        </div>
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader title="Data penyewa" subtitle="Kelola identitas dan kamar yang ditempati.">
        <Button variant="primary" size="sm" className="self-start md:self-auto">
          <Plus size={16} /> Tambah penyewa
        </Button>
      </PageHeader>

      <div className="lg-input mb-5">
        <Input
          placeholder="Cari penyewa..."
          icon={<Search size={16} />}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          fullWidth
        />
      </div>

      <div className="lg-glass overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead
              style={{
                backgroundColor: "rgba(255,241,245,.35)",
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
                    className="lg-row"
                    style={{
                      borderBottom:
                        idx < rows.length - 1 ? `1px solid ${colors.border_soft}` : undefined,
                    }}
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
                        className="p-2 rounded-xl transition hover:bg-red-100/70 disabled:opacity-50"
                        style={{ color: "#dc2626" }}
                        title="Hapus penyewa"
                        aria-label={`Hapus ${row.name}`}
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
      </div>

      {/* Delete Confirmation Dialog */}
      {showDeleteDialog && (
        <div
          className="fixed inset-0 flex items-center justify-center p-4 z-50"
          style={{ backgroundColor: "rgba(41, 35, 42, 0.3)" }}
          onClick={() => deleting === null && setShowDeleteDialog(null)}
        >
          {/* Kaca dialog lebih pekat supaya peringatannya tetap terbaca */}
          <div
            className="lg-glass w-full max-w-sm p-6"
            style={{ background: "rgba(255,255,255,.75)", backdropFilter: "blur(16px)" }}
            onClick={(e) => e.stopPropagation()}
          >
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
          </div>
        </div>
      )}
    </Page>
  );
}