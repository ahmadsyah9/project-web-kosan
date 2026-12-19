import { useState } from "react";
import { LockKeyhole } from "lucide-react";
import { formatCurrency, toggleRoom, useKosanStore } from "../../lib/kosanStore";
import PageHeader from "./components/PageHeader";

export default function DataKamar() {
  const store = useKosanStore();
  const [error, setError] = useState("");
  const occupied = store.rooms.filter(
    (room) => room.status === "occupied"
  ).length;

  function handleToggle(roomId: string) {
    const result = toggleRoom(roomId);
    if (!result.ok) setError(result.message);
    else setError("");
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <PageHeader
          title="Data kamar"
          subtitle="Pantau ketersediaan kamar di seluruh area kos."
        />

        <section className="mb-6 grid grid-cols-3 gap-3 md:gap-4 max-w-xl">
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <span className="text-xs text-gray-500 font-medium uppercase">
              Total kamar
            </span>
            <strong className="text-2xl md:text-3xl text-gray-900 block mt-1">
              {store.rooms.length}
            </strong>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <span className="text-xs text-gray-500 font-medium uppercase">Terisi</span>
            <strong className="text-2xl md:text-3xl text-pink-600 block mt-1">
              {occupied}
            </strong>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <span className="text-xs text-gray-500 font-medium uppercase">Kosong</span>
            <strong className="text-2xl md:text-3xl text-green-600 block mt-1">
              {store.rooms.length - occupied}
            </strong>
          </div>
        </section>

        <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
          {store.rooms.map((room) => (
            <button
              key={room.id}
              type="button"
              onClick={() => handleToggle(room.id)}
              disabled={Boolean(room.leaseId)}
              className={`p-4 rounded-lg border transition-all text-center ${
                room.status === "occupied"
                  ? "bg-pink-50 border-pink-200"
                  : "bg-green-50 border-green-200"
              } ${
                room.leaseId ? "opacity-60 cursor-not-allowed" : "hover:shadow-md"
              }`}
            >
              <div className="text-2xl md:text-3xl font-bold text-pink-600">
                {room.number}
              </div>
              <div
                className={`text-xs font-semibold mt-1 ${
                  room.status === "occupied" ? "text-pink-700" : "text-green-700"
                }`}
              >
                {room.status === "occupied" ? "Terisi" : "Kosong"}
              </div>
              <p className="text-xs text-gray-600 mt-1">
                {formatCurrency(room.priceMonthly)} /bulan
              </p>
              <span className="text-xs text-gray-500 flex items-center justify-center gap-1 mt-2">
                {room.leaseId ? (
                  <>
                    <LockKeyhole size={11} /> Terkunci
                  </>
                ) : (
                  "Klik untuk ubah"
                )}
              </span>
            </button>
          ))}
        </section>

        {error && (
          <p className="mt-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
            {error}
          </p>
        )}
      </div>
    </main>
  );
}