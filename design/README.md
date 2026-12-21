# Synce UI reference

Web rebuilds of every screen in the Flutter app (`client/lib`), for design review and for porting back to Flutter.

- `system.html` - the v2 design system: color, type, icons, shape, density, components, navigation, signature (served at `/system.html`)
- `home.html` - Home in v2: library, empty, paused + device waiting, uploading, and the desktop composition
- `screens.html` - the rest in v2: Devices, pair dialog, Folders, new folder dialog, Settings, Login, Register
- `index.html` - the v1 screen board: login, register, home (empty / files / uploading / paused + pending device), file actions sheet, delete dialog, settings dialog, feedback states, devices, pair device dialog, folders, new folder dialog
- `styles.css` - design tokens mirroring `client/lib/theme.dart` (light and dark)
- `app.js` - light/dark toggle only
- `server.js` - zero-dependency static server, `node server.js` on port 4600

The board is static: every state is drawn, nothing talks to the backend.

Screens added for the sync control plane (`feat/sync-control-plane`):
- Home paused chip + pending device banner (`GET /sync/state`, `GET /sync/devices`)
- Devices list with approve / revoke (`POST /sync/devices/:id/pair`, `DELETE /sync/devices/:id`)
- Pair device dialog by code (`POST /sync/devices/pair`)
- Folders list and new folder dialog (`GET`, `POST`, `DELETE /sync/folders`)
- Settings entries for sync engine, devices and folders
