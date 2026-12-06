# Dead Signal — 03:33 AM
Phaser 4.2.1 / TypeScript 7 strict. Two fixed views, original photography and independent animated effects.

## Architecture
- src/domain/session.ts: rules, state, evidence, anomaly scheduling, outcomes; no Phaser or DOM.
- src/application/controller.ts: player actions, UI and presentation port.
- src/presentation/room-scene.ts: Phaser assets, audio, lighting, input.
- tests/: deterministic domain tests.
- game.ts: composition root.

## Local
Extract assets with `unzip -o dead-signal-assets-v2.zip 'assets/*'`, run `npm install && npm run check`, copy dist contents to a separate directory alongside index.html and assets/, serve that directory using HTTP. Pages CI runs type checking, compilation, ESLint, domain tests and ZIP validation.

## Play
CH+/− or arrows; observe a channel with E; click a suspicious object and report with R; B switches rooms; inspect the sink to get the note; Q cuts the signal once ready. Sound is opt-in. The bathroom uses a close crop of the existing image plus the back of the character pending a dedicated photographic scene. Channels are stills, not actual video. Lighting uses composited masks, tints and overlays; full optical shader and additional audio are future work.
