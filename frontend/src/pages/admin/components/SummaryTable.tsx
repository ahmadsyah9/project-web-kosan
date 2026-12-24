import Status from "./Status";

interface Row {
  name: string;
  room?: string;
  amount?: string;
  status: string;
}

interface SummaryTableProps {
  title: string;
  rows: Row[];
  kind: "tenant" | "payment";
}

export default function SummaryTable({
  title,
  rows,
  kind,
}: SummaryTableProps) {
  return (
    <section className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <div className="border-b border-gray-200 px-5 py-4">
        <h2 className="text-base font-medium text-gray-900" style={{ textAlign:"left" }}>{title}</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left px-5 py-3 text-gray-700 font-medium border-b border-gray-200">
                Nama
              </th>
              {kind === "tenant" ? (
                <th className="text-left px-5 py-3 text-gray-700 font-medium border-b border-gray-200">
                  Kamar
                </th>
              ) : (
                <th className="text-left px-5 py-3 text-gray-700 font-medium border-b border-gray-200">
                  Jumlah
                </th>
              )}
              <th className="text-left px-5 py-3 text-gray-700 font-medium border-b border-gray-200">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, 5).map((row, index) => (
              <tr
                key={`${row.name}-${index}`}
                className="border-b border-gray-200 hover:bg-gray-50"
              >
                <td className="px-5 py-3 font-medium text-gray-900">
                  {row.name}
                </td>
                {kind === "tenant" ? (
                  <td className="px-5 py-3 text-gray-700">
                    {row.room === "-" ? "-" : `Kamar ${row.room}`}
                  </td>
                ) : (
                  <td className="px-5 py-3 text-gray-700">{row.amount}</td>
                )}
                <td className="px-5 py-3">
                  <Status>{row.status}</Status>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && (
        <p className="text-center py-6 text-gray-500 text-sm">
          Belum ada data.
        </p>
      )}
    </section>
  );
}