import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import api from "../../lib/api";

interface ProfilSayaProps {
  accountId: string | number;
}

interface UserProfile {
  id: number;
  nama: string;
  email: string;
  noHp: string | null;
  alamat: string | null;
  noKtp: string | null;
  role: string;
}

export default function ProfilSaya({ accountId }: ProfilSayaProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/user/profile");
        setProfile(response.data.data);
      } catch (err) {
        console.error("Error fetching profile:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
        <p className="text-center text-gray-600">Memuat...</p>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
        <p className="text-center text-red-600">Gagal memuat profil</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Link to="/" className="inline-flex items-center gap-2 text-pink-600 hover:text-pink-700 mb-4">
            <ArrowLeft size={16} /> Kembali
          </Link>
          <h1 className="text-3xl font-semibold text-gray-900">Profil Saya</h1>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="space-y-6">
            {/* Nama */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nama Lengkap
              </label>
              <p className="text-gray-900">{profile.nama}</p>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <p className="text-gray-900">{profile.email}</p>
            </div>

            {/* HP */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nomor HP
              </label>
              <p className="text-gray-900">{profile.noHp || "-"}</p>
            </div>

            {/* KTP */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nomor KTP
              </label>
              <p className="text-gray-900">{profile.noKtp || "-"}</p>
            </div>

            {/* Alamat */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Alamat
              </label>
              <p className="text-gray-900">{profile.alamat || "-"}</p>
            </div>

            {/* Edit Button */}
            <div className="pt-4 border-t">
              <Link
                to="/profil/edit"
                className="inline-block px-6 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700"
              >
                Edit Profil
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
