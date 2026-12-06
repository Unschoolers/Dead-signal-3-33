# Cinematic renderer V0.6

Three Phaser 4 Beam filters: CRT (masked screen texture), rotor (angular shutter integration), and camera (combined selective-focus approximation, rain distortion, reflected light, exposure, mirror/anomaly warp, film grade and grain). HTML UI is outside the canvas. Canvas renderer retains legacy effects. Append ?renderDebug=1 to see measured frame rate and selected renderer. Reduced-flashes option also softens optical motion. No new story or game rules.

The camera pass uses authored normalized regions, not a physical depth map or ray-traced illumination. Rain and mirror region alignment and GPU cost need visual/device validation. See https://phaser.io/tutorials/phaser-4-shader-guide for the Beam filter API.
