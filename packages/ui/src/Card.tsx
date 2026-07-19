'use client';

import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Visual variant. 'elevated' adds shadow, 'outlined' adds border, 'filled' uses a tinted bg. */
  variant?: 'elevated' | 'outlined' | 'filled';
  /** Extra padding size. */
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const variantStyles: Record<string, React.CSSProperties> = {
  elevated: {
    backgroundColor: 'var(--color-background-primary, #ffffff)',
    borderRadius: '12px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.03)',
    border: '1px solid var(--color-divider, #e5e7eb)',
  },
  outlined: {
    backgroundColor: 'transparent',
    borderRadius: '12px',
    border: '1px solid var(--color-divider, #e5e7eb)',
  },
  filled: {
    backgroundColor: 'var(--color-surface-container-low, #f9fafb)',
    borderRadius: '12px',
    border: 'none',
  },
};

const paddingMap: Record<string, string> = {
  none: '0',
  sm: '16px',
  md: '24px',
  lg: '32px',
};

export const Card: React.FC<CardProps> = ({
  variant = 'elevated',
  padding = 'md',
  style,
  children,
  ...props
}) => {
  const mergedStyle: React.CSSProperties = {
    ...variantStyles[variant],
    padding: paddingMap[padding],
    ...style,
  };

  return (
    <div style={mergedStyle} {...props}>
      {children}
    </div>
  );
};
