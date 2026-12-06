# Dead Signal — 03:33 AM

V0.4 · Phaser 4.2.1 · TypeScript 7 strict.

A psychological horror investigation in two photographic rooms. The V2 and V3 ZIP archives are source assets; Pages extracts both.

## Play
Move a mouse or drag across the scene to look around. Tap a physical clue to read its transcript. Use the remote to listen to six channels, select an object and report anomalies, visit the bathroom and consult the journal. Three possible endings become available after six bands and three confirmed anomalies; the confession requires additional evidence. Investigation time pauses when reading documents or switching rooms. Keyboard: arrows, E, R, B, J, Q. Reduced-motion system preference disables the depth rig movement.

## Architecture
- Domain: Session, Investigation, deterministic rules and evidence dependencies.
- Application: GameController, active game clock and presentation port.
- Presentation: Phaser RoomScene, DepthRig, prop placements and accessible document interface.
- Tests: domain rules and endings.
- Assets: V2 living-room effects, V3 bathroom fixtures and canonical lore catalog.

The living room depth rig cuts the character/sofa and table from the photo and fills the narrow reveal region. Bathroom fixtures and foreground door/cabinet are separate depth planes. Motion is bounded and interpolated; this is 2.5D compositing, not full 3D. The dedicated standing character sprite for the bathroom is still missing. TV sequences are still images plus transcripts and signal effects, not actual videos.

## CI
npm install; npm run check (strict typecheck, build, ESLint, domain tests). Pages validates archive files, extracts both packs, and deploys the generated static site.
