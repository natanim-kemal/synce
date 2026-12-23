'use client';

import { useCallback, useEffect, useState } from 'react';
import { Dialog, Field, Icon, StatusChip, Tile } from '@/components/ui';
import { api } from '@/lib/api';
import { deviceIcon, platformLabel, relativeTime } from '@/lib/format';
import type { Device } from '@/lib/types';

export default function DevicesPage() {
  const [devices, setDevices] = useState<Device[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pairing, setPairing] = useState<{ device?: Device } | null>(null);
  const [revoking, setRevoking] = useState<Device | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setDevices(await api.devices());
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const revoke = async () => {
    if (!revoking) return;
    setBusy(true);
    try {
      await api.revoke(revoking.id);
      setRevoking(null);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const count = devices?.length ?? 0;
  const pending = devices?.filter((device) => device.status === 'PENDING').length ?? 0;

  const list = error ? null : devices === null ? (
    <div className="dpage-empty muted">Loading...</div>
  ) : devices.length === 0 ? (
    <div className="empty-state">
      <div className="halo">
        <Icon name="devices" />
      </div>
      <div className="title">No devices yet</div>
      <div className="sub">Run the Synce agent on a device to get a pairing code, then approve it here.</div>
      <button type="button" className="btn btn--primary btn--compact" onClick={() => setPairing({})}>
        <Icon name="plus" /> Pair device
      </button>
    </div>
  ) : null;

  return (
    <>
      <div className="mobile-only">
        <div className="page-title">
          <h2>Devices</h2>
          <button type="button" className="icon-btn" onClick={() => setPairing({})} aria-label="Pair device">
            <Icon name="plus" />
          </button>
        </div>
        <div className="page-meta">
          {count} {count === 1 ? 'device' : 'devices'}
          {pending > 0 ? ` · ${pending} waiting for approval` : ''}
        </div>
        {error ? <div className="muted small">{error}</div> : null}
        {list}
        {devices && devices.length > 0 ? (
          <div className="list">
            {devices.map((device) => (
              <div className="row" key={device.id}>
                <Tile icon={deviceIcon(device.platform)} blue={device.status === 'PENDING'} />
                <div className="row-main">
                  <div className="row-title">
                    <span className="name">{device.name}</span>
                    <StatusChip status={device.status} />
                  </div>
                  <div className="row-sub">
                    {platformLabel(device.platform)}
                    {device.engineVersion ? ` · engine ${device.engineVersion}` : ''}
                    {device.status === 'APPROVED' ? ` · seen ${relativeTime(device.lastSeenAt)}` : ''}
                  </div>
                </div>
                {device.status === 'PENDING' ? (
                  <button type="button" className="btn btn--primary btn--compact" onClick={() => setPairing({ device })}>
                    Approve
                  </button>
                ) : (
                  <button type="button" className="btn btn--danger btn--compact" onClick={() => setRevoking(device)}>
                    Revoke
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : null}
        <div className="helper">
          <Icon name="info" size={16} /> Devices join by pairing code, approved here.
        </div>
      </div>

      <div className="desktop-only">
        <div className="dpage-head">
          <h3>Devices</h3>
          <button type="button" className="btn btn--primary btn--compact" onClick={() => setPairing({})}>
            <Icon name="plus" /> Pair device
          </button>
        </div>
        {error ? <div className="muted small" style={{ padding: '8px 0' }}>{error}</div> : null}
        {devices && devices.length > 0 ? (
          <div className="dhead dhead--devices">
            <span>Device</span>
            <span>Status</span>
            <span>Last seen</span>
            <span />
          </div>
        ) : null}
        <div className="grow">
          {list}
          {devices && devices.length > 0
            ? devices.map((device) => (
                <div className="drow drow--devices" key={device.id}>
                  <div className="dcell-main">
                    <Tile icon={deviceIcon(device.platform)} blue={device.status === 'PENDING'} small />
                    <div className="row-main">
                      <div className="row-title">
                        <span className="name">{device.name}</span>
                      </div>
                      <div className="row-sub">
                        {platformLabel(device.platform)}
                        {device.engineVersion ? ` · engine ${device.engineVersion}` : ''}
                      </div>
                    </div>
                  </div>
                  <StatusChip status={device.status} />
                  <span className="dcell">{relativeTime(device.lastSeenAt)}</span>
                  <div className="dcell--action">
                    {device.status === 'PENDING' ? (
                      <button type="button" className="btn btn--primary btn--compact" onClick={() => setPairing({ device })}>
                        Approve
                      </button>
                    ) : (
                      <button type="button" className="btn btn--danger btn--compact" onClick={() => setRevoking(device)}>
                        Revoke
                      </button>
                    )}
                  </div>
                </div>
              ))
            : null}
        </div>
        <div className="app-foot">
          <span>Devices join by pairing code, approved here.</span>
          <span>Pairing codes expire.</span>
        </div>
      </div>

      {pairing ? (
        <PairDialog
          device={pairing.device}
          onClose={() => setPairing(null)}
          onDone={() => {
            setPairing(null);
            load();
          }}
        />
      ) : null}
      {revoking ? (
        <Dialog
          title="Revoke device?"
          body={`"${revoking.name}" will stop syncing and must pair again to reconnect.`}
          onClose={() => setRevoking(null)}
          actions={
            <>
              <button type="button" className="btn btn--ghost" onClick={() => setRevoking(null)}>
                Cancel
              </button>
              <button type="button" className="btn btn--danger" onClick={revoke} disabled={busy}>
                {busy ? 'Revoking...' : 'Revoke'}
              </button>
            </>
          }
        />
      ) : null}
    </>
  );
}

function PairDialog({ device, onClose, onDone }: { device?: Device; onClose: () => void; onDone: () => void }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!code.trim()) {
      setError('Enter the pairing code shown on the device.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api.pair(code.trim(), device?.id);
      onDone();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      title="Pair device"
      body={
        device
          ? `Enter the code shown on ${device.name} to approve it.`
          : 'Enter the code shown by the Synce agent on the device you want to connect.'
      }
      onClose={onClose}
      error={error}
      actions={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="button" className="btn btn--primary" onClick={submit} disabled={busy}>
            {busy ? 'Pairing...' : 'Pair'}
          </button>
        </>
      }
    >
      <div style={{ marginTop: 16 }}>
        <Field code placeholder="Pairing code" value={code} onChange={(value) => setCode(value.toUpperCase())} onEnter={submit} autoFocus />
      </div>
    </Dialog>
  );
}
