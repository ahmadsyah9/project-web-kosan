import type { CSSProperties, ReactNode } from "react";

const css = `
  .lg-glass, .lg-page div[style*="background-color: white"] {
    border-radius: 24px !important;
    background: linear-gradient(135deg, rgba(255,255,255,.0), rgba(255,255,255,.0) 55%, rgba(255,255,255,.0)) !important;
    -webkit-backdrop-filter: blur(1px) saturate(180%);
    backdrop-filter: blur(4px) saturate(180%);
    border: 1px solid rgba(255,255,255,.7);
    box-shadow: 0 10px 30px rgba(217,107,145,.18), inset 0 1px 1px rgba(255,255,255,.95);
  }
  .lg-page input:not([type="radio"]), .lg-page textarea, .lg-page select,
  .lg-page button[style*="background-color: white"],
  .lg-page a[style*="background-color: white"],
  .lg-page label[style*="background-color: white"] {
    background-color: rgba(255,255,255,.2) !important;
    border: 1px solid rgba(255,255,255,.8) !important;
    border-radius: 16px !important;
    box-shadow: 0 6px 20px rgba(217,107,145,.14), inset 0 1px 1px rgba(255,255,255,.95);
  }
  .lg-page thead { background: rgba(255,241,245,.35) !important; }
  /* Popup dibuat lebih pekat supaya tetap terbaca */
  .lg-page .fixed .lg-glass { background: rgba(255,255,255,.8) !important; }
`;

const blobs = [
  { color: "#E88BA8", className: "w-96 h-96 -top-24 -left-20" },
  { color: "#F8C8D8", className: "w-[30rem] h-[30rem] top-1/3 -right-32" },
  { color: "#D96B91", className: "w-72 h-72 top-52 left-1/3 opacity-50" },
  { color: "#F8C8D8", className: "w-96 h-96 -bottom-24 left-10" },
];

export function GlassPage({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <main className={`lg-page relative isolate min-h-screen ${className}`} style={{ backgroundColor: "#FFF1F5" }}>
      <style>{css}</style>
      <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
        {blobs.map((b, i) => (
          <div key={i} className={`absolute rounded-full blur-2xl ${b.className}`} style={{ backgroundColor: b.color }} />
        ))}
      </div>
      {children}
    </main>
  );
}

const paddings = { none: "", sm: "p-3", md: "p-5", lg: "p-6" };

// Pengganti Card lama dengan props yang sama
export function Card({ padding = "md", className = "", style, children }: {
  variant?: string;
  padding?: keyof typeof paddings;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <div className={`lg-glass ${paddings[padding]} ${className}`} style={style}>
      {children}
    </div>
  );
}