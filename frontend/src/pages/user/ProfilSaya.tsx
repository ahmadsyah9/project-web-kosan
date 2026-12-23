import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, AlertCircle, CheckCircle, Clock, User, Mail, Phone, MapPin } from "lucide-react";
import api from "../../lib/api";
import userService from "../../services/userService";
import bookingService from "../../services/bookingService";
import { Card, Button, Badge } from "../../components/UI";
import type { User as UserType, Booking } from "../../types/auth";

const colors = {
  pink_primary: "#E88BA8",
  pink_soft: "#F8C8D8",
  pink_light: "#FFF1F5",
  pink_accent: "#D96B91",
  text_primary: "#29232A",
  text_secondary: "#77717A",
  border_soft: "#F2DCE5",
};

export default function ProfilSaya() {
  const [profile, setProfile] = useState<UserType | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const profileData = await userService.getProfile();
        setProfile(profileData);

        // Get user's bookings
        const bookingsData = await bookingService.getUserBookings();
        setBookings(bookingsData);
      } catch (err: any) {
        console.error("Error fetching data:", err);
        setError(err.response?.data?.message || "Gagal memuat data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen p-4 md:p-6 lg:p-8" style={{ backgroundColor: colors.pink_light }}>
        <p className="text-center" style={{ color: colors.text_secondary }}>Memuat...</p>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="min-h-screen p-4 md:p-6 lg:p-8" style={{ backgroundColor: colors.pink_light }}>
        <p className="text-center text-red-600">Gagal memuat profil</p>
      </main>
    );
  }

  const renderStatusBadge = (status: string) => {
    if (status === "PENDING_DATA") {
      return <Badge variant="warning" size="md"><AlertCircle size={14} className="inline mr-1 -mt-0.5" />Data Belum Lengkap</Badge>;
    }
    if (status === "PROFILE_COMPLETE") {
      return <Badge variant="info" size="md"><CheckCircle size={14} className="inline mr-1 -mt-0.5" />Siap Pesan Kamar</Badge>;
    }
    if (status === "ACTIVE_TENANT") {
      return <Badge variant="success" size="md"><CheckCircle size={14} className="inline mr-1 -mt-0.5" />Penyewa Aktif</Badge>;
    }
    return <Badge variant="default" size="md">{status}</Badge>;
  };

  const renderBookingStatusBadge = (status: string) => {
    if (status === "PENDING_APPROVAL") {
      return <Badge variant="warning" size="sm"><Clock size={12} className="inline mr-1 -mt-0.5" />Menunggu</Badge>;
    }
    if (status === "APPROVED") {
      return <Badge variant="success" size="sm"><CheckCircle size={12} className="inline mr-1 -mt-0.5" />Disetujui</Badge>;
    }
    if (status === "REJECTED") {
      return <Badge variant="danger" size="sm"><AlertCircle size={12} className="inline mr-1 -mt-0.5" />Ditolak</Badge>;
    }
    return <Badge variant="default" size="sm">{status}</Badge>;
  };

  return (
    <main className="min-h-screen p-4 md:p-6 lg:p-8" style={{ backgroundColor: colors.pink_light }}>
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-semibold mb-4 rounded-lg px-2 py-1 transition"
            style={{ color: colors.pink_accent }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = colors.pink_soft)}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
          >
            <ArrowLeft size={16} /> Kembali
          </Link>
          <h1 className="text-3xl md:text-4xl font-semibold mb-1" style={{ color: colors.text_primary }}>
            Profil Saya
          </h1>
          <p className="text-sm" style={{ color: colors.text_secondary }}>Lihat dan kelola informasi akun Anda</p>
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

        {/* Status Section */}
        <Card variant="elevated" padding="lg" className="mb-6">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.text_secondary }}>
                Status Akun Anda
              </p>
              <div className="mt-2.5">
                {renderStatusBadge(profile.status || "PENDING_DATA")}
              </div>
            </div>
            {profile.status === "PENDING_DATA" && (
              <Link to="/profil/edit">
                <Button variant="primary" size="sm">
                  Lengkapi Data
                </Button>
              </Link>
            )}
            {profile.status === "PROFILE_COMPLETE" && (
              <Link to="/pesan-kamar">
                <Button variant="primary" size="sm">
                  Pesan Kamar
                </Button>
              </Link>
            )}
          </div>
        </Card>

        {/* Profile Data Section */}
        <Card variant="elevated" padding="lg" className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold" style={{ color: colors.text_primary }}>
              Data Diri
            </h2>
            <Link to="/profil/edit" className="text-xs font-semibold transition" style={{ color: colors.pink_accent }} onMouseEnter={(e) => (e.currentTarget.style.textDecoration = "underline")} onMouseLeave={(e) => (e.currentTarget.style.textDecoration = "none")}>
              Edit
            </Link>
          </div>

          <div className="space-y-5">
            {/* Nama */}
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-lg" style={{ backgroundColor: colors.pink_light }}>
                <User size={16} style={{ color: colors.pink_primary }} />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.text_secondary }}>
                  Nama Lengkap
                </p>
                <p className="text-sm font-semibold mt-1" style={{ color: colors.text_primary }}>
                  {profile.nama}
                </p>
              </div>
            </div>

            {/* Email */}
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-lg" style={{ backgroundColor: colors.pink_light }}>
                <Mail size={16} style={{ color: colors.pink_primary }} />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.text_secondary }}>
                  Email
                </p>
                <p className="text-sm font-semibold mt-1" style={{ color: colors.text_primary }}>
                  {profile.email}
                </p>
              </div>
            </div>

            {/* HP */}
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-lg" style={{ backgroundColor: colors.pink_light }}>
                <Phone size={16} style={{ color: colors.pink_primary }} />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.text_secondary }}>
                  Nomor HP
                </p>
                <p className="text-sm font-semibold mt-1" style={{ color: colors.text_primary }}>
                  {profile.noHp || <span style={{ color: colors.text_secondary }}>Belum diisi</span>}
                </p>
              </div>
            </div>

            {/* KTP */}
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-lg" style={{ backgroundColor: colors.pink_light }}>
                <AlertCircle size={16} style={{ color: colors.pink_primary }} />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.text_secondary }}>
                  Nomor KTP
                </p>
                <p className="text-sm font-semibold mt-1" style={{ color: colors.text_primary }}>
                  {profile.noKtp || <span style={{ color: colors.text_secondary }}>Belum diisi</span>}
                </p>
              </div>
            </div>

            {/* Alamat */}
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-lg" style={{ backgroundColor: colors.pink_light }}>
                <MapPin size={16} style={{ color: colors.pink_primary }} />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.text_secondary }}>
                  Alamat
                </p>
                <p className="text-sm font-semibold mt-1" style={{ color: colors.text_primary }}>
                  {profile.alamat || <span style={{ color: colors.text_secondary }}>Belum diisi</span>}
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Bookings Section */}
        {bookings.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold mb-4" style={{ color: colors.text_primary }}>
              Pesanan Kamar
            </h2>
            <div className="space-y-4">
              {bookings.map((booking) => (
                <Card key={booking.id} variant="elevated" padding="lg">
                  <div className="flex items-start justify-between mb-4 pb-4" style={{ borderBottom: `2px solid ${colors.border_soft}` }}>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.text_secondary }}>
                        Pesanan #{booking.id}
                      </p>
                      <p className="text-lg font-semibold mt-1.5" style={{ color: colors.text_primary }}>
                        Kamar {booking.kamarId}
                      </p>
                    </div>
                    {renderBookingStatusBadge(booking.status)}
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.text_secondary }}>
                        Tanggal Masuk
                      </p>
                      <p className="font-semibold mt-1" style={{ color: colors.text_primary }}>
                        {new Date(booking.tanggalMasuk).toLocaleDateString("id-ID")}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.text_secondary }}>
                        Durasi
                      </p>
                      <p className="font-semibold mt-1" style={{ color: colors.text_primary }}>
                        {booking.durasiButlan} Bulan
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
