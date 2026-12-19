import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { selectAdminTenants, useKosanStore } from "../../lib/kosanStore";
import PageHeader from "./components/PageHeader";
import Status from "./components/Status";

export default function DataPenyewa() {
  const store = useKosanStore();
  const [query, setQuery] = useState("");
  const rows = useMemo(
    () =>
      selectAdminTenants(store).filter((row) =>
        row.name.toLowerCase().includes(query.toLowerCase())
      ),
    [store, query]
  );

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <PageHeader
          title="Data penyewa"
          subtitle="Kelola identitas dan kamar yang ditempati."
        >
          <button className="bg-pink-600 hover:bg-pink-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors self-start md:self-auto">
            <Plus size={16} /> Tambah penyewa
          </button>
        </PageHeader>

        <div className="mb-5 flex flex-col md:flex-row md:items-center gap-3">
          <label className="relative flex-1 max-w-md">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nama penyewa..."
              className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-pink-400"
            />
          </label>
          <span className="text-xs text-gray-500">
            {rows.length} penyewa berprofil
          </span>
        </div>

        <section className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm whitespace-nowrap">
              <thead className="bg-pink-50 border-b border-pink-100">
                <tr>
                  <th className="text-left px-5 py-3 text-pink-700 font-semibold text-xs uppercase">No.</th>
                  <th className="text-left px-5 py-3 text-pink-700 font-semibold text-xs uppercase">Nama</th>
                  <th className="text-left px-5 py-3 text-pink-700 font-semibold text-xs uppercase hidden md:table-cell">No. HP</th>
                  <th className="text-left px-5 py-3 text-pink-700 font-semibold text-xs uppercase hidden lg:table-cell">No. KTP</th>
                  <th className="text-left px-5 py-3 text-pink-700 font-semibold text-xs uppercase">No. Kamar</th>
                  <th className="text-left px-5 py-3 text-pink-700 font-semibold text-xs uppercase">Status</th>
                  <th className="text-left px-5 py-3 text-pink-700 font-semibold text-xs uppercase">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr
                    key={`${row.name}-${index}`}
                    className="border-b border-gray-100 last:border-0 hover:bg-gray-50"
                  >
                    <td className="px-5 py-3 text-gray-600">{index + 1}</td>
                    <td className="px-5 py-3 font-medium text-gray-900">{row.name}</td>
                    <td className="px-5 py-3 text-gray-700 hidden md:table-cell">{row.phone}</td>
                    <td className="px-5 py-3 text-gray-700 hidden lg:table-cell">{row.ktp}</td>
                    <td className="px-5 py-3 text-gray-700">
                      {row.room === "-" ? "-" : `No. ${row.room}`}
                    </td>
                    <td className="px-5 py-3">
                      <Status>{row.status}</Status>
                    </td>
                    <td className="px-5 py-3">
                      <button className="text-pink-600 hover:text-pink-700 font-medium text-sm">
                        Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!rows.length && (
            <p className="text-center py-8 text-gray-500 text-sm">
              Belum ada data penyewa yang cocok.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}