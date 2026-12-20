import { ArrowDownRight, ArrowUpRight } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string;
  note: string;
  icon: React.ComponentType<{ size: number; strokeWidth: number }>;
  index: number;
}

export default function StatCard({
  label,
  value,
  note,
  icon: Icon,
  index,
}: StatCardProps) {
  return (
    <div className="bg-pink-50 border border-pink-200 rounded-lg p-4 flex flex-col gap-3 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-center">
        <span className="text-sm text-gray-700 font-medium">{label}</span>
        <span className="text-pink-500">
          <Icon size={18} strokeWidth={1.8} />
        </span>
      </div>
      <strong className="text-2xl md:text-3xl text-gray-900">{value}</strong>
      <div className="flex items-center gap-1 text-xs text-gray-600">
        {index === 1 ? (
          <ArrowDownRight size={14} />
        ) : (
          <ArrowUpRight size={14} />
        )}
        {note}
      </div>
    </div>
  );
}