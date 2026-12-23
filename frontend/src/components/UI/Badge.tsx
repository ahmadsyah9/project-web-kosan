import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const styles: Record<string, { bg: string; color: string }> = {
  default: { bg: "#F5F5F5",  color: "#3F3B42" },
  success: { bg: "#F0FDF4",  color: "#15803D" },
  warning: { bg: "#FFF7ED",  color: "#C2410C" },
  danger:  { bg: "#FFF1F2",  color: "#BE123C" },
  info:    { bg: "#FFF6F9",  color: "#E8215A" },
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
        fontFamily: '"Manrope", system-ui, sans-serif',
        backgroundColor: s.bg,
        color: s.color,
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
