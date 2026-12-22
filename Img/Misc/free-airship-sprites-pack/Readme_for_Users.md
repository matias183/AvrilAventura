Every Cloud & Rail vehicle, and every CSAF sprite pack, in one download: the CSAF Sprite Library, https://csaf.itch.io/sprite-library

# Free Airship Sprites: the Cloud & Rail Sampler (Cloud & Rail 00)

4 pixel art vehicles for 2D games, free: a fantasy merchant airship with its own ground shadow, the same airship and a
sailboat as RPG Maker MZ world map vehicles, and a mine cart heaped with gold ore. Four directions each (south, west,
east, north), a still and a moving loop, hard pixel edges (binary alpha, no anti aliasing), every colour from one
224 colour palette. Ready for Godot 4 (SpriteFrames), RPG Maker MZ (character sheets) and any engine that reads PNG
frames or sheets.

This is a small cut of the paid Cloud & Rail volume: 1 of The Sky's 12 flying vessels,
2 of The World Map's 24 world map vehicles and 1 of Mine and Rail's 8 rail vehicles. Every image here is a
byte for byte copy of the file in the paid set; only the manifests (pack.json, frames.json, README_Godot.txt) are cut down
to name what is here.

## The vehicles

| vehicle | from | cell | frames | moving |
| --- | --- | --- | --- | --- |
| Merchant airship | The Sky | 256x256 | 4 directions x (still 1, move 6, shadow 1) = 32 | the brass propellers turn and the whole airship rises and falls: in profile its lowest pixel lifts 0, 3, 6, 9, 6, 3 px over the six frames |
| Merchant airship, world map | The World Map | 48x48 | 4 directions x 3 = 12 | one picture moved a pixel up and down, as RPG Maker MZ steps it |
| Sailboat, world map | The World Map | 48x48 | 4 directions x 3 = 12 | the same one pixel rock |
| Ore mine cart | Mine and Rail | 200x200 | 4 directions x (still 1, move 6) = 28 | in profile the spoked wheels turn and the gold glints; head-on and from behind the tub rides over fixed wheels |

## Where the files are

- `01_The_Sky/256x256/frames/merchantAirship_<idle|move|shadow>_<direction>_<n>.png`, one PNG per frame, and
  `256x256/sheets/merchantAirship_<state>_sheet.png` (columns = frames, rows = south, west, east, north).
- `02_The_World_Map/48x48/frames/<vehicle>_move_<direction>_0..2.png` and `48x48/sheets/<vehicle>_move_sheet.png`.
- `03_Mine_And_Rail/200x200/frames/mineCartOre_<idle|move>_<direction>_<n>.png` and `200x200/sheets/`.
- `frames.json` in each folder gives every frame's sheet, x, y, w and h; the one at the top maps all 84 frames.

## Placing them

