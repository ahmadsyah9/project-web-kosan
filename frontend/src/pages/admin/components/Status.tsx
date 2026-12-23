interface StatusProps {
  children?: string;
  status?: string;
}

export default function Status({ children, status }: StatusProps) {
  const displayStatus = children || status || "";

  if (!displayStatus) {
    return <span className="text-xs font-medium px-3 py-1 rounded-full bg-gray-100 text-gray-700">-</span>;
  }

  const statusStyles: Record<string, string> = {
    aktif: "bg-pink-100 text-pink-700",
    "belum lunas": "bg-pink-100 text-pink-700",
    "belum-lunas": "bg-pink-100 text-pink-700",
    pending: "bg-pink-50 text-pink-700",
    lunas: "bg-pink-100 text-pink-700",
    gagal: "bg-pink-100 text-pink-700",
    proses: "bg-pink-50 text-pink-700",
  };

  const key = displayStatus.toLowerCase().replace(/\s+/g, "-");
  const style = statusStyles[key] || "bg-gray-100 text-gray-700";

  return (
    <span className={`${style} text-xs font-medium px-3 py-1 rounded-full`}>
      {displayStatus}
    </span>
  );
}