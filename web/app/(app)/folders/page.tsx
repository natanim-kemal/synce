'use client';

import { useCallback, useEffect, useState } from 'react';
import { Dialog, Field, Icon, Tile } from '@/components/ui';
import { api } from '@/lib/api';
import { formatDate, shortId } from '@/lib/format';
import type { Folder } from '@/lib/types';

export default function FoldersPage() {
  const [folders, setFolders] = useState<Folder[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Folder | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setFolders(await api.folders());
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await api.deleteFolder(deleting.id);
      setDeleting(null);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const count = folders?.length ?? 0;
  const list = error ? null : folders === null ? (
    <div className="dpage-empty muted">Loading...</div>
  ) : folders.length === 0 ? (
    <div className="empty-state">
      <div className="halo">
        <Icon name="folder-simple" />
      </div>
      <div className="title">No folders yet</div>
      <div className="sub">Folders are named sync roots shared with every approved device.</div>
      <button type="button" className="btn btn--primary btn--compact" onClick={() => setCreating(true)}>
        <Icon name="plus" /> New folder
      </button>
    </div>
  ) : null;

  return (
    <>
      <div className="mobile-only">
        <div className="page-title">
          <h2>Folders</h2>
          <button type="button" className="icon-btn" onClick={() => setCreating(true)} aria-label="New folder">
            <Icon name="plus" />
          </button>
        </div>
        <div className="page-meta">
          {count} {count === 1 ? 'folder' : 'folders'} · synced to every approved device
        </div>
        {error ? <div className="muted small">{error}</div> : null}
        {list}
        {folders && folders.length > 0 ? (
          <div className="list">
            {folders.map((folder) => (
              <div className="row" key={folder.id}>
                <Tile icon="folder-simple" />
                <div className="row-main">
                  <div className="row-title">
                    <span className="name">{folder.name}</span>
                  </div>
                  <div className="row-sub">
                    Created {formatDate(folder.createdAt)} · id {shortId(folder.id)}
                  </div>
                </div>
                <button type="button" className="icon-btn" aria-label={`Delete ${folder.name}`} onClick={() => setDeleting(folder)}>
                  <Icon name="trash" />
                </button>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <div className="desktop-only">
        <div className="dpage-head">
          <h3>Folders</h3>
          <button type="button" className="btn btn--primary btn--compact" onClick={() => setCreating(true)}>
            <Icon name="plus" /> New folder
          </button>
        </div>
        {error ? <div className="muted small" style={{ padding: '8px 0' }}>{error}</div> : null}
        {folders && folders.length > 0 ? (
          <div className="dhead dhead--folders">
            <span>Folder</span>
            <span>Created</span>
            <span>Folder ID</span>
            <span />
          </div>
        ) : null}
        <div className="grow">
          {list}
          {folders && folders.length > 0
            ? folders.map((folder) => (
                <div className="drow drow--folders" key={folder.id}>
                  <div className="dcell-main">
                    <Tile icon="folder-simple" small />
                    <div className="row-main">
                      <div className="row-title">
                        <span className="name">{folder.name}</span>
                      </div>
                      <div className="row-sub">Synced to every approved device</div>
                    </div>
                  </div>
                  <span className="dcell">{formatDate(folder.createdAt)}</span>
                  <span className="dcell dcell--mono">{shortId(folder.id)}</span>
                  <div className="dcell--action">
                    <button type="button" className="icon-btn" aria-label={`Delete ${folder.name}`} onClick={() => setDeleting(folder)}>
                      <Icon name="trash" />
                    </button>
                  </div>
                </div>
              ))
            : null}
        </div>
        <div className="app-foot">
          <span>{count} {count === 1 ? 'folder' : 'folders'} · every approved device syncs all folders.</span>
          <span />
        </div>
      </div>

      {creating ? (
        <CreateFolderDialog
          onClose={() => setCreating(false)}
          onDone={() => {
            setCreating(false);
            load();
          }}
        />
      ) : null}
      {deleting ? (
        <Dialog
          title="Delete folder?"
          body={`"${deleting.name}" will be removed from every device. Files already synced stay where they are.`}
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

function CreateFolderDialog({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!name.trim()) {
      setError('Give the folder a name.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api.createFolder(name.trim());
      onDone();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      title="New folder"
      body="Folders sync to every approved device. Name it like a drawer you would keep."
      onClose={onClose}
      error={error}
      actions={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="button" className="btn btn--primary" onClick={submit} disabled={busy}>
            {busy ? 'Creating...' : 'Create'}
          </button>
        </>
      }
    >
      <div style={{ marginTop: 16 }}>
        <Field placeholder="Folder name" value={name} onChange={setName} onEnter={submit} autoFocus />
      </div>
    </Dialog>
  );
}
