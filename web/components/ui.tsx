'use client';

import { useEffect } from 'react';

export function Icon({ name, size, className }: { name: string; size?: number; className?: string }) {
  return <i className={`ph ph-${name} ${className ?? ''}`} style={size ? { fontSize: size } : undefined} aria-hidden />;
}

export function GoogleIcon({ size = 19 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden focusable="false">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

export function Tile({ icon, blue, small }: { icon: string; blue?: boolean; small?: boolean }) {
  const style = small ? { width: 36, height: 36, fontSize: 17, borderRadius: 8 } : undefined;
  return (
    <div className={`tile${blue ? ' tile--blue' : ''}`} style={style}>
      <Icon name={icon} />
    </div>
  );
}

export function StatusChip({ status }: { status: string }) {
  const tone = status === 'APPROVED' ? 'approved' : status === 'PENDING' ? 'pending' : 'revoked';
  const label = status === 'APPROVED' ? 'Approved' : status === 'PENDING' ? 'Pending' : 'Revoked';
  return <span className={`chip chip--status chip--${tone}`}>{label}</span>;
}

export function Progress({ value, complete }: { value: number; complete?: boolean }) {
  return (
    <div className="progress">
      <i style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: complete ? 'var(--success)' : undefined }} />
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  sub,
  action,
}: {
  icon: string;
  title: string;
  sub: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="empty-state">
      <div className="halo">
        <Icon name={icon} />
      </div>
      <div className="title">{title}</div>
      <div className="sub">{sub}</div>
      {action}
    </div>
  );
}

export function Dialog({
  title,
  body,
  children,
  actions,
  onClose,
  error,
}: {
  title: string;
  body?: string;
  children?: React.ReactNode;
  actions: React.ReactNode;
  onClose: () => void;
  error?: string | null;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="scrim" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="dialog" role="dialog" aria-modal="true" aria-label={title}>
        <h3 className="dialog-title">{title}</h3>
        {body ? <p className="dialog-body">{body}</p> : null}
        {children}
        {error ? (
          <p className="helper-error" style={{ marginTop: 8 }}>
            {error}
          </p>
        ) : null}
        <div className="dialog-actions">{actions}</div>
      </div>
    </div>
  );
}

export function Field({
  icon,
  value,
  onChange,
  placeholder,
  type,
  code,
  dark,
  error,
  onEnter,
  autoFocus,
}: {
  icon?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: string;
  code?: boolean;
  dark?: boolean;
  error?: boolean;
  onEnter?: () => void;
  autoFocus?: boolean;
}) {
  return (
    <div className={`field${dark ? ' field--dark' : ''}${code ? ' field--code' : ''}${error ? ' field--error' : ''}`}>
      {icon ? <Icon name={icon} /> : null}
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => event.key === 'Enter' && onEnter?.()}
        placeholder={placeholder}
        type={type ?? 'text'}
        autoFocus={autoFocus}
        autoCapitalize={code ? 'characters' : undefined}
      />
    </div>
  );
}
