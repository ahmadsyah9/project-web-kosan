import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const colors = {
  pink_primary: '#E88BA8',
  pink_soft: '#F8C8D8',
  pink_light: '#FFF1F5',
  pink_accent: '#D96B91',
  text_primary: '#29232A',
  text_secondary: '#77717A',
  border_soft: '#F2DCE5',
};

const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'md',
  className = '',
}) => {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-1.5 text-base',
  };

  let badgeStyle: React.CSSProperties = {
    borderRadius: '20px',
    fontWeight: 600,
    display: 'inline-block',
    whiteSpace: 'nowrap',
  };

  let baseClassName = `${sizeClasses[size]} font-semibold rounded-full inline-block ${className}`;

  switch (variant) {
    case 'success':
      badgeStyle.backgroundColor = '#D1FAE5';
      badgeStyle.color = '#065F46';
      break;
    case 'warning':
      badgeStyle.backgroundColor = '#FEF3C7';
      badgeStyle.color = '#92400E';
      break;
    case 'danger':
      badgeStyle.backgroundColor = '#FEE2E2';
      badgeStyle.color = '#7F1D1D';
      break;
    case 'info':
      badgeStyle.backgroundColor = colors.pink_light;
      badgeStyle.color = colors.pink_primary;
      break;
    case 'default':
    default:
      badgeStyle.backgroundColor = colors.pink_soft;
      badgeStyle.color = colors.text_primary;
      break;
  }

  return (
    <span className={baseClassName} style={badgeStyle}>
      {children}
    </span>
  );
};

export default Badge;
