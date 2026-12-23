import { NavLink } from "react-router-dom";
import { DoorOpen, Menu, X, Bell, User } from "lucide-react";
import { useState } from "react";
import { getUserDisplayName, getUserEmail } from "../types/auth";
import type { AppUser } from "../types/auth";

// ── Token ──────────────────────────────────────────────
const T = {
  ink:       "#111111",
  inkSoft:   "#3F3B42",
  paper:     "#FFFFFF",
  blush:     "#FFF6F9",
  blushDeep: "#FBEDF3",
  roseLine:  "#EFDAE6",
  pinkVivid: "#E8215A",
  pinkMid:   "#F19CBB",
  textSub:   "#6E6672",
  fontUi:    '"Manrope", system-ui, sans-serif',
  fontDisp:  '"Playfair Display", Georgia, serif',
};

const css = `
  .nb-link        { padding: 6px 14px; border-radius: 8px; font-size: 0.85rem; font-weight: 600; transition: background 150ms, color 150ms; color: ${T.inkSoft}; }
  .nb-link:hover  { background: ${T.blush}; color: ${T.pinkVivid}; }
  .nb-link.active { background: ${T.blushDeep}; color: ${T.pinkVivid}; }
  .nb-drop        { display: block; width: 100%; text-align: left; padding: 10px 16px; border-radius: 8px; font-size: 0.85rem; font-weight: 500; color: ${T.inkSoft}; transition: background 150ms, color 150ms; }
  .nb-drop:hover  { background: ${T.blush}; color: ${T.pinkVivid}; }
  .nb-drop.red    { color: #DC2626; }
  .nb-drop.red:hover { background: #FFF1F2; color: #B91C1C; }
`;

const adminLinks  = [["Ringkasan","/admin"],["Data Penyewa","/admin/penyewa"],["Data Kamar","/admin/kamar"],["Pembayaran","/admin/pembayaran"],["Laporan","/admin/laporan"]];
const tenantLinks = [["Home","/dashboard"],["Kamar Saya","/kamar-saya"],["Tagihan","/tagihan"]];

interface NavbarProps {
  mode?: "admin" | "tenant";
  onLogout?: () => void;
  hasLease?: boolean;
  user?: AppUser | null;
  notificationCount?: number;
}

