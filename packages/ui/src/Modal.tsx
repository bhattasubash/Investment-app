'use client';

import React, { useEffect, useCallback } from 'react';

export interface ModalProps {
  /** Controls visibility of the modal. */
  open: boolean;
  /** Called when the user clicks the backdrop or presses Escape. */
  onClose: () => void;
  /** Modal title rendered in the header. */
  title?: string;
  /** Optional subtitle / description. */
  subtitle?: string;
  /** Maximum width of the modal panel (CSS value). Default 480px. */
  maxWidth?: string;
  /** Content to render in the modal body. */
  children: React.ReactNode;
  /** Content rendered in a sticky footer area (e.g. action buttons). */
  footer?: React.ReactNode;
}

const overlayStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  backdropFilter: 'blur(4px)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1000,
  padding: '16px',
};

const panelStyle: React.CSSProperties = {
  backgroundColor: 'var(--color-background-primary, #ffffff)',
  borderRadius: '16px',
  width: '100%',
  maxHeight: '90vh',
  display: 'flex',
  flexDirection: 'column',
  boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
  overflow: 'hidden',
};

const headerStyle: React.CSSProperties = {
  padding: '24px 32px 16px',
  borderBottom: '1px solid var(--color-divider, #e5e7eb)',
};

const titleStyle: React.CSSProperties = {
  fontSize: '1.25rem',
  fontFamily: 'var(--font-display, inherit)',
  fontWeight: 700,
  color: 'var(--color-on-surface, #1a1a1a)',
  margin: 0,
};

const subtitleStyle: React.CSSProperties = {
  fontSize: '0.9rem',
  color: 'var(--color-text-secondary, #6b7280)',
  marginTop: '4px',
  fontWeight: 300,
};

const bodyStyle: React.CSSProperties = {
  padding: '24px 32px',
  overflowY: 'auto',
  flex: 1,
};

const footerStyle: React.CSSProperties = {
  padding: '20px 32px',
  borderTop: '1px solid var(--color-divider, #e5e7eb)',
  backgroundColor: 'var(--color-surface-container-low, #f9fafb)',
};

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  maxWidth = '480px',
  children,
  footer,
}) => {
  const handleEscape = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    },
    [onClose]
  );

  useEffect(() => {
    if (open) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [open, handleEscape]);

  if (!open) return null;

  return (
    <div style={overlayStyle} onClick={onClose} role="dialog" aria-modal="true">
      <div
        style={{ ...panelStyle, maxWidth }}
        onClick={(e) => e.stopPropagation()}
      >
        {(title || subtitle) && (
          <div style={headerStyle}>
            {title && <h2 style={titleStyle}>{title}</h2>}
            {subtitle && <p style={subtitleStyle}>{subtitle}</p>}
          </div>
        )}

        <div style={bodyStyle}>{children}</div>

        {footer && <div style={footerStyle}>{footer}</div>}
      </div>
    </div>
  );
};
