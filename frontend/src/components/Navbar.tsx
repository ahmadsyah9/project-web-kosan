import { NavLink } from "react-router-dom";
import { DoorOpen, Menu, X, Bell, User } from "lucide-react";
import { useState } from "react";
import { getUserDisplayName, getUserEmail } from "../types/auth";
import type { AppUser } from "../types/auth";

const adminLinks = [
  ["Ringkasan", "/admin"],
  ["Data Penyewa", "/admin/penyewa"],
  ["Data Kamar", "/admin/kamar"],
  ["Pembayaran", "/admin/pembayaran"],
  ["Validasi Pembayaran", "/admin/pembayaran-validasi"],
  ["Laporan", "/admin/laporan"],
];

interface NavbarProps {
  mode?: "admin" | "tenant";
  onLogout?: () => void;
  hasLease?: boolean;
  user?: AppUser | null;
  notificationCount?: number;
}

export default function Navbar({
  mode = "tenant",
  onLogout,
  user,
  notificationCount = 0,
}: NavbarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileDropdown, setIsProfileDropdown] = useState(false);

  const tenantLinks = [
    ["Home", "/dashboard"],
    ["Kamar Saya", "/kamar-saya"],
    ["Notifikasi", "/notifikasi"],
    ["Tagihan", "/tagihan"],
    ["Riwayat Pembayaran", "/riwayat"],
    // ["Laporan Masalah", "/laporan-masalah"],
  ];

  const links = mode === "admin" ? adminLinks : tenantLinks;
  const closeMenu = () => setIsMenuOpen(false);
  const bookingNotifications = notificationCount;

  if (mode === "admin") {
    return (
      <header className="sticky top-0 z-50 bg-white border-b border-rose-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Brand */}
            <NavLink
              to="/admin"
              className="flex items-center gap-2 font-bold text-lg text-black hover:text-red-700 transition"
              aria-label="Kosan H. Dadang admin"
            >
              <span className="text-red-700">Kosan</span> H. Dadang
            </NavLink>

            {/* Desktop Navigation */}
            <nav
              className="flex items-center gap-1 lg:gap-2"
              aria-label="Navigasi admin"
              style={{ display: "flex" }}
            >
              {links.map(([label, href]) => (
                <NavLink
                  key={href}
                  to={href}
                  end={href === "/admin"}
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
            </nav>

            {/* Right Section: Notification Bell + Profile Dropdown */}
            <div className="flex items-center gap-4">
              {/* Notification Bell */}
              <NavLink
                to="/admin/booking-approval"
                className="relative p-2 rounded-lg text-gray-700 hover:bg-gray-100 transition"
                title="Verifikasi Pesanan"
              >
                <Bell size={20} strokeWidth={1.8} />
                {bookingNotifications > 0 && (
                  <div className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
                    {bookingNotifications}
                  </div>
                )}
              </NavLink>

              {/* Profile Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setIsProfileDropdown(!isProfileDropdown)}
                  className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 transition"
                  aria-label="Profile menu"
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-red-600 to-red-700 rounded-full flex items-center justify-center">
                    <User size={16} className="text-white" strokeWidth={2.5} />
                  </div>
                </button>

                {isProfileDropdown && (
                  <div className="absolute right-0 mt-2 bg-white rounded-lg shadow-lg border border-gray-200 py-2 w-48 z-50">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-sm font-medium text-gray-900">
                        {getUserDisplayName(user, "Admin")}
                      </p>
                      <p className="text-xs text-gray-500">
                        {getUserEmail(user)}
                      </p>
                    </div>
                    <NavLink
                      to="/admin"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      onClick={() => setIsProfileDropdown(false)}
                    >
                      Dashboard
                    </NavLink>
                    <NavLink
                      to="/admin/laporan"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      onClick={() => setIsProfileDropdown(false)}
                    >
                      Laporan
                    </NavLink>
                    <button
                      onClick={() => {
                        setIsProfileDropdown(false);
                        onLogout?.();
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2 border-t border-gray-100"
                    >
                      <DoorOpen size={16} strokeWidth={1.8} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Mobile: Hamburger Button */}
            <button
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle menu"
              aria-expanded={isMenuOpen}
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {/* Mobile: Dropdown Menu */}
          {isMenuOpen && (
            <nav
              className="md:hidden border-t border-gray-200 py-4 space-y-2"
              aria-label="Navigasi mobile admin"
            >
              {links.map(([label, href]) => (
                <NavLink
                  key={href}
                  to={href}
                  end={href === "/admin"}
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
              <NavLink
                to="/admin/booking-approval"
                className="block px-4 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100"
                onClick={closeMenu}
              >
                Verifikasi Pesanan
              </NavLink>
              <button
                className="w-full text-left px-4 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 flex items-center gap-2 border-t border-gray-200 mt-2"
                type="button"
                onClick={() => {
                  closeMenu();
                  onLogout?.();
                }}
              >
                <DoorOpen size={16} strokeWidth={1.8} />
                Logout
              </button>
            </nav>
          )}
        </div>
      </header>
    );
  }

  // Tenant Navbar (unchanged)
  return (
    <header className="sticky top-0 z-50 bg-white border-b border-rose-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <NavLink
            to="/dashboard"
            className="flex items-center gap-2 font-bold text-lg text-black hover:text-red-700 transition"
            aria-label="Kosan H. Dadang dashboard"
          >
            <span className="text-red-700">Kosan</span> H. Dadang
          </NavLink>

          {/* Desktop Navigation */}
          <nav
            className="flex items-center gap-1 lg:gap-2"
            aria-label="Navigasi penyewa"
            style={{ display: "flex" }}
          >
            {links.map(([label, href]) => (
              <NavLink
                key={href}
                to={href}
                end={href === "/dashboard"}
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
            <div className="relative">
              <button
                onClick={() => setIsProfileDropdown(!isProfileDropdown)}
                className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 transition ml-2"
                aria-label="Profile menu"
              >
                <div className="w-8 h-8 bg-gradient-to-br from-red-600 to-red-700 rounded-full flex items-center justify-center">
                  <User size={16} className="text-white" strokeWidth={2.5} />
                </div>
              </button>

              {isProfileDropdown && (
                <div className="absolute right-0 mt-2 bg-white rounded-lg shadow-lg border border-gray-200 py-2 w-48 z-50">
                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="text-sm font-medium text-gray-900">
                      {getUserDisplayName(user, "Penyewa")}
                    </p>
                    <p className="text-xs text-gray-500">
                      {getUserEmail(user)}
                    </p>
                  </div>
                  <NavLink
                    to="/profil"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => setIsProfileDropdown(false)}
                  >
                    Profil Saya
                  </NavLink>
                  <NavLink
                    to="/laporan-masalah"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => setIsProfileDropdown(false)}
                  >
                    Laporan Masalah
                  </NavLink>
                  <button
                    onClick={() => {
                      setIsProfileDropdown(false);
                      onLogout?.();
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2 border-t border-gray-100"
                  >
                    <DoorOpen size={16} strokeWidth={1.8} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </nav>

          <button
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {isMenuOpen && (
          <nav
            className="md:hidden border-t border-gray-200 py-4 space-y-2"
            aria-label="Navigasi mobile penyewa"
          >
            {links.map(([label, href]) => (
              <NavLink
                key={href}
                to={href}
                end={href === "/dashboard"}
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
            <NavLink
              to="/profil"
              className="block px-4 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100"
              onClick={closeMenu}
            >
              Profil Saya
            </NavLink>
            <button
              className="w-full text-left px-4 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 flex items-center gap-2 border-t border-gray-200 mt-2"
              type="button"
              onClick={() => {
                closeMenu();
                onLogout?.();
              }}
            >
              <DoorOpen size={16} strokeWidth={1.8} />
              Logout
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}
