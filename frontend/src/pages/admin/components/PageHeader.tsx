interface PageHeaderProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  children?: React.ReactNode;
}

export default function PageHeader({ title, subtitle, eyebrow, children }: PageHeaderProps) {
  return (
    <header style={{
      marginBottom: 32,
      display: "flex",
      flexDirection: "column",
      fontFamily: '"Manrope", system-ui, sans-serif',
    }}
    className="md:flex-row md:justify-between md:items-end md:gap-4"
    >
      <div style={{ flex: 1 }}>
        {eyebrow && (
          <p style={{ fontSize: "0.72rem", fontWeight: 700, color: "#E8215A", letterSpacing: "0.08em", marginBottom: 8 }}>
            {eyebrow}
          </p>
        )}
        <h1 style={{
          fontSize: "clamp(1.7rem, 4vw, 2.3rem)",
          fontWeight: 600,
          color: "#111111",
          margin: 0,
          lineHeight: 1.15,
          fontFamily: '"Playfair Display", Georgia, serif',
        }}>
          {title}
        </h1>
        {subtitle && (
          <p style={{ fontSize: "0.85rem", color: "#6E6672", marginTop: 6 }}>{subtitle}</p>
        )}
      </div>
      {children}
    </header>
  );
}
