# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

## Users

People who keep a PDF library across several of their own devices (a phone, a laptop) and want it in sync. They use the Flutter app on Android or Windows, and will use a web dashboard for the same account. They are the same person in two situations: on the go, checking and uploading files; at a desk, managing devices, folders and the sync engine.

## Product Purpose

Synce keeps a user's PDF library in sync across their devices. The NestJS API is the centralized control plane: authentication, device authorization, sync orchestration. Device agents run a local Syncthing engine and execute authorized commands. The Flutter app and the future web dashboard are both clients of the same API. Success means a file added on one device shows up on the others, and the user can always see which devices are connected and whether sync is running.

## Positioning

A centralized control plane over a peer-to-peer engine. The server authorizes and orchestrates, but files move device to device through Syncthing (with an S3 relay fallback), so the backend never needs direct access to a device behind NAT or a firewall.

## Operating Context

- Flutter client targets Android and Windows, plus a planned web dashboard.
- Device agents run on Windows and Android, maintain an authenticated WebSocket to the backend, and are approved through a 6-character pairing code shown by the agent.
- The sync engine state is per account (RUNNING or PAUSED), controlled from any client.
- Folders are named sync roots; every approved device syncs all folders.
- S3-compatible object storage remains the fallback file relay.

## Capabilities and Constraints

- Auth: email and password, JWT sessions.
- Library: list PDFs with name, last modified, size; upload from a file picker; open; delete.
- Devices: enroll through the agent, approve or revoke, view status, engine version and last seen.
- Folders: create, list and delete named folders.
- Sync engine: start, pause and resume; state pushed to agents over WebSocket.
- Uploads show live progress; sync can be paused mid-session.
- Two platforms plus web: density adapts per platform, identity does not.

## Brand Commitments

The name Synce and the line "PDF sync made simple." The product is monochrome by intent: paper-white surfaces, ink-black primary. Keep that restraint unless the user changes it.

## Evidence on Hand

- Existing Flutter UI at `client/lib` (the incumbent design).
- Web design board at `design/` rebuilding every screen, with light and dark tokens.
- No marketing site, logo system beyond `client/assets/icon.png`, or user testimonials exist; future work must not fabricate them.

## Product Principles

1. Sync is the product: engine state, device state and transfer progress are always legible at a glance.
2. Trust through clarity: pairing, approval, revocation and deletion are explicit, confirmed and reversible where possible.
3. Calm utility: the library reads like a well-kept document index, not a dashboard.
4. One identity, adaptive density: the same face on phone, desktop and web, tuned to how each is used.
5. The backend is the source of truth: the UI reflects server state, never invented local state.

## Accessibility & Inclusion

Respect OS text scaling and contrast settings. The current global 0.8 text scale override in `client/lib/main.dart` is a known accessibility problem and should not survive the redesign. Touch targets on mobile must stay comfortable for one-handed use.
