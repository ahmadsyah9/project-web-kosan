import { NavLink } from "react-router-dom";
import { DoorOpen, Menu, X, Bell } from "lucide-react";
import { useState } from "react";
import { getUserAvatar, getUserAvatarKey, getUserDisplayName, getUserEmail } from "../types/auth";
import type { AppUser } from "../types/auth";

// ── Token ──────────────────────────────────────────────
const T = {
  ink:       "rgba(20,5,30,0.9)",
  inkSoft:   "rgba(20,5,30,0.88)",
  paper:     "#FFFFFF",
  blush:     "rgba(255,255,255,0.1)",
  blushDeep: "rgba(255,255,255,0.1)",
  roseLine:  "rgba(255,255,255,0.55)",
  pinkVivid: "rgba(20,5,30,0.9)",
  pinkMid:   "#F19CBB",
  textSub:   "rgba(60,10,40,0.65)",
  fontUi:    '"Poppins", system-ui, sans-serif',
  fontDisp:  '"Poppins", system-ui, sans-serif',
};

const css = `
  .nb-link        { padding: 6px 14px; border-radius: 8px; font-size: 0.85rem; font-weight: 600; transition: background 150ms, color 150ms; color: rgba(20,5,30,0.88); }
  .nb-link:hover  { background: rgba(255,255,255,0.55); color: rgba(20,5,30,0.95); }
  .nb-link.active { background: rgba(255,255,255,0.35); color: rgba(20,5,30,0.95); }
  .nb-drop        { display: block; width: 100%; text-align: left; padding: 10px 16px; border-radius: 8px; font-size: 0.85rem; font-weight: 500; color: rgba(20,5,30,0.88); transition: background 150ms, color 150ms; }
  .nb-drop:hover  { background: rgba(255,255,255,0.25); color: rgba(20,5,30,0.95); }
  .nb-drop.red    { color: #DC2626; }
  .nb-drop.red:hover { background: rgba(220,38,38,0.12); color: #B91C1C; }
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
  const [avatarVersion, setAvatarVersion] = useState(0);
  const isAdmin   = mode === "admin";
  const links     = isAdmin ? adminLinks : tenantLinks;
  const home      = isAdmin ? "/admin" : "/dashboard";
  const profileLinks = isAdmin
    ? [["Dashboard","/admin"],["Laporan","/admin/laporan"]]
    : [["Profil Saya","/profil"],["Laporan Masalah","/laporan-masalah"]];
  const mobileLinks = [...links, ...(isAdmin ? [["Verifikasi Pesanan","/admin/booking-approval"]] : profileLinks)];
  const displayName = getUserDisplayName(user, isAdmin ? "Admin" : "Penyewa");
  const avatar = avatarVersion >= 0 ? getUserAvatar(user) : null;
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "U";

  const logout = () => { setMenuOpen(false); setDropOpen(false); onLogout?.(); };

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith("image/") || file.size > 3 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        localStorage.setItem(getUserAvatarKey(user), reader.result);
        setAvatarVersion((version) => version + 1);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <header style={{
      position: "sticky", top: 0, zIndex: 50,
      backgroundColor: "rgba(255,255,255,0.55)",
      backdropFilter: "blur(40px) saturate(200%)",
      WebkitBackdropFilter: "blur(40px) saturate(200%)",
      borderBottom: "1px solid rgba(255,255,255,0.4)",
      fontFamily: T.fontUi,
    }}>
      <style>{css}</style>
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 20px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>

        {/* Logo */}
        <NavLink to={home} style={{ display: "flex", alignItems: "center", gap: 4, textDecoration: "none" }}>
          <span style={{ fontFamily: T.fontDisp, fontWeight: 700, fontSize: "1.2rem", color: T.ink }}>Kosan</span>
          <span style={{ fontFamily: T.fontDisp, fontWeight: 600, fontSize: "1.2rem", color: "rgba(20,5,30,0.9)" }}> H. Dadang</span>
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
            style={{ position: "relative", padding: 8, borderRadius: 8, color: "rgba(40,10,25,0.6)", display: "flex" }}
          >
            <Bell size={20} strokeWidth={1.8} />
            {notificationCount > 0 && (
              <span style={{
                position: "absolute", top: -2, right: -2,
                backgroundColor: "rgba(20,5,30,0.9)", color: "#fff",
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
                borderRadius: 99,
                border: "1px solid rgba(255,255,255,0.5)",
                background: "rgba(255,255,255,0.55)",
                backdropFilter: "blur(10px)",
                cursor: "pointer",
              }}
            >
              <span style={{
                width: 28, height: 28, borderRadius: "50%",
                overflow: "hidden",
                backgroundColor: "rgba(20,5,30,0.9)",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#fff",
                fontSize: "0.68rem",
                fontWeight: 800,
              }}>
                {avatar ? (
                  <img src={avatar} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : initials}
              </span>
              <span style={{ fontSize: "0.82rem", fontWeight: 700, color: T.ink }}>
                {getUserDisplayName(user, isAdmin ? "Admin" : "Penyewa")}
              </span>
            </button>

            {dropOpen && (
              <div style={{
                position: "absolute", right: 0, top: "calc(100% + 6px)", zIndex: 60,
                width: 220,
                background: "rgba(255,255,255,0.55)",
                backdropFilter: "blur(28px) saturate(200%)",
                WebkitBackdropFilter: "blur(28px) saturate(200%)",
                border: "1px solid rgba(255,255,255,0.5)", borderRadius: 16,
                boxShadow: "0 8px 32px rgba(180,60,100,0.18), inset 0 1px 0 rgba(60,10,40,0.5)",
                padding: 6, fontFamily: T.fontUi,
              }}>
                <div style={{ padding: "10px 16px", borderBottom: "1px solid rgba(255,255,255,0.55)", marginBottom: 4, display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 44, height: 44, borderRadius: "50%", overflow: "hidden", backgroundColor: "rgba(20,5,30,0.9)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, flexShrink: 0 }}>
                    {avatar ? <img src={avatar} alt="Foto profil" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : initials}
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <p style={{ fontSize: "0.85rem", fontWeight: 700, color: T.ink, margin: 0 }}>
                      {displayName}
                    </p>
                    <p style={{ fontSize: "0.75rem", color: "rgba(60,10,40,0.65)", margin: "2px 0 0", overflow: "hidden", textOverflow: "ellipsis" }}>{getUserEmail(user)}</p>
                    <label style={{ display: "inline-block", marginTop: 6, fontSize: "0.72rem", fontWeight: 700, color: T.ink, cursor: "pointer" }}>
                      Ganti foto
                      <input type="file" accept="image/*" onChange={handleAvatarChange} style={{ display: "none" }} />
                    </label>
                  </div>
                </div>
                {profileLinks.map(([label, href]) => (
                  <NavLink key={href} to={href} className="nb-drop" onClick={() => setDropOpen(false)}>
                    {label}
                  </NavLink>
                ))}
                <div style={{ borderTop: "1px solid rgba(255,255,255,0.55)", marginTop: 4, paddingTop: 4 }}>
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
            style={{ padding: 8, borderRadius: 8, color: "rgba(20,5,30,0.88)", cursor: "pointer", background: "rgba(255,255,255,0.55)", border: "1px solid rgba(255,255,255,0.4)" }}
            aria-label="Buka menu"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <nav style={{ background: "rgba(255,255,255,0.55)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", borderTop: "1px solid rgba(255,255,255,0.35)", padding: "8px 20px 12px", fontFamily: T.fontUi }}>
          {mobileLinks.map(([label, href]) => (
            <NavLink key={href} to={href} className="nb-drop" onClick={() => setMenuOpen(false)}>{label}</NavLink>
          ))}
          <div style={{ borderTop: "1px solid rgba(255,255,255,0.55)", marginTop: 4, paddingTop: 4 }}>
            <button onClick={logout} className="nb-drop red" style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <DoorOpen size={15} strokeWidth={1.8} /> Keluar
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
