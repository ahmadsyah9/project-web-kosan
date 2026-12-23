import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  fullWidth?: boolean;
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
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

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({
    label,
    error,
    helperText,
    fullWidth = false,
    size = 'md',
    icon,
    className = '',
    ...props
  }, ref) => {

    const sizeClasses = {
      sm: 'px-2.5 py-1.5 text-sm',
      md: 'px-3 py-2 text-base',
      lg: 'px-4 py-3 text-lg',
    };

    const widthClass = fullWidth ? 'w-full' : '';

    const inputStyle: React.CSSProperties = {
      border: `2px solid ${error ? '#EF4444' : colors.border_soft}`,
      borderRadius: '8px',
      backgroundColor: 'white',
      color: colors.text_primary,
      fontFamily: 'inherit',
      transition: 'border-color 200ms, box-shadow 200ms',
    };

    return (
      <div className={`flex flex-col gap-1 ${widthClass}`}>
        {label && (
          <label className="text-sm font-semibold" style={{ color: colors.text_primary }}>
            {label}
            {props.required && <span style={{ color: '#EF4444' }}> *</span>}
          </label>
        )}

        <div className="relative">
          {icon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              {icon}
            </div>
          )}

          <input
            ref={ref}
            className={`${sizeClasses[size]} ${widthClass} outline-none ${icon ? 'pl-10' : ''} ${className}`}
            style={inputStyle}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = colors.pink_primary;
              e.currentTarget.style.boxShadow = `0 0 0 3px rgba(232, 139, 168, 0.1)`;
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = error ? '#EF4444' : colors.border_soft;
              e.currentTarget.style.boxShadow = 'none';
            }}
            {...props}
          />
        </div>

        {error && (
          <span className="text-sm font-medium" style={{ color: '#EF4444' }}>
            {error}
          </span>
        )}

        {helperText && !error && (
          <span className="text-sm" style={{ color: colors.text_secondary }}>
            {helperText}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
