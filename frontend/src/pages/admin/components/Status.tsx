interface StatusProps {
  children: string;
}

export default function Status({ children }: StatusProps) {
  const statusStyles: Record<string, string> = {
    aktif: "bg-green-100 text-green-700",
    "belum-lunas": "bg-red-100 text-red-700",
    pending: "bg-yellow-100 text-yellow-700",
    lunas: "bg-green-100 text-green-700",
    gagal: "bg-red-100 text-red-700",
    proses: "bg-yellow-100 text-yellow-700",
  };

  const key = children.toLowerCase().replace(/\s+/g, "-");
  const style = statusStyles[key] || "bg-gray-100 text-gray-700";

  return (
    <span className={`${style} text-xs font-medium px-3 py-1 rounded-full`}>
      {children}
    </span>
  );
}