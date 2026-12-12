import {
  footprintTiles,
  legalCastQueries,
  potentialSelections,
  sameTile,
  tileKey,
  type ReachableTile,
} from "@loot-game/game/tactical/queries";
import type {
  CastSelection,
  GridSetup,
  SpatialActor,
  Targeting,
  Tile,
} from "@loot-game/game/tactical/types";

/** Show spell geometry even without a target, then suggest reachable casting positions. */
export function buildSpellGuidance(
  grid: GridSetup,
  actors: readonly SpatialActor[],
  casterId: string,
  targeting: Targeting,
  reachable: readonly ReachableTile[],
) {
  const range = new Map<string, Tile>();
  for (const selection of potentialSelections(grid, casterId, targeting)) {
    const tiles =
      selection.aim === "tile"
        ? [selection.tile]
        : footprintTiles(grid, casterId, targeting, selection);
    for (const tile of tiles) range.set(tileKey(tile), tile);
  }

  const casts = legalCastQueries(grid, actors, casterId, targeting);
  const aims = new Map<string, CastSelection>();
  const targets = new Map<string, CastSelection>();
  for (const { selection, tiles, recipientIds } of casts) {
    if (selection.aim === "tile") aims.set(tileKey(selection.tile), selection);
    if (selection.aim === "direction") {
      for (const tile of tiles) {
        const key = tileKey(tile);
        if (!aims.has(key)) aims.set(key, selection);
      }
    }
    for (const id of recipientIds) {
      const centered =
        selection.aim === "tile" &&
        sameTile(selection.tile, grid.positions[id]);
      if (centered || !targets.has(id)) targets.set(id, selection);
    }
  }
  const castPositions = casts.length
    ? []
    : reachable
        .filter(
          ({ tile, path }) =>
            path.length > 0 &&
            legalCastQueries(
              { ...grid, positions: { ...grid.positions, [casterId]: tile } },
              actors,
              casterId,
              targeting,
            ).length > 0,
        )
        .map(({ tile }) => tile);

  return {
    range: [...range.values()],
    castPositions,
    legal: casts.map(({ selection }) => selection),
    aims,
    targets,
  };
}
