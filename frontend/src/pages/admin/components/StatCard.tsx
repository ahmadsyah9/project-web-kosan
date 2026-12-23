import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number | string;
  note: string;
  icon: LucideIcon;
  color?: string;
}

const accent: Record<string, { bg: string; text: string; dot: string }> = {
  blue:   { bg: "#EFF6FF", text: "#1D4ED8", dot: "#3B82F6" },
  green:  { bg: "#F0FDF4", text: "#15803D", dot: "#22C55E" },
  red:    { bg: "#FFF1F2", text: "#BE123C", dot: "#F43F5E" },
  purple: { bg: "#FAF5FF", text: "#7E22CE", dot: "#A855F7" },
  orange: { bg: "#FFF7ED", text: "#C2410C", dot: "#F97316" },
  pink:   { bg: "#FFF6F9", text: "#E8215A", dot: "#F19CBB" },
};

export default function StatCard({ title, value, note, icon: Icon, color = "pink" }: StatCardProps) {
  const c = accent[color] ?? accent.pink;
  return (
    <div style={{
      backgroundColor: "#FFFFFF",
      border: "1px solid #EFDAE6",
      borderRadius: 16,
      padding: "18px 20px",
      display: "flex",
      flexDirection: "column",
      gap: 12,
      transition: "box-shadow 160ms ease",
      fontFamily: '"Manrope", system-ui, sans-serif',
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "#6E6672" }}>{title}</span>
        <span style={{
          width: 36, height: 36, borderRadius: 10,
          display: "flex", alignItems: "center", justifyContent: "center",
          backgroundColor: c.bg, color: c.text, flexShrink: 0,
        }}>
          <Icon size={17} strokeWidth={1.8} />
        </span>
      </div>
      <strong style={{
        fontSize: "2rem",
        fontWeight: 700,
        lineHeight: 1,
        color: "#111111",
        fontFamily: '"Playfair Display", Georgia, serif',
      }}>
        {value}
      </strong>
      <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: "0.75rem", color: "#6E6672" }}>
        <span style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: c.dot, flexShrink: 0 }} />
        {note}
      </div>
    </div>
  );
}
