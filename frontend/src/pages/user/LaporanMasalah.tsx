import { Card, GlassPage } from "../../components/GlassPage";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

// Isi nomor dengan format internasional, contoh: "628123456789"
const WHATSAPP_NUMBER = "";

const colors = {
  pink_primary: "#E88BA8",
  pink_soft: "#F8C8D8",
  pink_light: "#FFF1F5",
  pink_accent: "#D96B91",
  text_primary: "#29232A",
  text_secondary: "#77717A",
  border_soft: "#F2DCE5",
};

export default function LaporanMasalah() {
  const whatsappUrl = WHATSAPP_NUMBER
    ? `https://wa.me/${WHATSAPP_NUMBER}`
    : "https://wa.me/";

  return (
    <GlassPage className="min-h-screen p-4 md:p-6 lg:p-8">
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
            Hubungi Pemilik Kos
          </h1>
          <p className="text-sm" style={{ color: colors.text_secondary }}>
            Sampaikan kerusakan atau masalah kamar melalui WhatsApp.
          </p>
        </div>

        <Card variant="elevated" padding="lg" className="text-center">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center w-20 h-20 rounded-full transition hover:scale-105"
            style={{ backgroundColor: "#25D366", color: "white" }}
            aria-label="Buka WhatsApp"
          >
            <svg viewBox="0 0 32 32" width="44" height="44" fill="currentColor" aria-hidden="true">
              <path d="M16.01 3.2A12.74 12.74 0 0 0 5.2 22.16L3.5 28.43l6.42-1.68A12.73 12.73 0 1 0 16.01 3.2Zm0 23.3a10.58 10.58 0 0 1-5.39-1.47l-.39-.23-3.81 1 1.02-3.72-.25-.38A10.58 10.58 0 1 1 16 26.5Zm5.8-7.92c-.32-.16-1.88-.93-2.17-1.04-.29-.1-.5-.16-.71.16-.21.32-.82 1.04-1 1.25-.18.21-.37.24-.69.08-.32-.16-1.34-.49-2.55-1.57-.94-.84-1.58-1.87-1.76-2.19-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.55.16-.18.21-.32.32-.53.1-.21.05-.4-.03-.55-.08-.16-.71-1.71-.97-2.34-.26-.61-.52-.53-.71-.54h-.61c-.21 0-.55.08-.84.4-.29.32-1.1 1.08-1.1 2.63s1.13 3.05 1.29 3.26c.16.21 2.22 3.39 5.38 4.75.75.32 1.34.51 1.79.66.75.24 1.44.21 1.98.13.6-.09 1.88-.77 2.14-1.51.26-.74.26-1.38.18-1.51-.08-.13-.29-.21-.61-.37Z" />
            </svg>
          </a>
        </Card>
      </div>
    </GlassPage>
  );
}
