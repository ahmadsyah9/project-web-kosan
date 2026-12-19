import { NavLink } from "react-router-dom";
import { DoorOpen } from "lucide-react";

const adminLinks: [string, string][] = [
  ["Ringkasan", "/admin"],
  ["Data Penyewa", "/admin/penyewa"],
  ["Data Kamar", "/admin/kamar"],
  ["Pembayaran", "/admin/pembayaran"],
  ["Laporan", "/admin/laporan"],
];

interface NavbarProps {
  mode?: "admin" | "tenant";
  onLogout?: () => void;
  hasLease?: boolean;
}

export default function Navbar({ mode = "tenant", onLogout, hasLease }: NavbarProps) {
  const tenantLinks: [string, string][] = [
    ["Selamat datang", "/"],
    ["Profil Saya", "/profil"],
    ["Kamar Saya", "/kamar-saya"],
    ["Tagihan", "/tagihan"],
    ["Riwayat Pembayaran", "/riwayat"],
    ...(hasLease ? [] : [["Pesan Kamar", "/pesan-kamar"]]),
  ];
  const links = mode === "admin" ? adminLinks : tenantLinks;
  return (
    <header className="site-header">
      <NavLink
        to={mode === "admin" ? "/admin" : "/"}
        className="brand"
        aria-label="Kosan H. Dadang beranda"
      >
        <span>Kosan</span> H. Dadang
      </NavLink>
      <nav
        className="main-nav"
        aria-label={mode === "admin" ? "Navigasi admin" : "Navigasi penyewa"}
      >
        {links.map(([label, href]) => (
          <NavLink
            key={href}
            to={href}
            end={href === "/" || href === "/admin"}
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
          >
            {label}
          </NavLink>
        ))}
        <button
          className="logout-button"
          type="button"
          onClick={() => onLogout?.()}
        >
          <DoorOpen size={15} strokeWidth={1.8} /> Keluar
        </button>
      </nav>
      <span className="nav-role">
        {mode === "admin"
          ? "Panel pemilik"
          : hasLease
            ? "Area penyewa"
            : "Belum punya kamar"}
      </span>
    </header>
  );
}
