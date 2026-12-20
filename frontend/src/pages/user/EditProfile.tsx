import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle } from "lucide-react";
import api from "../../lib/api";

interface EditProfileProps {
  accountId: string | number;
}

interface UserProfile {
  id: number;
  nama: string;
  email: string;
  noHp: string | null;
  noKtp: string | null;
  alamat: string | null;
  status: string;
}

export default function EditProfile({ accountId }: EditProfileProps) {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    nama: "",
    noHp: "",
    alamat: "",
    noKtp: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/user/profile");
        setProfile(response.data.data);
        setFormData({
          nama: response.data.data.nama || "",
          noHp: response.data.data.noHp || "",
          alamat: response.data.data.alamat || "",
          noKtp: response.data.data.noKtp || "",
        });
      } catch (err) {
        console.error("Error fetching profile:", err);
        setError("Gagal memuat profil");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      await api.put("/user/profile", {
        nama: formData.nama,
        noHp: formData.noHp,
        noKtp: formData.noKtp,
        alamat: formData.alamat,
      });

      setSuccess(true);
      setTimeout(() => {
        navigate("/profil", { replace: true });
      }, 2000);
    } catch (err: any) {
      setSubmitting(false);
      const errorMsg = err.response?.data?.message || "Gagal update profil";
      setError(errorMsg);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <p className="text-gray-600">Memuat...</p>
      </main>
    );
  }

  if (success) {
    return (
      <main className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">
        <div className="text-center max-w-sm">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
            <CheckCircle className="text-green-600" size={32} />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Data diri berhasil disimpan!</h2>
          <p className="text-gray-600 text-sm">Mengalihkan ke profil...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link to="/profil" className="inline-flex items-center gap-2 text-red-700 hover:text-red-800 mb-4 font-medium text-sm">
            <ArrowLeft size={16} /> Kembali
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Lengkapi Data Diri</h1>
          <p className="text-gray-600 mt-2">Isi informasi di bawah untuk melanjutkan ke pemesanan kamar</p>
        </div>

        {/* Profile Info */}
        {profile && (
          <div className="bg-white rounded-lg p-6 mb-6 border border-rose-100">
            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Nama</p>
                <p className="font-semibold text-gray-900">{profile.nama}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Email</p>
                <p className="font-semibold text-gray-900">{profile.email}</p>
              </div>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-lg p-6 md:p-8 space-y-6">
          {/* Nama */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Nama <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="nama"
              value={formData.nama}
              onChange={handleChange}
              placeholder="Nama lengkap Anda"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-700 focus:border-transparent"
              required
            />
            <p className="text-xs text-gray-500 mt-1">Nama sesuai identitas</p>
          </div>

          {/* HP */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Nomor HP <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              name="noHp"
              value={formData.noHp}
              onChange={handleChange}
              placeholder="08xx-xxxx-xxxx"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-700 focus:border-transparent"
              required
            />
            <p className="text-xs text-gray-500 mt-1">Contoh: 085123456789</p>
          </div>

          {/* KTP */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Nomor KTP <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="noKtp"
              value={formData.noKtp}
              onChange={handleChange}
              placeholder="Nomor identitas"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-700 focus:border-transparent"
              required
            />
            <p className="text-xs text-gray-500 mt-1">Nomor dari kartu identitas Anda</p>
          </div>

          {/* Alamat */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Alamat <span className="text-red-500">*</span>
            </label>
            <textarea
              name="alamat"
              value={formData.alamat}
              onChange={handleChange}
              rows={4}
              placeholder="Jalan, nomor, kota, provinsi"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-700 focus:border-transparent resize-none"
              required
            />
            <p className="text-xs text-gray-500 mt-1">Alamat tinggal yang lengkap</p>
          </div>

          {/* Error */}
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            <Link
              to="/profil"
              className="px-6 py-2.5 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition"
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 px-6 py-2.5 bg-red-700 hover:bg-red-800 disabled:bg-gray-300 text-white rounded-lg font-medium transition"
            >
              {submitting ? "Menyimpan..." : "Simpan & Lanjutkan"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
