'use client';

import { useEffect } from 'react';

export function Icon({ name, size, className }: { name: string; size?: number; className?: string }) {
  return <i className={`ph ph-${name} ${className ?? ''}`} style={size ? { fontSize: size } : undefined} aria-hidden />;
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
