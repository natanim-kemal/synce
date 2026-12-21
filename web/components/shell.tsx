'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { FILES_CHANGED, emit } from '@/lib/events';
import type { SyncState } from '@/lib/types';
import { Icon, Progress } from './ui';

const NAV = [
  { href: '/library', label: 'Library' },
  { href: '/devices', label: 'Devices' },
  { href: '/folders', label: 'Folders' },
  { href: '/settings', label: 'Settings' },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { ready, token, logout } = useAuth();
  const [state, setState] = useState<SyncState>('RUNNING');
  const [upload, setUpload] = useState<{ name: string; percent: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pull, setPull] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const pullStart = useRef<number | null>(null);

  const onTouchStart = (event: React.TouchEvent) => {
    if ((mainRef.current?.scrollTop ?? 0) <= 0) pullStart.current = event.touches[0].clientY;
  };

  const onTouchMove = (event: React.TouchEvent) => {
    if (pullStart.current === null) return;
    const dy = event.touches[0].clientY - pullStart.current;
    setPull(dy > 0 ? Math.min(dy * 0.5, 80) : 0);
  };

  const onTouchEnd = () => {
    if (pull > 56) window.location.reload();
    setPull(0);
    pullStart.current = null;
  };

  useEffect(() => {
    if (ready && !token) router.replace('/login');
  }, [ready, token, router]);

  useEffect(() => {
    if (!token) return;
    api.syncState().then(setState).catch(() => {});
  }, [token]);

  const toggleSync = async () => {
    try {
      setState(await api.setSyncState(state === 'PAUSED' ? 'resume' : 'pause'));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const uploadFile = async (file: File) => {
    setUpload({ name: file.name, percent: 0 });
    try {
      await api.upload(file, (percent) => setUpload({ name: file.name, percent }));
      emit(FILES_CHANGED);
      setTimeout(() => setUpload(null), 2000);
    } catch (e) {
      setUpload(null);
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  if (!ready || !token) {
    return <div className="dpage-empty">Loading...</div>;
  }

  return (
    <div className="app-shell">
      <header className="app-topbar desktop-only">
        <div className="app-topbar-inner">
          <span className="wordmark">Synce</span>
          <nav className="app-nav">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className={pathname === item.href ? 'is-active' : ''}>
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="app-actions">
            <button type="button" className="icon-btn" onClick={toggleSync} aria-label={state === 'PAUSED' ? 'Resume sync' : 'Pause sync'}>
              <Icon name={state === 'PAUSED' ? 'play' : 'pause'} />
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf"
              hidden
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) uploadFile(file);
                event.target.value = '';
              }}
            />
            <button type="button" className="btn btn--primary btn--compact" onClick={() => inputRef.current?.click()}>
              <Icon name="upload-simple" /> Upload
            </button>
          </div>
        </div>
      </header>
      <main ref={mainRef} className="app-main" onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}>
        {pull > 0 ? (
          <div className="pull-indicator" style={{ height: pull }}>
            <Icon name="arrows-clockwise" className={pull > 56 ? 'is-ready' : ''} />
          </div>
        ) : null}
        <div className={`app-thread${state === 'PAUSED' ? ' is-paused' : ''}`} />
        {children}
      </main>
      <nav className="mobile-dock mobile-only" aria-label="Sections">
        <div className="tabbar">
          {NAV.map((item, index) => (
            <Link key={item.href} href={item.href} className={`tab${pathname === item.href ? ' tab--active' : ''}`} aria-label={item.label}>
              <Icon name={['house', 'devices', 'folder-simple', 'gear-six'][index]} />
            </Link>
          ))}
        </div>
        <button type="button" className="tab-solo tab-solo--upload" aria-label="Upload" onClick={() => inputRef.current?.click()}>
          <Icon name="upload-simple" />
        </button>
      </nav>
      {upload ? (
        <div className="upload-dock">
          <div className="upload-card">
            <p>{upload.name}</p>
            <div className="upload-row">
              <div className="grow">
                <Progress value={upload.percent} complete={upload.percent === 100} />
              </div>
              <span className="upload-pct" style={{ color: upload.percent === 100 ? 'var(--success)' : undefined }}>
                {upload.percent === 100 ? 'done' : `${upload.percent}%`}
              </span>
            </div>
          </div>
        </div>
      ) : null}
      {error ? (
        <div className="upload-dock">
          <div className="upload-card">
            <p style={{ color: 'var(--danger)' }}>{error}</p>
            <div className="upload-row">
              <button type="button" className="btn btn--ghost btn--compact" onClick={() => setError(null)}>
                Dismiss
              </button>
              <div className="grow" />
              <button type="button" className="btn btn--danger btn--compact" onClick={logout}>
                Sign out
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function MetaLine({ label, trailing, paused }: { label: string; trailing: string; paused?: boolean }) {
  return (
    <div className={`meta-line${paused ? ' is-paused' : ''}`}>
      <span>{label}</span>
      <span className="mono">{trailing}</span>
    </div>
  );
}
