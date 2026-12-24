import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number | string;
  note: string;
  icon: LucideIcon;
  color?: string;
}

const accent: Record<string, { bg: string; text: string; dot: string }> = {
  blue:   { bg: "rgba(59,130,246,0.15)",  text: "#1D4ED8", dot: "#3B82F6" },
  green:  { bg: "rgba(34,197,94,0.15)",   text: "#15803D", dot: "#22C55E" },
  red:    { bg: "rgba(244,63,94,0.15)",   text: "#BE123C", dot: "#F43F5E" },
  purple: { bg: "rgba(168,85,247,0.15)",  text: "#7E22CE", dot: "#A855F7" },
  orange: { bg: "rgba(249,115,22,0.15)",  text: "#C2410C", dot: "#F97316" },
  pink:   { bg: "rgba(255,255,255,0.18)",   text: "rgba(20,5,30,0.9)", dot: "#F19CBB" },
};

const fontUi   = '"Poppins", system-ui, sans-serif';
const fontDisp = '"Poppins", system-ui, sans-serif';

export default function StatCard({ title, value, note, icon: Icon, color = "pink" }: StatCardProps) {
  const c = accent[color] ?? accent.pink;
  return (
    <div style={{
      background: "rgba(255,255,255,0.55)",
      backdropFilter: "blur(40px) saturate(200%)",
      WebkitBackdropFilter: "blur(40px) saturate(200%)",
      border: "1px solid rgba(255,255,255,0.5)",
      borderRadius: 16,
      padding: "18px 20px",
      display: "flex",
      flexDirection: "column",
      gap: 12,
      transition: "box-shadow 160ms, transform 160ms",
      fontFamily: fontUi,
      boxShadow: "0 4px 20px rgba(180,60,100,0.1), inset 0 1px 0 rgba(60,10,40,0.5)",
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "rgba(60,10,40,0.65)" }}>{title}</span>
        <span style={{
          width: 36, height: 36, borderRadius: 10,
          display: "flex", alignItems: "center", justifyContent: "center",
          backgroundColor: c.bg, color: c.text, flexShrink: 0,
        }}>
          <Icon size={17} strokeWidth={1.8} />
        </span>
      </div>
      <strong style={{
        fontSize: "2rem", fontWeight: 700, lineHeight: 1,
        color: "rgba(20,5,30,0.9)", fontFamily: fontDisp,
      }}>
        {value}
      </strong>
      <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: "0.75rem", color: "rgba(60,10,40,0.65)" }}>
        <span style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: c.dot, flexShrink: 0 }} />
        {note}
      </div>
    </div>
  );
}
