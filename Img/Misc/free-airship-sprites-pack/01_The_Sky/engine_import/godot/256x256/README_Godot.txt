CLOUD & RAIL · THE SKY (free sampler cut) — Godot 4 drop-in

1. Copy every file in this folder into your Godot 4 project.
2. Add an AnimatedSprite2D and set its Sprite Frames to <character>.tres.
3. play("idle_south") — every animation below is already named, ordered and sliced.

Characters (1): merchantAirship
Animations per character (12): idle_south, idle_west, idle_east, idle_north, move_south, move_west, move_east, move_north, shadow_south, shadow_west, shadow_east, shadow_north
Cell: 256x256. Regions come from frames.json, which ships beside the art.

Set Filter to Nearest on the imported textures (Project Settings > Rendering >
Textures > Canvas Textures > Default Texture Filter = Nearest) so the pixels stay crisp.

These .tres files are loaded in a real Godot 4 headless run before this pack ships, and the
animation count, frame count and every atlas region are compared against this file.