**The airship flies.** The airship and its shadow share one 256 px cell and one origin. Draw the shadow first at about 50%
opacity, then the airship at the same position: the shadow's bottom row sits on row 246 of the cell, the airship's lowest
pixel sits 56 px above that, and the airship is centred on column 128. The shadow is one flat colour (#14180f) with hard
edges; set its opacity in your engine (Godot `modulate.a = 0.5`, GameMaker `image_alpha = 0.5`, RPG Maker MZ opacity 128).
To land or take off, move the airship and leave the shadow where it is.

**The mine cart stands on rails you lay.** In the 200 px cell its lowest pixel sits on ground row 190 and its centre on
column 100, in every facing. No track is drawn.

## Godot 4

Copy `01_The_Sky/engine_import/godot/256x256/` or `03_Mine_And_Rail/engine_import/godot/200x200/` into your project, add an
AnimatedSprite2D and set its Sprite Frames to `merchantAirship.tres` or `mineCartOre.tres`. Every animation is already
named (`idle_south`, `move_west`, `shadow_east` ...), sliced and timed, and the texture paths are relative, so the folder
works wherever you put it. For the shadow, add a second AnimatedSprite2D under the airship with modulate alpha 0.5. Set the
default texture filter to Nearest so the pixels stay crisp.

## RPG Maker MZ

- **World map:** copy `02_The_World_Map/rpgmaker_mz/img/characters/` into your project's `img/characters/`. In the
  Database, System 1, set the Airship image to `$CR_MerchantAirship` and the Boat (or Ship) image to `$CR_Sailboat`. The $ at
  the start of the name makes MZ read each file as one character of 3 columns x 4 rows. MZ shows column 1 while a vehicle is
  parked and steps 0, 1, 2, 1 while you drive it; it draws its own airship shadow.
- **Events:** `01_The_Sky/rpgmaker_mz/256x256/$MerchantAirship.png` and `03_Mine_And_Rail/rpgmaker_mz/200x200/$MineCartOre.png`
  go in `img/characters/` for a moored airship or a cart in a mine. The airship sheet's three columns are its move frames
  0, 1, 2; the cart sheet's are its move frames 4, 0, 2.

## Unity and anything else

Use the sheets: Sprite Mode Multiple, slice Grid By Cell Size (256, 48 or 200), Filter Mode Point, Compression None, and
build an animation from each row. Or use the single frame PNGs.

## How the art was made (so you are not surprised)

- West is an exact horizontal mirror of east for all four vehicles (the same picture flipped), so anything carried on one
  side swaps sides.
- The merchant airship's facings were generated separately, so details differ between views: two side propellers
  head-on and four from behind, no stern propeller from behind, and one of its two bow anchors is grey head-on.
- The world map vehicles were redrawn at 48 px by PixelLab's pixel art resize from the paid sets' stills, one scale per
  vehicle, then snapped to the palette. Their three frames are one picture moved in whole pixels by our code, so nothing
  turns at this size. The world map airship's envelope looks fuller head-on (about 1.4 times as wide as seen from
  behind), as the front view it was redrawn from does.
- The mine cart's head-on and rear loops are a rumble made by our code: the wheels stay put and the tub rides up two pixels
  and down one. Its side loop is generated; the generator cut small holes at the wheel hubs, which our tools filled from
  the still frame. It has no couplers drawn at its ends.
- The airship hover bob (0, 2, 4, 6, 4, 2 px) is added by our code on top of the generated motion, which has its own lift,
  so the ship rises a little more than the bob alone (0, 3, 6, 9, 6, 3 px in profile, 0, 2, 6, 8, 5, 3 head-on); its
  shadow is computed from the airship's own pixels.

## The full sets

- **Cloud & Rail** (the volume): 44 vehicles in three sets. The Sky, 12 airships, balloons and flying machines with
  ground shadows at 256 and 128 px; The World Map, 24 world map vehicles with three drop-in Vehicle sheets for RPG Maker
  MZ; Mine and Rail, 8 mine carts, a handcar, a steam engine and wagons at 200 and 100 px: https://csaf.itch.io/cloud-and-rail
- **Cart & Keel**: 25 medieval carts, wagons and boats on the same palette and ground line: https://csaf.itch.io/cart-and-keel
- **The CSAF Sprite Library** holds all three Cloud & Rail sets, Cart & Keel and every other CSAF sprite pack in one
  download, and every new pack joins it: https://csaf.itch.io/sprite-library

## Checked before shipping

Re-derived over this download by our pack proof (Kernel/sprites/pack_proof.js), not copied from the paid sets:

- 100 PNG files, every one a real PNG that decodes to real pixels and is exactly its declared cell or a whole
  sheet of it
- 1,456,532 opaque pixels, every one inside its set's palette, and every set palette inside the 224 colour master
- 11,083,776 pixels with strictly binary alpha: no anti aliasing, no soft upscale
- 252 frame map checks: every entry in each frames.json lands inside its sheet and has a real file
- 625 member checks: each folder carries its own manifest and no image lies outside the three folders

## Licence and AI disclosure

Free to use in any number of projects, personal or commercial. Do not resell or redistribute the files themselves; share
the link to the page instead. Full terms in LICENSE.txt.

The vehicles were generated with PixelLab, a pixel art AI model, on a paid plan whose terms permit commercial use, then
palette snapped, cleaned, gated and reviewed by us; the shadows, the hover bob, the mirrored west views and the world map
frame steps are made by our own code. Code: AI written. Graphics: AI generated. Sounds: none. Text: none.
Made by Core Systems Asset Factory.

More packs, guides and free tools: https://csassetfactory.com/
Credit is appreciated, never required: "Assets: Core Systems Asset Factory, csassetfactory.com"
