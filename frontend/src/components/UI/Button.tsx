import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  loading?: boolean;
  children: React.ReactNode;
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

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    loading = false,
    className = '',
    disabled = false,
    children,
    ...props
  }, ref) => {

    const baseClasses = 'font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

    const sizeClasses = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-4 py-2 text-base',
      lg: 'px-6 py-3 text-lg',
    };

    let baseStyle: React.CSSProperties = {};
    let hoverStyle: React.CSSProperties = {};

    switch (variant) {
      case 'primary':
        baseStyle = { backgroundColor: colors.pink_primary, color: 'white' };
        hoverStyle = { backgroundColor: colors.pink_accent };
        break;
      case 'secondary':
        baseStyle = { backgroundColor: colors.pink_soft, color: colors.text_primary };
        hoverStyle = { backgroundColor: colors.pink_primary, color: 'white' };
        break;
      case 'outline':
        baseStyle = {
          border: `2px solid ${colors.pink_primary}`,
          color: colors.pink_primary,
          backgroundColor: 'white'
        };
        hoverStyle = { backgroundColor: colors.pink_light };
        break;
      case 'ghost':
        baseStyle = { color: colors.pink_primary, backgroundColor: 'transparent' };
        hoverStyle = { backgroundColor: colors.pink_light };
        break;
    }

    const widthClass = fullWidth ? 'w-full' : '';

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={`${baseClasses} ${sizeClasses[size]} ${widthClass} ${className}`}
        style={baseStyle}
        onMouseEnter={(e) => {
          if (!disabled && !loading) {
            Object.assign(e.currentTarget.style, hoverStyle);
          }
        }}
        onMouseLeave={(e) => {
          Object.assign(e.currentTarget.style, baseStyle);
        }}
        {...props}
      >
        {loading && <span className="inline-block animate-spin">⌛</span>}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
