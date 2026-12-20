import { NavLink } from "react-router-dom";
import { DoorOpen, Menu, X } from "lucide-react";
import { useState } from "react";

const adminLinks = [
  ["Ringkasan", "/admin"],
  ["Data Penyewa", "/admin/penyewa"],
  ["Data Kamar", "/admin/kamar"],
  ["Verifikasi Pesanan", "/admin/booking-approval"],
  ["Pembayaran", "/admin/pembayaran"],
  ["Laporan", "/admin/laporan"],
];

interface NavbarProps {
  mode?: "admin" | "tenant";
  onLogout?: () => void;
  hasLease?: boolean;
}

export default function Navbar({ mode = "tenant", onLogout, hasLease }: NavbarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const tenantLinks = [
    ["Home", "/"],
    ["Profil Saya", "/profil"],
    ["Kamar Saya", "/kamar-saya"],
    ["Notifikasi", "/notifikasi"],
    ["Tagihan", "/tagihan"],
    ["Riwayat Pembayaran", "/riwayat"],
    ["Laporan Masalah", "/laporan-masalah"],
  ];

  const links = mode === "admin" ? adminLinks : tenantLinks;

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-rose-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <NavLink
            to={mode === "admin" ? "/admin" : "/"}
            className="flex items-center gap-2 font-bold text-lg text-black hover:text-red-700 transition"
            aria-label="Kosan H. Dadang beranda"
          >
            <span className="text-red-700">Kosan</span> H. Dadang
          </NavLink>

          {/* Desktop Navigation */}
          <nav
            className="hidden md:flex items-center gap-1 lg:gap-2"
            aria-label={mode === "admin" ? "Navigasi admin" : "Navigasi penyewa"}
          >
            {links.map(([label, href]) => (
              <NavLink
                key={href}
                to={href}
                end={href === "/" || href === "/admin"}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? "bg-rose-100 text-red-700"
                      : "text-gray-700 hover:bg-gray-100"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
            <button
              className="ml-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 flex items-center gap-2 transition"
              type="button"
              onClick={() => onLogout?.()}
            >
              <DoorOpen size={16} strokeWidth={1.8} />
              Keluar
            </button>
          </nav>

          {/* Mobile/Tablet: Hamburger Button */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile/Tablet: Dropdown Menu */}
        {isMenuOpen && (
          <nav
            className="md:hidden border-t border-gray-200 py-4 space-y-2"
            aria-label={mode === "admin" ? "Navigasi mobile admin" : "Navigasi mobile penyewa"}
          >
            {links.map(([label, href]) => (
              <NavLink
                key={href}
                to={href}
                end={href === "/" || href === "/admin"}
                className={({ isActive }) =>
                  `block px-4 py-2 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? "bg-rose-100 text-red-700"
                      : "text-gray-700 hover:bg-gray-100"
                  }`
                }
                onClick={closeMenu}
              >
                {label}
              </NavLink>
            ))}
            <button
              className="w-full text-left px-4 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 flex items-center gap-2 transition"
              type="button"
              onClick={() => {
                closeMenu();
                onLogout?.();
              }}
            >
              <DoorOpen size={16} strokeWidth={1.8} />
              Keluar
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}