import React from 'react';

interface CardProps {
  children: React.ReactNode;
  variant?: 'default' | 'elevated' | 'outlined';
  padding?: 'sm' | 'md' | 'lg';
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

const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  padding = 'md',
  className = '',
}) => {
  const paddingClasses = {
    sm: 'p-3',
    md: 'p-6',
    lg: 'p-8',
  };

  let baseStyle: React.CSSProperties = {
    backgroundColor: 'white',
    borderRadius: '12px',
  };

  let className_base = `${paddingClasses[padding]} rounded-xl transition-shadow duration-200 ${className}`;

  if (variant === 'elevated') {
    className_base += ' shadow-md hover:shadow-lg';
    baseStyle.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.07)';
  } else if (variant === 'outlined') {
    className_base += ' border-2';
    baseStyle.border = `2px solid ${colors.border_soft}`;
    baseStyle.boxShadow = 'none';
  } else {
    className_base += ' shadow-sm';
    baseStyle.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.05)';
  }

  return (
    <div className={className_base} style={baseStyle}>
      {children}
    </div>
  );
};

export default Card;
