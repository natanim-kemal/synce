'use client';

import { useCallback, useEffect, useState } from 'react';
import { MetaLine } from '@/components/shell';
import { Dialog, EmptyState, Icon, Tile } from '@/components/ui';
import { api } from '@/lib/api';
import { FILES_CHANGED, useListen } from '@/lib/events';
import { formatDate, formatSize, relativeTime } from '@/lib/format';
import type { FileItem, SyncState } from '@/lib/types';

const COLUMNS = 'minmax(0, 1fr) 150px 110px 50px';

export default function LibraryPage() {
  const [files, setFiles] = useState<FileItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<FileItem | null>(null);
  const [busy, setBusy] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [syncState, setSyncState] = useState<SyncState>('RUNNING');

  const load = useCallback(async () => {
    try {
      setFiles(await api.files());
      setLastSync(new Date().toISOString());
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  useEffect(() => {
    load();
    api.syncState().then(setSyncState).catch(() => {});
  }, [load]);

  useListen(FILES_CHANGED, load);

  const toggleSync = async () => {
    try {
      setSyncState(await api.setSyncState(syncState === 'PAUSED' ? 'resume' : 'pause'));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const open = async (file: FileItem) => {
    try {
      await api.downloadUrl(file.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const remove = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await api.deleteFile(deleting.id);
      setDeleting(null);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const count = files?.length ?? 0;
  const paused = syncState === 'PAUSED';
  const label = paused ? 'Sync paused' : `Synced ${relativeTime(lastSync)}`;
  const fileWord = count === 1 ? 'file' : 'files';

  return (
    <>
      <div className="mobile-only">
        <div className="home-head mobile-head">
          <span className="home-title">Synce</span>
          <button type="button" className="icon-btn" onClick={toggleSync} aria-label={paused ? 'Resume sync' : 'Pause sync'}>
            <Icon name={paused ? 'play' : 'pause'} />
          </button>
          <a className="icon-btn" href="/settings" aria-label="Settings">
            <Icon name="gear-six" />
          </a>
        </div>
        <div className={`thread${paused ? ' thread--paused' : ''}`} />
        <div className="sync-meta">
          <span>{label}</span>
          <span className="mono">
            {count} {fileWord}
          </span>
        </div>
        {error ? (
          <div className="empty-state">
            <div className="halo">
              <Icon name="warning-circle" />
            </div>
            <div className="title">Could not load your library</div>
            <div className="sub">{error}</div>
            <button type="button" className="btn btn--secondary btn--compact" onClick={load}>
              Try again
            </button>
          </div>
        ) : files === null ? (
          <div className="dpage-empty muted">Loading...</div>
        ) : files.length === 0 ? (
          <EmptyState
            icon="books"
            title="No PDF files yet"
            sub="Upload a PDF from this device, or let one of your paired devices bring it over."
          />
        ) : (
          <div className="list">
            {files.map((file) => (
              <div key={file.id} className="row" style={{ cursor: 'pointer' }} onClick={() => open(file)}>
                <Tile icon="file-pdf" />
                <div className="row-main">
                  <div className="row-title">
                    <span className="name">{file.originalName}</span>
                  </div>
                  <div className="row-sub">Last modified {formatDate(file.lastModified)}</div>
                </div>
                <div className="row-trail">{formatSize(file.size)}</div>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Delete ${file.originalName}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    setDeleting(file);
                  }}
                >
                  <Icon name="trash" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="desktop-only">
        <MetaLine label={label} trailing={`${count} ${fileWord}`} paused={paused} />
        <div className="dhead" style={{ gridTemplateColumns: COLUMNS }}>
          <span>Name</span>
          <span>Last modified</span>
          <span style={{ textAlign: 'right' }}>Size</span>
          <span />
        </div>
        <div className="grow">
          {error ? (
            <div className="empty-state">
              <div className="halo">
                <Icon name="warning-circle" />
              </div>
              <div className="title">Could not load your library</div>
              <div className="sub">{error}</div>
              <button type="button" className="btn btn--secondary btn--compact" onClick={load}>
                Try again
              </button>
            </div>
          ) : files === null ? (
            <div className="dpage-empty muted">Loading...</div>
          ) : files.length === 0 ? (
            <EmptyState
              icon="books"
              title="No PDF files yet"
              sub="Upload a PDF from this device, or let one of your paired devices bring it over."
            />
          ) : (
            files.map((file) => (
              <div
                key={file.id}
                className="drow"
                style={{ gridTemplateColumns: COLUMNS, cursor: 'pointer' }}
                onClick={() => open(file)}
              >
                <div className="dcell-main">
                  <Tile icon="file-pdf" small />
                  <div className="row-main">
                    <div className="row-title">
                      <span className="name">{file.originalName}</span>
                    </div>
                    <div className="row-sub">Version {file.version}</div>
                  </div>
                </div>
                <div className="dcell">{formatDate(file.lastModified)}</div>
                <div className="dcell dcell--num">{formatSize(file.size)}</div>
                <div className="dcell--action">
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Delete ${file.originalName}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      setDeleting(file);
                    }}
                  >
                    <Icon name="trash" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="app-foot">
          <span>
            {count} {fileWord}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--blue-ink)' }}>
            <Icon name="cloud-check" size={16} /> All devices up to date
          </span>
        </div>
      </div>

      {deleting ? (
        <Dialog
          title="Delete file?"
          body={`Delete "${deleting.originalName}"? This removes it from every device.`}
          onClose={() => setDeleting(null)}
          actions={
            <>
              <button type="button" className="btn btn--ghost" onClick={() => setDeleting(null)}>
                Cancel
              </button>
              <button type="button" className="btn btn--danger" onClick={remove} disabled={busy}>
                {busy ? 'Deleting...' : 'Delete'}
              </button>
            </>
          }
        />
      ) : null}
    </>
  );
}
