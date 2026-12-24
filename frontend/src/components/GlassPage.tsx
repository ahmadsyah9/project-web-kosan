import type { CSSProperties, ReactNode } from "react";

export const T = {
  ink:      "rgba(20, 5, 15, 0.9)",
  inkSoft:  "rgba(40, 10, 25, 0.7)",
  white:    "#FFFFFF",
  glass:    "rgba(255,255,255,0.55)",
  glassMid: "rgba(255,255,255,0.55)",
  glassHi:  "rgba(255,255,255,0.35)",
  border:   "rgba(255,255,255,0.45)",
  borderHi: "rgba(255,255,255,0.7)",
  pink:     "rgba(232,33,90,0.85)",
  pinkDeep: "rgba(255,255,255,0.55)",
  textSub:  "rgba(60,10,40,0.65)",
  fontUi:   '"Poppins", system-ui, sans-serif',
  fontDisp: '"Poppins", system-ui, sans-serif',
};

const css = `
  .gp-root {
    min-height: 100vh;
    font-family: ${T.fontUi};
    color: ${T.ink};
  }
  /* Glass card */
  .gp-card {
    background: ${T.glassMid};
    backdrop-filter: blur(40px) saturate(200%);
    -webkit-backdrop-filter: blur(40px) saturate(200%);
    border: 1px solid ${T.border};
    border-radius: 20px;
    box-shadow: 0 4px 24px rgba(180,60,100,0.12), inset 0 1px 0 ${T.borderHi};
    transition: box-shadow 200ms, transform 200ms;
  }
  .gp-card:hover {
    box-shadow: 0 10px 36px rgba(180,60,100,0.2), inset 0 1px 0 rgba(255,255,255,0.8);
    transform: translateY(-1px);
  }
  /* inputs */
  .gp-root input:not([type="file"]):not([type="checkbox"]):not([type="radio"]),
  .gp-root textarea, .gp-root select {
    background: rgba(255,255,255,0.2) !important;
    backdrop-filter: blur(12px) !important;
    -webkit-backdrop-filter: blur(12px) !important;
    border: 1px solid rgba(255,255,255,0.55) !important;
    border-radius: 12px !important;
    color: #1a0a12 !important;
    font-family: ${T.fontUi} !important;
    box-shadow: inset 0 1px 2px rgba(255,255,255,0.4) !important;
    transition: border-color 160ms, box-shadow 160ms !important;
  }
  .gp-root input:focus, .gp-root textarea:focus, .gp-root select:focus {
    outline: none !important;
    border-color: rgba(20,5,30,0.88) !important;
    box-shadow: 0 0 0 3px rgba(255,255,255,0.25), inset 0 1px 2px rgba(255,255,255,0.4) !important;
  }
  .gp-root input::placeholder, .gp-root textarea::placeholder { color: rgba(255,255,255,0.55); }
  /* table */
  .gp-root thead { background: rgba(255,255,255,0.2) !important; border-bottom: 1px solid rgba(255,255,255,0.35) !important; }
  .gp-root tbody tr { border-bottom: 1px solid rgba(255,255,255,0.12); transition: background 150ms; }
  .gp-root tbody tr:hover { background: rgba(255,255,255,0.55) !important; }
  /* back link */
  .gp-back {
    display: inline-flex; align-items: center; gap: 6px;
    font-size: .82rem; font-weight: 700;
    color: rgba(20,5,30,0.9);
    padding: 5px 12px; border-radius: 8px; margin-bottom: 20px;
    background: rgba(255,255,255,0.15);
    border: 1px solid rgba(255,255,255,0.35);
    text-decoration: none; transition: background 150ms;
  }
  .gp-back:hover { background: rgba(255,255,255,0.55); }
  /* filter pill */
  .gp-pill {
    padding: 6px 16px; border-radius: 99px;
    font-size: .82rem; font-weight: 600;
    background: rgba(255,255,255,0.15);
    border: 1.5px solid rgba(255,255,255,0.4);
    color: ${T.inkSoft}; cursor: pointer; transition: all 150ms;
    backdrop-filter: blur(8px);
  }
  .gp-pill:hover { background: rgba(255,255,255,0.55); border-color: rgba(255,255,255,0.7); }
  .gp-pill.active { background: rgba(255,255,255,0.25); color: #fff; border-color: rgba(255,255,255,0.5); }
  /* buttons */
  .gp-btn-primary {
    display: inline-flex; align-items: center; justify-content: center; gap: 7px;
    padding: 9px 20px; border-radius: 10px;
    background: rgba(20,5,15,0.78); color: #fff;
    font-weight: 700; font-size: .85rem; font-family: ${T.fontUi};
    border: 1px solid rgba(255,255,255,0.12); cursor: pointer;
    backdrop-filter: blur(12px); transition: background 160ms, transform 160ms;
  }
  .gp-btn-primary:hover { background: rgba(40,10,25,0.9); transform: translateY(-1px); box-shadow: 0 4px 14px rgba(20,5,15,0.3); }
  .gp-btn-primary:disabled { opacity:.5; cursor:not-allowed; transform:none; }
  .gp-btn-secondary {
    display: inline-flex; align-items: center; justify-content: center; gap: 7px;
    padding: 9px 20px; border-radius: 10px;
    background: rgba(255,255,255,0.15); color: ${T.inkSoft};
    font-weight: 600; font-size: .85rem; font-family: ${T.fontUi};
    border: 1.5px solid rgba(255,255,255,0.45); cursor: pointer;
    backdrop-filter: blur(12px); transition: all 160ms;
  }
  .gp-btn-secondary:hover { background: rgba(255,255,255,0.55); border-color: rgba(60,10,40,0.65); }
  .gp-btn-pink {
    display: inline-flex; align-items: center; justify-content: center; gap: 7px;
    padding: 9px 20px; border-radius: 10px;
    background: rgba(255,255,255,0.2); color: #fff;
    font-weight: 700; font-size: .85rem; font-family: ${T.fontUi};
    border: 1px solid rgba(255,255,255,0.55); cursor: pointer;
    backdrop-filter: blur(12px); transition: background 160ms, transform 160ms;
  }
  .gp-btn-pink:hover { background: rgba(255,255,255,0.55); transform: translateY(-1px); box-shadow: 0 4px 14px rgba(255,255,255,0.25); }
  .gp-btn-danger {
    display: inline-flex; align-items: center; justify-content: center; gap: 7px;
    padding: 9px 20px; border-radius: 10px;
    background: rgba(220,38,38,0.15); color: #DC2626;
    font-weight: 600; font-size: .85rem; font-family: ${T.fontUi};
    border: 1.5px solid rgba(220,38,38,0.35); cursor: pointer; transition: background 160ms;
  }
  .gp-btn-danger:hover { background: rgba(220,38,38,0.25); }
  /* modal */
  .gp-modal {
    background: rgba(255,255,255,0.55);
    backdrop-filter: blur(40px) saturate(200%);
    -webkit-backdrop-filter: blur(40px) saturate(200%);
    border: 1px solid rgba(255,255,255,0.55);
    border-radius: 24px;
    box-shadow: 0 20px 60px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.7);
  }
`;

export function GlassPage({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <main className={`gp-root ${className}`}>
      <style>{css}</style>
      {children}
    </main>
  );
}

const paddings: Record<string, string> = { none: "", sm: "12px", md: "20px", lg: "24px" };

export function Card({
  padding = "md", className = "", style, children,
}: {
  variant?: string; padding?: "none" | "sm" | "md" | "lg";
  className?: string; style?: CSSProperties; children: ReactNode;
}) {
  return (
    <div className={`gp-card ${className}`} style={{ padding: paddings[padding] ?? paddings.md, ...style }}>
      {children}
    </div>
  );
}
