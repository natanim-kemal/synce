'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ThemeSegments } from '@/components/theme-provider';
import { Icon, Tile } from '@/components/ui';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import type { SyncState } from '@/lib/types';

export default function SettingsPage() {
  const router = useRouter();
  const { email, logout } = useAuth();
  const [state, setState] = useState<SyncState>('RUNNING');
  const [devices, setDevices] = useState(0);
  const [folders, setFolders] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.syncState().then(setState).catch(() => {});
    api.devices().then((list) => setDevices(list.length)).catch(() => {});
    api.folders().then((list) => setFolders(list.length)).catch(() => {});
  }, []);

  const toggle = async () => {
    try {
      setState(await api.setSyncState(state === 'PAUSED' ? 'resume' : 'pause'));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const signOut = () => {
    logout();
    router.replace('/login');
  };

  const engineRow = (
    <div className="row">
      <Tile icon="arrows-clockwise" blue small />
      <div className="row-main">
        <div className="row-title">
          <span className="name">Sync engine</span>
        </div>
        <div className="row-sub">{state === 'PAUSED' ? 'Paused' : 'Running'} on all approved devices</div>
      </div>
      <button type="button" className="btn btn--secondary btn--compact" onClick={toggle}>
        {state === 'PAUSED' ? 'Resume' : 'Pause'}
      </button>
    </div>
  );

  const devicesRow = (
    <div className="row" style={{ cursor: 'pointer' }} onClick={() => router.push('/devices')}>
      <Tile icon="devices" small />
      <div className="row-main">
        <div className="row-title">
          <span className="name">Devices</span>
        </div>
        <div className="row-sub">{devices} devices</div>
      </div>
      <Icon name="caret-right" className="row-chevron" />
    </div>
  );

  const foldersRow = (
    <div className="row" style={{ cursor: 'pointer' }} onClick={() => router.push('/folders')}>
      <Tile icon="folder-simple" small />
      <div className="row-main">
        <div className="row-title">
          <span className="name">Folders</span>
        </div>
        <div className="row-sub">{folders} folders</div>
      </div>
      <Icon name="caret-right" className="row-chevron" />
    </div>
  );

  const themeRow = (
    <div className="row">
      <Tile icon="sun-horizon" small />
      <div className="row-main">
        <div className="row-title">
          <span className="name">Theme</span>
        </div>
      </div>
      <ThemeSegments />
    </div>
  );

  const versionRow = (
    <div className="row">
      <Tile icon="info" small />
      <div className="row-main">
        <div className="row-title">
          <span className="name">Version</span>
        </div>
        <div className="row-sub">1.0.0</div>
      </div>
    </div>
  );

  return (
    <>
      <div className="mobile-only">
        <div className="page-title">
          <h2>Settings</h2>
        </div>
        <div className="account-head">
          <div className="avatar-lg">
            <Icon name="user-circle" />
          </div>
          <div>
            <div className="account-name">{email ?? 'Signed in'}</div>
            <div className="account-sub">Signed in · {devices} devices</div>
          </div>
        </div>
        {error ? <div className="muted small">{error}</div> : null}
        <div className="section-label">Sync</div>
        <div className="settings-card">
          {engineRow}
          {devicesRow}
          {foldersRow}
        </div>
        <div className="section-label">Appearance</div>
        <div className="settings-card">{themeRow}</div>
        <div className="section-label">About</div>
        <div className="settings-card">{versionRow}</div>
        <div className="signout">
          <button type="button" className="btn btn--danger" onClick={signOut}>
            <Icon name="sign-out" /> Sign out
          </button>
        </div>
      </div>

      <div className="desktop-only">
        <div className="dpage-head">
          <h3>Settings</h3>
        </div>
        {error ? <div className="muted small">{error}</div> : null}
        <div className="web-settings">
          <div>
            <div className="section-label">Sync</div>
            <div className="settings-card">
              {engineRow}
              {devicesRow}
              {foldersRow}
            </div>
            <div className="section-label">Appearance</div>
            <div className="settings-card">{themeRow}</div>
          </div>
          <div>
            <div className="section-label">Account</div>
            <div className="settings-card">
              <div className="row">
                <div className="avatar-lg">
                  <Icon name="user-circle" />
                </div>
                <div className="row-main">
                  <div className="row-title">
                    <span className="name">{email ?? 'Signed in'}</span>
                  </div>
                  <div className="row-sub">Signed in</div>
                </div>
              </div>
            </div>
            <div className="section-label">About</div>
            <div className="settings-card">{versionRow}</div>
            <div className="signout" style={{ justifyContent: 'flex-start' }}>
              <button type="button" className="btn btn--danger" onClick={signOut}>
                <Icon name="sign-out" /> Sign out
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
