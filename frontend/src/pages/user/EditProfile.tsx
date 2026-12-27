import { Card, GlassPage } from "../../components/GlassPage";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle, Camera } from "lucide-react";
import api from "../../lib/api";
import { Button, Input } from "../../components/UI";

const colors = {
  pink_primary: "#E88BA8",
  pink_soft: "#F8C8D8",
  pink_light: "#FFF1F5",
  pink_accent: "#D96B91",
  text_primary: "#29232A",
  text_secondary: "#77717A",
  border_soft: "#F2DCE5",
};

interface UserProfile {
  id: number;
  nama: string;
  email: string;
  noHp: string | null;
  noKtp: string | null;
  alamat: string | null;
  status: string;
}

export default function EditProfile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [avatar, setAvatar] = useState<string | null>(null);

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
        const avatarKey = `profile-avatar-${response.data.data.email}`;
        setAvatar(localStorage.getItem(avatarKey));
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

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("File harus berupa gambar");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setError("Ukuran foto maksimal 3 MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setAvatar(typeof reader.result === "string" ? reader.result : null);
    reader.readAsDataURL(file);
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

      if (profile?.email) {
        if (avatar) {
          localStorage.setItem(`profile-avatar-${profile.email}`, avatar);
        } else {
          localStorage.removeItem(`profile-avatar-${profile.email}`);
        }
      }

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
      <GlassPage className="min-h-screen p-4 md:p-6 lg:p-8">
        <p className="text-center" style={{ color: colors.text_secondary }}>Memuat...</p>
      </GlassPage>
    );
  }

  if (success) {
    return (
      <GlassPage className="min-h-screen p-4 flex items-center justify-center">
        <Card variant="elevated" padding="lg" className="text-center max-w-sm">
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4"
            style={{ backgroundColor: "#D1FAE5" }}
          >
            <CheckCircle className="text-green-600" size={32} />
          </div>
          <h2 className="text-xl font-semibold mb-2" style={{ color: colors.text_primary, textAlign:"left" }}>
            Data diri berhasil disimpan!
          </h2>
          <p style={{ color: colors.text_secondary }} className="text-sm">
            Mengalihkan ke profil...
          </p>
        </Card>
      </GlassPage>
    );
  }

  return (
    <GlassPage className="min-h-screen p-4 md:p-6 lg:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            to="/profil"
            className="inline-flex items-center gap-1.5 text-sm font-semibold mb-4 rounded-lg px-2 py-1 transition"
            style={{ color: colors.pink_accent }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.pink_soft)}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
          >
            <ArrowLeft size={16} /> Kembali
          </Link>
          <h1 className="text-3xl md:text-4xl font-semibold mb-1" style={{ color: colors.text_primary, textAlign:"left" }}>
            Lengkapi Data Diri
          </h1>
          <p className="text-sm" style={{ color: colors.text_secondary }}>
            Isi informasi di bawah untuk melanjutkan ke pemesanan kamar
          </p>
        </div>

        {/* Profile Info Card */}
        {profile && (
          <Card
            variant="outlined"
            padding="md"
            className="mb-6"
            style={{ borderColor: colors.border_soft }}
          >
            <div className="space-y-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.text_secondary }}>
                  Nama
                </p>
                <p className="font-semibold mt-1" style={{ color: colors.text_primary }}>
                  {profile.nama}
                </p>
              </div>
              <div style={{ borderTop: `2px solid ${colors.border_soft}` }} className="pt-3">
                <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.text_secondary }}>
                  Email
                </p>
                <p className="font-semibold mt-1" style={{ color: colors.text_primary }}>
                  {profile.email}
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Form */}
        <Card variant="elevated" padding="lg">
          <div className="flex items-center gap-4 pb-6 mb-6" style={{ borderBottom: `2px solid ${colors.border_soft}` }}>
            <div style={{ width: 72, height: 72, borderRadius: "50%", overflow: "hidden", backgroundColor: colors.pink_soft, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              {avatar ? (
                <img src={avatar} alt="Foto profil" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <Camera size={26} style={{ color: colors.pink_accent }} />
              )}
            </div>
            <div>
              <p className="text-sm font-semibold mb-1" style={{ color: colors.text_primary }}>Foto Profil</p>
              <label className="inline-block px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer" style={{ backgroundColor: colors.pink_light, color: colors.pink_accent }}>
                Pilih Foto
                <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
              </label>
            </div>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Nama */}
            <Input
              label="Nama"
              name="nama"
              value={formData.nama}
              onChange={handleChange}
              placeholder="Nama lengkap Anda"
              required
              fullWidth
            />

            {/* HP */}
            <Input
              label="Nomor HP"
              type="tel"
              name="noHp"
              value={formData.noHp}
              onChange={handleChange}
              placeholder="Contoh: 085123456789"
              required
              fullWidth
            />

            {/* KTP */}
            <Input
              label="Nomor KTP"
              name="noKtp"
              value={formData.noKtp}
              onChange={handleChange}
              placeholder="Nomor identitas"
              required
              fullWidth
            />

            {/* Alamat */}
            <div>
              <label className="block text-sm font-semibold mb-1.5" style={{ color: colors.text_primary }}>
                Alamat <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <textarea
                name="alamat"
                value={formData.alamat}
                onChange={handleChange}
                rows={4}
                placeholder="Jalan, nomor, kota, provinsi"
                className="w-full px-3 py-2 rounded-lg border-2 focus:outline-none resize-none text-sm"
                style={{
                  borderColor: colors.border_soft,
                  backgroundColor: "rgba(255,255,255,0.55)",
                  color: colors.text_primary,
                }}
                required
              />
            </div>

            {/* Error */}
            {error && (
              <div
                className="p-3 rounded-lg text-sm"
                style={{ backgroundColor: "#FEF2F2", border: "1px solid #FECACA", color: "#b91c1c" }}
              >
                {error}
              </div>
            )}

            {/* Buttons */}
            <div className="flex gap-3 pt-2" style={{ borderTop: `2px solid ${colors.border_soft}` }}>
              <Link
                to="/profil"
                className="flex-1 px-4 py-2.5 text-center rounded-lg text-sm font-semibold transition"
                style={{
                  backgroundColor: "rgba(255,255,255,0.55)",
                  color: colors.text_primary,
                  border: `2px solid ${colors.border_soft}`,
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.pink_light)}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "white")}
              >
                Batal
              </Link>
              <Button
                variant="primary"
                fullWidth
                type="submit"
                disabled={submitting}
                loading={submitting}
              >
                Simpan & Lanjutkan
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </GlassPage>
  );
}
