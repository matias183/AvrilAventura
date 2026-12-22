SHOREBREAK  /  Animated Beach Waves & Foam  /  v1.0

Place sheets/combined.png on a layer above a matching top-down beach.
Slice the atlas into 32 x 32 px cells. Each row is one tile animation.
Play all rows together: columns 0-31, left to right, 12.5 fps (80 ms/frame).
Use nearest-neighbor sampling, no padding or spacing.
Rows from top: straight_S, straight_W, straight_N, straight_E, outer_SE, outer_SW, outer_NW, outer_NE, inner_NW, inner_NE, inner_SE, inner_SW.
Straight directions indicate the sand side; outer directions indicate the sand
corner. Inner directions indicate the water corner. Each boundary crosses the
midpoint of the tile edge. The example base shows the expected shoreline.
For tinting, hiding or adjusting layers, stack wet-sand, wash and foam in that
order instead of combined. Keep all layers on the same frame.
Example: use example/base.png, place tiles from example/layout.txt left to
right row by row; dots are empty. assembled.png shows column 7 (zero-based).

32pxの格子に配置します。1行が1パーツ、左から32コマを80msずつ同期再生します。
straight は砂側、outer は砂のある角、inner は海のある角を表します。
配置図の . は空欄です。境界はタイル辺の中央で接続します。
合成済み画像を使うか、濡れ跡・水・泡をこの順番で重ねてください。
