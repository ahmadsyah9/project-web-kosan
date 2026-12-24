import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const styles: Record<string, { bg: string; color: string; border: string }> = {
  default: { bg: "rgba(255,255,255,0.2)",  color: "rgba(20,5,30,0.88)",   border: "rgba(255,255,255,0.4)" },
  success: { bg: "rgba(34,197,94,0.16)",   color: "rgba(20,5,30,0.9)",              border: "rgba(34,197,94,0.3)" },
  warning: { bg: "rgba(249,115,22,0.16)",  color: "rgba(20,5,30,0.9)",              border: "rgba(249,115,22,0.3)" },
  danger:  { bg: "rgba(244,63,94,0.16)",    color: "rgba(20,5,30,0.9)",              border: "rgba(244,63,94,0.3)" },
  info:    { bg: "rgba(255,255,255,0.55)",    color: "rgba(20,5,30,0.95)", border: "rgba(255,255,255,0.55)" },
};

const sizes: Record<string, { padding: string; fontSize: string }> = {
  sm: { padding: "2px 8px",  fontSize: "0.72rem" },
  md: { padding: "3px 10px", fontSize: "0.75rem" },
  lg: { padding: "5px 14px", fontSize: "0.85rem" },
};

const Badge: React.FC<BadgeProps> = ({ children, variant = 'default', size = 'md', className = '' }) => {
  const s = styles[variant] ?? styles.default;
  const z = sizes[size] ?? sizes.md;
  return (
    <span
      className={className}
      style={{
        display: "inline-block",
        borderRadius: 99,
        fontWeight: 600,
        whiteSpace: "nowrap",
        fontFamily: '"Poppins", system-ui, sans-serif',
        backgroundColor: s.bg,
        color: s.color,
        border: `1px solid ${s.border}`,
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        padding: z.padding,
        fontSize: z.fontSize,
        letterSpacing: "0.01em",
      }}
    >
      {children}
    </span>
  );
};

export default Badge;
