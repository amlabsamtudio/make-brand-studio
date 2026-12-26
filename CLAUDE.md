# CLAUDE.md

Guidance for Claude Code in this repository.

## What this is

Make Brand Studio: a Vue 3 + Vite app that makes branded Instagram Reels / YouTube Shorts (1080×1920) and feed posts (1080×1350, 1080×1080) for schools and other organisations. The canvas stage, clock, exporter, asset store and file handover (`src/lib/`, `src/components/`) were copied from Cinephile Perspective Studio and are kept close to it; the studio-specific code is in `src/studio/`.

## Commands

`npm install`, `npm run dev`, `npm run build`, `npm test` (vitest, Node; `src/studio/engine.test.js`, `src/product/session.test.js`).

## Architecture

- **One engine, many themes.** Unlike Cinephile (one draw function per template), every template here has the same structure, drawn by `src/studio/engine.js`: `timeline(d)` gives `[title][photo…][credits?][follow?]` segments; `drawFrame(ctx, W, H, t, d, brand, A, theme, format)` paints a frame. A theme (`src/studio/themes.js`) is only data: palette (or `'brand'` to derive it from the brand kit), title font, emoji (shown only in pieces, never as an emblem), decoration names, default music, example text. Adding a theme = one entry there.
- **Pure drawing.** Frames depend only on their arguments (no clocks, no `Math.random`). Decorations in `src/studio/decor.js` hash their index for positions. Preview, MP4, carousel stills and the collage all call the same code.
- **Transitions** happen inside segments: content fades in/out over `FADE`; the background and decorations run continuously underneath. `drawSlide` draws the settled frame of a segment (`still = true`, no entrance animation).
- **Layout** works inside the format's `safe` box (`src/studio/formats.js`); scale factor `u = min(1, safe.h / 1200)`. Scenes use `stack()` to centre measured items vertically.
- **Brand kit** (`src/studio/brandkit.js`): `brandDefaults()`, `BRAND_FIELDS`, `logoOn(brand, part)` and `logoBox(pos, safe, w, h)`. The corner logo is drawn before each scene so the scene knows how much room it took (`cornerLogo` returns `{top, bottom}`). The Follow us card shows a big centred logo instead of the corner one, then every platform as a plain icon + text row (Instagram first, no special pill). `brand.name` is not in the brand kit: StudioView copies it from the workspace name; it is used only for file names and the initials badge shown until a logo is uploaded. There is no tagline.
- **Music** (`src/studio/music.js`): built-in tracks are synthesised from note data in an `OfflineAudioContext`, converted to WAV and registered with `addVirtual()` (in-memory asset, id `music:<name>`, never stored/exported). `musicId(d)` resolves the selection; `audioPlan` in engine.js feeds the exporter; `useMusicPreview` plays it with offset/loop.
- **Template object.** `makeTemplate(themeKey, formatKey, brand)` returns what `StageCanvas` and `lib/exporter.js` expect (`size`, `fps`, `safe`, `duration(d)`, `draw(ctx, t, d, A)`), plus `slides(d)`, `slide(i)` and `collage()` for `renderStill`. StudioView.vue rebuilds it from a deep clone of the brand so brand edits repaint.
- **Own background and pieces.** Template data has `bgImage`/`bgFit`/`bgDim`/`bgText`, `emblemImage` (the centre emblem is drawn only when this picture is set; no emoji fallback) and `pieces` (normalised by `normalizePiece`; x/y are the centre as fractions of the canvas, `size` is width as a fraction of W). `drawPieces` runs once behind the scene content and once in front (`layer`), filtered by `pieceVisible(p, kind)`. Editing on the stage: `StageCanvas` emits `pointer` events in canvas pixels and draws `overlay` (preview only); StudioView.vue hit-tests with `pieceAt` / `handleAt` and draws `drawSelection`. `darkText()` picks dark text on bright custom backgrounds via `provider.brightness(id)` (assets.js).
- **Template designs.** `DESIGN_KEYS` lists the look-only keys. "Export this design" writes `{app:'make-brand', kind:'design', theme, design, assets}`; Load project recognises `kind: 'design'` and merges only those keys into that theme's data.
- **Persistence.** localStorage `make-brand-v1:<userId>` `{theme, format, brand, sound, data}` (ids only); IndexedDB `make-brand-studio:<userId>` for media. Project file: `{app:'make-brand', version:1, theme, format, brand, data, assets}`.
- **Fields.** `FIELDS` (engine.js) and `BRAND_FIELDS` render through the generic `FieldEditor.vue`. Adding a field: default in `defaultsFor`/`brandDefaults`, an entry in the field list, use it in drawing, and a test.

## Product layer

- **Routes** (`src/router.js`): `/` landing, `/login`, `/register`, `/forgot`, `/reset-password` (all `AuthView`, prop `mode`), `/app` (`AppShell` → Dashboard, `plans`, `account`, `guide`), `/app/studio/:theme?` (`StudioView`, full screen, outside the shell). Guards: `meta.auth` → login with `?next=`, `meta.guest` → dashboard.
- **Backend** (`src/product/backend.js`): one interface, two implementations: Supabase when `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` are set, else a localStorage demo (`DEMO`). Schema in `supabase/schema.sql`: users can only read their workspace and update its `name`; `plan`/`trial_ends_at` change only via the dashboard.
- **Session** (`src/product/session.js`): reactive `session {user, workspace}`, `entitlements` (`canUse(theme)`, `canExport`, `daysLeft`) from the pure `entitlementsOf` (tested in `session.test.js`). Sign-out reloads the page to clear caches.
- **Per-account storage**: studio state in localStorage `make-brand-v1:<userId>` (`studioKey`), media in IndexedDB `make-brand-studio:<userId>` (`setAssetScope`, called before anything reads assets).
- **Look**: tokens in `src/styles/product.css` (ivory/maroon/gold, Cormorant Garamond + Figtree). Studio styles (`shell.css`) are scoped under `.app`; `body.studio-mode` disables page scrolling only in the studio. No emoji, gradients or glass in the product UI. `TemplateThumb.vue` renders real template frames (still, `hover` or `live`); use it instead of mock images. Marketing copy and plans live in `LandingView.vue` and `src/product/config.js`; do not add invented stats or testimonials.

## Gotchas

- Colours go through `src/studio/color.js` (`rgba`, `mix`); never concatenate alpha onto hex strings.
- Emoji depend on the system emoji font. Tamil uses bundled Noto Sans Tamil.
- Tests use a fake canvas context: they catch runtime errors and NaN geometry, not looks. Check layout in a real browser (Playwright + Chrome for Testing in `~/Library/Caches/ms-playwright` works; install `playwright-core` outside the repo).
