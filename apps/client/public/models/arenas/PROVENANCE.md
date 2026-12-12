# Arena scenery

Run `bun scripts/create-arena-art.ts` from the repository root to rebuild the six original scenery sets. The script uses the project's geometry helpers in `scripts/miniature-sculpt.ts` and the colors in `apps/client/src/routes/battle/-presentation/arena-palette.ts`.

Each GLB contains a `Shrine`, `Crest` and `Obstacle`. The scene places copies around the board and on blocked tiles. The court, forest, crypt, ashen, storm and tides sets use the same names so the renderer can change the setting without changing the map. The painted backgrounds are tracked separately in [the design guide](../../../../../DESIGN.md).