export default function Navbar({ mode = "tenant", onLogout, user, notificationCount = 0 }: NavbarProps) {
  const [menuOpen, setMenuOpen]       = useState(false);
  const [dropOpen, setDropOpen]       = useState(false);
  const isAdmin   = mode === "admin";
  const links     = isAdmin ? adminLinks : tenantLinks;
  const home      = isAdmin ? "/admin" : "/dashboard";
  const profileLinks = isAdmin
    ? [["Dashboard","/admin"],["Laporan","/admin/laporan"]]
    : [["Profil Saya","/profil"],["Laporan Masalah","/laporan-masalah"]];
  const mobileLinks = [...links, ...(isAdmin ? [["Verifikasi Pesanan","/admin/booking-approval"]] : profileLinks)];

  const logout = () => { setMenuOpen(false); setDropOpen(false); onLogout?.(); };

  return (
    <header style={{
      position: "sticky", top: 0, zIndex: 50,
      backgroundColor: "rgba(255,255,255,0.97)",
      borderBottom: `1px solid ${T.roseLine}`,
      backdropFilter: "blur(16px)",
      fontFamily: T.fontUi,
    }}>
      <style>{css}</style>
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 20px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>

        {/* Logo */}
        <NavLink to={home} style={{ display: "flex", alignItems: "center", gap: 4, textDecoration: "none" }}>
          <span style={{ fontFamily: T.fontDisp, fontWeight: 700, fontSize: "1.2rem", color: T.ink }}>Kosan</span>
          <span style={{ fontFamily: T.fontDisp, fontWeight: 600, fontSize: "1.2rem", color: T.pinkVivid }}> H. Dadang</span>
        </NavLink>

        {/* Nav desktop */}
        <nav style={{ display: "flex", alignItems: "center", gap: 4 }} className="hidden md:flex">
          {links.map(([label, href]) => (
            <NavLink key={href} to={href} end={href === home} className={({ isActive }) => `nb-link${isActive ? " active" : ""}`}>
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Kanan */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {/* Bell */}
          <NavLink
            to={isAdmin ? "/admin/booking-approval" : "/notifikasi"}
            style={{ position: "relative", padding: 8, borderRadius: 8, color: T.textSub, display: "flex" }}
          >
            <Bell size={20} strokeWidth={1.8} />
            {notificationCount > 0 && (
              <span style={{
                position: "absolute", top: -2, right: -2,
                backgroundColor: T.pinkVivid, color: "#fff",
                borderRadius: "99px", width: 18, height: 18,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "0.68rem", fontWeight: 700,
              }}>{notificationCount}</span>
            )}
          </NavLink>

          {/* Profile dropdown desktop */}
          <div style={{ position: "relative" }} className="hidden md:block">
            <button
              onClick={() => setDropOpen(!dropOpen)}
              style={{
                display: "flex", alignItems: "center", gap: 8,
                padding: "4px 12px 4px 4px",
                borderRadius: 99, border: `1px solid ${T.roseLine}`,
                backgroundColor: T.paper, cursor: "pointer",
              }}
            >
              <span style={{
                width: 28, height: 28, borderRadius: "50%",
                backgroundColor: T.pinkVivid,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <User size={14} color="#fff" strokeWidth={2.5} />
              </span>
              <span style={{ fontSize: "0.82rem", fontWeight: 700, color: T.ink }}>
                {getUserDisplayName(user, isAdmin ? "Admin" : "Penyewa")}
              </span>
            </button>

            {dropOpen && (
              <div style={{
                position: "absolute", right: 0, top: "calc(100% + 6px)", zIndex: 60,
                width: 220, backgroundColor: T.paper,
                border: `1px solid ${T.roseLine}`, borderRadius: 16,
                boxShadow: "0 8px 24px rgba(0,0,0,0.10)", padding: 6,
                fontFamily: T.fontUi,
              }}>
                <div style={{ padding: "10px 16px 10px", borderBottom: `1px solid ${T.roseLine}`, marginBottom: 4 }}>
                  <p style={{ fontSize: "0.85rem", fontWeight: 700, color: T.ink, margin: 0 }}>
                    {getUserDisplayName(user, isAdmin ? "Admin" : "Penyewa")}
                  </p>
                  <p style={{ fontSize: "0.75rem", color: T.textSub, margin: "2px 0 0" }}>{getUserEmail(user)}</p>
                </div>
                {profileLinks.map(([label, href]) => (
                  <NavLink key={href} to={href} className="nb-drop" onClick={() => setDropOpen(false)}>
                    {label}
                  </NavLink>
                ))}
                <div style={{ borderTop: `1px solid ${T.roseLine}`, marginTop: 4, paddingTop: 4 }}>
                  <button onClick={logout} className="nb-drop red" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <DoorOpen size={15} strokeWidth={1.8} /> Keluar
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Hamburger */}
          <button
            className="md:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            style={{ padding: 8, borderRadius: 8, color: T.inkSoft, cursor: "pointer", background: "none", border: "none" }}
            aria-label="Buka menu"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <nav style={{ borderTop: `1px solid ${T.roseLine}`, padding: "8px 20px 12px", fontFamily: T.fontUi }}>
          {mobileLinks.map(([label, href]) => (
            <NavLink key={href} to={href} className="nb-drop" onClick={() => setMenuOpen(false)}>{label}</NavLink>
          ))}
          <div style={{ borderTop: `1px solid ${T.roseLine}`, marginTop: 4, paddingTop: 4 }}>
            <button onClick={logout} className="nb-drop red" style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <DoorOpen size={15} strokeWidth={1.8} /> Keluar
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
