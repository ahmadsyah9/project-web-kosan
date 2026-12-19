import { ArrowUpRight, Pencil, UserRound } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import {
  selectAccount,
  selectCurrentLease,
  selectCurrentRoom,
  selectDisplayName,
  selectProfile,
  useKosanStore,
} from "../../lib/kosanStore";

interface ProfilSayaProps {
  accountId: string | number;
}

export default function ProfilSaya({ accountId }: ProfilSayaProps) {
  const store = useKosanStore();
  const location = useLocation();
  const profile = selectProfile(store, accountId);
  const account = selectAccount(store, accountId);
  const lease = selectCurrentLease(store, accountId);
  const room = selectCurrentRoom(store, accountId);
  const displayName = selectDisplayName(store, accountId);

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8">
          <p className="text-xs font-semibold text-pink-500 uppercase tracking-wide mb-2">
            Akun penyewa
          </p>
          <h1 className="text-3xl md:text-4xl font-semibold text-gray-900">
            Profil saya
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Informasi identitas dan kontak Anda.
          </p>
        </header>

        {location.state?.saved && (
          <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-lg px-4 py-3 mb-5">
            <span className="text-green-600 font-semibold">✓</span>
            <p className="text-sm text-green-700">Profil berhasil diperbarui.</p>
          </div>
        )}

        {profile ? (
          <div className="bg-white border border-pink-200 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">Data diri</h2>
              <Link
                to="/profil/edit"
                className="inline-flex items-center gap-2 text-sm font-medium text-pink-600 hover:text-pink-700"
              >
                <Pencil size={14} /> Edit profil
              </Link>
            </div>

            <div className="p-5">
              {/* Profile person card */}
              <div className="flex items-center gap-4 pb-5 border-b border-gray-100">
                <div className="w-12 h-12 rounded-lg bg-pink-100 text-pink-600 flex items-center justify-center flex-shrink-0">
                  <UserRound size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{displayName}</h3>
                  <span
                    className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full mt-1 ${
                      lease
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {lease ? "Penyewa aktif" : "Belum menyewa"}
                  </span>
                </div>
              </div>

              {/* Profile details */}
              <dl className="text-sm divide-y divide-gray-100 mt-5">
                <div className="flex py-3">
                  <dt className="w-40 text-gray-500">Nomor HP</dt>
                  <dd className="text-gray-800">{profile.phone}</dd>
                </div>
                <div className="flex py-3">
                  <dt className="w-40 text-gray-500">Nomor KTP</dt>
                  <dd className="text-gray-800">{profile.ktp}</dd>
                </div>
                <div className="flex py-3">
                  <dt className="w-40 text-gray-500">Nomor kamar</dt>
                  <dd className="text-gray-800">
                    {room ? `Kamar No. ${room.number}` : "Belum memilih kamar"}
                  </dd>
                </div>
                <div className="flex py-3">
                  <dt className="w-40 text-gray-500">Status sewa</dt>
                  <dd className={lease ? "text-green-600 font-medium" : "text-gray-800"}>
                    {lease ? "Aktif" : "Belum aktif"}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        ) : (
          <div className="bg-white border border-dashed border-pink-300 rounded-xl p-10 text-center max-w-xl mx-auto">
            <div className="w-12 h-12 mx-auto rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center mb-3">
              <UserRound size={24} />
            </div>
            <strong className="text-gray-900 block">Profil belum diisi</strong>
            <p className="text-sm text-gray-600 mt-1">
              Isi data diri untuk melanjutkan pemesanan kamar.
            </p>
            <Link
              to="/pesan-kamar"
              className="inline-flex items-center gap-1 mt-4 bg-pink-600 hover:bg-pink-700 text-white text-sm font-medium px-4 py-2 rounded-lg"
            >
              Isi data diri <ArrowUpRight size={15} />
            </Link>
          </div>
        )}

        <aside className="mt-6 text-center">
          <a
            href="tel:085123456789"
            className="inline-flex items-center gap-1 text-sm font-medium text-pink-600 hover:text-pink-700"
          >
            Hubungi pemilik <ArrowUpRight size={14} />
          </a>
        </aside>
      </div>
    </main>
  );
}