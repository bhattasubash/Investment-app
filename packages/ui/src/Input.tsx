'use client';

import React, { forwardRef } from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Descriptive label rendered above the input. */
  label?: string;
  /** Helper / error text rendered below the input. */
  helperText?: string;
  /** When true, styles the input border and helper text in an error colour. */
  error?: boolean;
  /** Optional icon element (e.g. a Lucide icon) rendered inside the left edge. */
  leadingIcon?: React.ReactNode;
}

const baseStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px 16px',
  fontSize: '0.9rem',
  fontFamily: 'inherit',
  backgroundColor: 'var(--color-surface-container-lowest, #ffffff)',
  border: '1px solid var(--color-divider, #e5e7eb)',
  borderRadius: '8px',
  color: 'var(--color-on-surface, #1a1a1a)',
  outline: 'none',
  transition: 'border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  marginBottom: '6px',
  fontSize: '0.75rem',
  fontWeight: 700,
  letterSpacing: '0.04em',
  textTransform: 'uppercase' as const,
  color: 'var(--color-on-surface-variant, #6b7280)',
};

const helperStyle: React.CSSProperties = {
  marginTop: '4px',
  fontSize: '0.8rem',
  color: 'var(--color-text-secondary, #9ca3af)',
};

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, helperText, error = false, leadingIcon, style, ...props }, ref) => {
    const inputStyle: React.CSSProperties = {
      ...baseStyle,
      ...(leadingIcon ? { paddingLeft: '40px' } : {}),
      ...(error ? { borderColor: '#dc2626' } : {}),
      ...style,
    };

    return (
      <div style={{ width: '100%' }}>
        {label && <label style={labelStyle}>{label}</label>}
        <div style={{ position: 'relative' }}>
          {leadingIcon && (
            <span
              style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                display: 'flex',
                alignItems: 'center',
                color: 'var(--color-text-secondary, #9ca3af)',
                pointerEvents: 'none',
              }}
            >
              {leadingIcon}
            </span>
          )}
          <input ref={ref} style={inputStyle} {...props} />
        </div>
        {helperText && (
          <p style={{ ...helperStyle, ...(error ? { color: '#dc2626' } : {}) }}>
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
