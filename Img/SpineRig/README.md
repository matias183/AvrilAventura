# Avril Spine 2D assets

These transparent PNGs are rig parts extracted from the existing 48x64 artwork. Every part keeps the original canvas and pixel coordinates, so the layers align when placed at the same origin.

## Parts

- `avril-torso.png`
- `avril-arm-left.png`, `avril-arm-right.png`
- `avril-leg-left.png`, `avril-leg-right.png`
- `avril-collar.png`
- `avril-face.png`
- `avril-hat.png`

The five clothing pieces reconstruct `Img/ropa.png` pixel-for-pixel. No pixels were added or redrawn, and the original files were left unchanged.

## Suggested rig setup

- Keep all attachments on their 48x64 canvases and aligned to the same origin.
- Suggested draw order, back to front: legs, arms, torso, collar, face, hat.
- Approximate shoulder pivots: image coordinates `(17, 39)` and `(30, 39)`.
- Approximate hip pivots: `(22, 49)` and `(25, 49)`.
- The lowest visible foot pixels are at `y=57`; keep the root near `(24, 58)`.

These are image assets, not a Spine skeleton or animation project. Create the bones, slots, and animations in Spine 2D, then export its atlas and skeleton data for the game.
