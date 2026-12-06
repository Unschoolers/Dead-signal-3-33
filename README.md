# Dead Signal — 03:33 AM

A 2.5D psychological horror game in Phaser 4.2.1. The player is seated facing a CRT; the protagonist is always seen from behind.

## Run locally
Serve this directory over HTTP (for example, `python -m http.server 8000`) and open http://localhost:8000. Phaser loads from a pinned CDN.

## GitHub Pages
In **Settings → Pages → Build and deployment → Source**, select **GitHub Actions** once. The workflow in `.github/workflows/pages.yml` deploys on every push to main and can be run manually.
Expected URL: https://unschoolers.github.io/Dead-signal-3-33/

## Controls
- Left / right arrows or CH buttons: change channel.
- E / Observe: collect channel clue.
- Click or tap a room object (or keys 1–4) to focus on it.
- R / Report: report a suspected anomaly.
- Sound button: toggle ambient tone.

Collect all five clues and report three anomalies before the signal overtakes you.

## Prototype limitations
The room currently has a procedural fallback. Add the approved background as `assets/room.jpg` (16:9). Photorealistic animated layers, TV video loops, spatial audio, tree shadows and true depth-of-field are pending. This is a gameplay scaffold, not the final art implementation.
