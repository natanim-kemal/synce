# Design

<!-- impeccable:design-schema 1 -->

## Visual world

Paper, ink, and one blue signal. Synce looks like a well-kept document index: a warm paper ground, ink text, hairline borders, soft generous radii, and a single saturated blue reserved for what is alive (primary action, active state, live sync, a device waiting). The feel is calm and tactile, closer to stationery than to a dashboard.

Reference and pins from the user: a soft, rounded mobile UI with cream ground, pill chips, floating tab bar and one accent color; the accent is blue, not green; icons are Phosphor (or Cupertino) rather than Material.

## Color

| Token | Light | Dark | Role |
|---|---|---|---|
| paper | `#f6f4ee` | `#121417` | App ground |
| surface | `#ffffff` | `#1a1d21` | Cards, sheets, dialogs |
| surface-2 | `#fbfaf6` | `#202329` | Tiles, quiet fills |
| ink | `#15171a` | `#f1efe9` | Primary text, icons |
| ink-soft | `#43464b` | `#c8c6c0` | Long-form text |
| muted | `#7c786f` | `#9b978e` | Secondary text, meta |
| hairline | `#e7e2d7` | `#2a2e34` | Borders, dividers |
| hairline-strong | `#d7d1c4` | `#3a3f46` | Input borders |
| blue | `#1d4ed8` | `#2f5bea` | Primary action, live state |
| blue-text | `#1d4ed8` | `#8aa4ff` | Blue on ground, links |
| blue-ink | `#12328f` | `#b9c8ff` | Text on blue tint |
| blue-tint | `#e9edfb` | `rgba(76,108,255,.15)` | Active chips, banners |
| success | `#2e7d32` | `#8fd18d` | Completed transfer only |
| danger | `#b3261e` | `#f2998f` | Delete, failure |

Blue always carries a meaning. Status never invents hues: approved borrows blue, pending uses ink outline, revoked borrows muted.

## Type

One family speaks: **Onest** (400, 500, 600, 700). **JetBrains Mono** (400, 500, 600) is reserved for machine facts: pairing codes, file sizes, timestamps.

| Role | Size / weight | Use |
|---|---|---|
| display | 32 / 600, tracking -0.025em | Page hero numbers, big titles |
| heading | 24 / 600, tracking -0.02em | Screen titles |
| title | 20 / 600 | Section and dialog titles |
| subtitle | 16 / 600 | Card titles, file names in detail |
| body | 14.5 / 400 | Default text |
| label | 13 / 500 | Buttons, chips, tabs |
| caption | 12 / 400 | Meta lines, helper text |
| mono | 13 / 500 | Sizes, dates, ids |
| code | 22 / 600, tracking 0.35em | Pairing codes |

No second display face. No italic voice. Weights step 400 to 600, rarely 700 (wordmark only).

## Icons

**Phosphor, regular weight, one family everywhere.** 20px in rows and inline text, 24px in headers and icon buttons, 28px in empty-state halos. Never mix Cupertino or Material glyphs in. Regular is the lightest usable weight at these sizes; thin and light disappear below 24px.

Flutter: `phosphor_flutter`, `PhosphorIcons.regular.*`. The web board uses the Phosphor web font.

## Shape and depth

- Radii: 6 tags, 10 tiles, 12 fields and buttons, 16 cards, 20 dialogs and sheets. Only chips and status pills keep a full pill.
- Flat by default, separated by 1px hairlines. Shadows only for floating layers (`--shadow-soft` for the tab bar, `--shadow-lift` for dialogs and sheets).
- The under-sheet edge: cards carry a 2px lower edge in the hairline color, reading as a sheet of paper resting on the next one.

## Space and density

4pt grid: 4, 8, 12, 16, 24, 32, 48. One identity, two densities:

- Touch (Android): rows 64, controls 48, screen padding 20, primary actions within thumb reach.
- Pointer (Windows, web): rows 48, controls 36, screen padding 24, hover states earn their keep.

## Components

- Buttons: 8 radius. Primary is blue with white text, secondary is hairline outline, ghost is blue text, danger is red text, disabled is hairline fill with muted text.
- Fields: 16 radius, hairline-strong border, focus ring in blue tint, Phosphor leading icon, error border in danger with a helper line that names the problem and the recovery.
- Chips: pill, 30 high. Filter chips, active in blue tint. Status chips are 22 high, uppercase 10.5, letter-spaced.
- Rows: tile 42 (12 radius, surface-2, ink icon; blue tint when the row is the active subject), title 14.5/600, sub 12 muted, trailing mono meta. Rows stack with hairline dividers, no cards inside cards.
- Progress: 6 high pill track in hairline, fill in blue, percentage in mono. Completed swaps the fill to success with a check.
- Banner: blue tint ground, blue-ink text, one compact primary action.
- Snackbar: ink ground, paper text, 14 radius. Error variant uses danger ground.
- Dialog: 32 radius, 24 padding, title 20/600, body muted 13.5, actions right aligned (ghost cancel, then the named action).
- Bottom sheet: 32 top radius, 36x4 handle, 52 tall items, destructive item in danger.
- Navigation: mobile keeps a floating dock (surface, hairline, soft shadow) with four icon-only destinations (Library, Devices, Folders, Settings), the active one filled blue, and Upload in its own separate blue button beside the dock. Desktop and web use a top app bar with inline destinations. Detail screens use a back arrow, title and one action.

## Auth cover

Sign-in and sign-up share a dark cover, independent of the app theme: a mosaic grid of authored PDF book covers behind a shade that goes solid before the form, the real app icon (`client/assets/icon.png`) on its own, the wordmark, one promise line, then `Continue with Google` as a white button, an "or with email" divider, email and password fields, the blue submit, and a link to the other screen. Google comes first; email and password is the fallback. Never redraw the mark: use the icon asset.

## Signature moves

1. The under-sheet edge: depth without shadows, a pile of paper.
2. The blue thread: one saturated line or fill marking what is live (sync running, pending device, current selection). If everything is blue, nothing is.

## Do

- Keep blue for state and action; paper for everything at rest.
- Let lists breathe at the platform's density.
- Use hairlines and tint before shadow.

## Don't

- Add a second accent, gradients, or glass.
- Use status dots or emoji as icons.
- Use red for a PDF file icon; red belongs to destruction and failure only.

## Implementation notes (Flutter)

- Remove the global `textScaleFactor: 0.8` override in `client/lib/main.dart`; the type scale above is already sized for mobile.
- Replace `ThemeData` colors with the tokens above; fill the whole `ColorScheme` so Material defaults (purple containers) never leak.
- Fonts: `google_fonts` is already a dependency (`Onest`, `JetBrains Mono`).
- Icons: add `phosphor_flutter` and replace every `Icons.*` usage.
