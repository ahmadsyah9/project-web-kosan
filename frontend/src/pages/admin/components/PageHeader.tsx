interface PageHeaderProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  children?: React.ReactNode;
  align?: "left" | "right";
}

export default function PageHeader({ title, subtitle, eyebrow, children, align = "left" }: PageHeaderProps) {
  return (
    <header style={{
      marginBottom: 32,
      display: "flex",
      flexDirection: "column",
      fontFamily: '"Poppins", system-ui, sans-serif',
    }}
    className="md:flex-row md:justify-between md:items-end md:gap-4"
    >
      <div style={{ flex: 1, textAlign: align }}>
        {eyebrow && (
          <p style={{ fontSize: "0.72rem", fontWeight: 700, color: "rgba(20,5,30,0.9)", letterSpacing: "0.08em", marginBottom: 8 }}>
            {eyebrow}
          </p>
        )}
        <h1 style={{
          textAlign:"left",
          fontSize: "clamp(1.7rem, 4vw, 2.3rem)",
          fontWeight: 700,
          color: "rgba(20,5,30,0.9)",
          margin: 0,
          lineHeight: 1.15,
          fontFamily: '"Poppins", system-ui, sans-serif',
        }}>
          {title}
        </h1>
        {subtitle && (
          <p style={{ fontSize: "0.85rem", color: "rgba(60,10,40,0.65)", marginTop: 6 }}>{subtitle}</p>
        )}
      </div>
      {children}
    </header>
  );
}
