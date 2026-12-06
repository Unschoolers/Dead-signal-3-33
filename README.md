# Dead Signal — 03:33 AM

A 2.5D psychological horror game in Phaser 4.2.1. The player is seated facing a CRT; the protagonist is always seen from behind.

## Run locally
Extract the runtime assets first: `unzip -o dead-signal-assets.zip 'assets/*'`. Run `npm install`, `npm run check`, then `cp dist/game.js .` before serving this directory over HTTP (for example, `python -m http.server 8000`) and open http://localhost:8000. Phaser loads from a pinned CDN.

## GitHub Pages
In **Settings → Pages → Build and deployment → Source**, select **GitHub Actions** once. The workflow in `.github/workflows/pages.yml` deploys on every push to main and can be run manually.
Expected URL: https://unschoolers.github.io/Dead-signal-3-33/

## Controls
- Left / right arrows or CH buttons: change channel.
- E / Observe: collect channel clue.
- Click or tap a room object (or keys 1–4) to focus on it.
- R / Report: report a suspected anomaly.
- Sound button: toggle ambient tone.

Collect all six clues and report three anomalies before the signal overtakes you.

## Prototype limitations
The approved photographic room and six CRT channel stills are included in `dead-signal-assets.zip` and extracted automatically during deployment. The scene includes procedural rain, fan movement, flicker and glitches; the character and depth-of-field are baked into the room image. Separate animated character layers, real video loops, spatial audio, tree shadows and dynamic depth-of-field remain pending.
