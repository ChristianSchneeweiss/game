import type { GridState, Tile } from "@loot-game/game/tactical/types";
import { useMemo } from "react";
import { battlefieldTiles } from "@loot-game/game/tactical/queries";
import type { BattleSession } from "../-hooks/use-battle";
import type { EncounterId } from "./encounter-presentation";
import { useArenaStone } from "./arena-stone";
import { arenaPalette } from "./arena-palette";
import { ArenaFrame } from "./arena-frame";
import {
  TILE_SIZE,
  tileKey,
  tileToWorld,
  worldToTile,
} from "./tactical-presentation";

function AimGuide({
  origin,
  target,
  grid,
}: {
  origin: Tile;
  target: Tile;
  grid: GridState;
}) {
  const points = useMemo(() => {
    const start = tileToWorld(origin, grid.battlefield);
    const end = tileToWorld(target, grid.battlefield);
    const across = end[0] - start[0];
    const depth = end[2] - start[2];
    const distance = Math.hypot(across, depth);
    const dashes = Math.ceil(distance / 0.4);
    const positions = [];
    for (let index = 1; index < dashes - 1; index++) {
      for (const step of [index, index + 0.55]) {
        const progress = step / dashes;
        positions.push(
          start[0] + across * progress,
          1.22 + 0.8 * Math.sin(progress * Math.PI),
          start[2] + depth * progress,
        );
      }
    }
    return new Float32Array(positions);
  }, [origin, target, grid.battlefield]);
  return (
    <lineSegments>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[points, 3]} />
      </bufferGeometry>
      <lineBasicMaterial color="#ffeca1" toneMapped={false} />
    </lineSegments>
  );
}

/** Actual board dimensions define tiles, navigation obstacles, picking and scenery bounds. */
export function TacticalArena({
  grid,
  tactical,
  encounter,
  footprint,
}: {
  grid: GridState;
  tactical?: BattleSession["tactical"];
  encounter: EncounterId;
  footprint?: Tile[];
}) {
  const { width, height } = grid.battlefield;
  const colors = arenaPalette[encounter];
  const stone = useArenaStone();
  const movement = new Set(
    !tactical?.targeting
      ? tactical?.reachable.map((entry) => tileKey(entry.tile))
      : [],
  );
  const origin = grid.positions[grid.activation?.entityId ?? ""];
  const anchors = tactical?.spellGuidance?.aims;
  const spellRange = new Set(tactical?.spellGuidance?.range.map(tileKey));
  const castPositions = new Set(
    tactical?.spellGuidance?.castPositions.map(tileKey),
  );
  const preview = tactical?.preview?.legal ? tactical.preview.tiles : undefined;
  const area = new Set((preview ?? footprint)?.map(tileKey));
  const path = new Set(tactical?.path.map(tileKey));
  const threatened = new Set(tactical?.threat?.attacks.map(tileKey));
  const charged = new Set(
    tactical?.threat?.chargedRecipientIds.flatMap((id) =>
      grid.positions[id] ? [tileKey(grid.positions[id])] : [],
    ),
  );
  const halfWidth = (width * TILE_SIZE) / 2,
    halfHeight = (height * TILE_SIZE) / 2;
  return (
    <>
      <hemisphereLight args={["#d2eeff", "#6f628b", 1.6]} />
      <directionalLight
        position={[-halfWidth, 18, halfHeight]}
        intensity={3.1}
        color="#ffe7bf"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-halfWidth - 3}
        shadow-camera-right={halfWidth + 3}
        shadow-camera-top={halfHeight + 5}
        shadow-camera-bottom={-halfHeight - 5}
        shadow-bias={-0.001}
      />
      <directionalLight
        position={[halfWidth, 10, -halfHeight]}
        intensity={2.3}
        color={colors.rim}
      />
      <ArenaFrame
        encounter={encounter}
        battlefield={grid.battlefield}
        halfWidth={halfWidth}
        halfHeight={halfHeight}
      />
      {origin &&
        tactical?.preview?.legal &&
        tactical.selection?.aim === "tile" && (
          <AimGuide
            origin={origin}
            target={tactical.selection.tile}
            grid={grid}
          />
        )}
      {battlefieldTiles(grid).map((tile) => {
        const key = tileKey(tile),
          position = tileToWorld(tile, grid.battlefield);
        const outline = castPositions.has(key)
          ? "#8ccfff"
          : preview && area.has(key) && tactical?.targeting?.aim !== "global"
            ? "#ffdf89"
            : anchors?.has(key)
              ? "#87ffc5"
              : undefined;
        const color = area.has(key)
          ? "#ffc452"
          : path.has(key)
            ? "#71faff"
            : anchors?.has(key)
              ? "#51dfab"
              : spellRange.has(key)
                ? "#c39754"
                : movement.has(key)
                  ? "#409fae"
                  : (tile.x + tile.y) % 2
                    ? colors.stone
                    : colors.alternate;
        return (
          <group key={key} position={position}>
            <mesh
              geometry={stone.geometry}
              position={[0, -0.04, 0]}
              receiveShadow
              rotation={[0, ((tile.x * 3 + tile.y) * Math.PI) / 2, 0]}
            >
              <meshStandardMaterial
                map={stone.map}
                color={color}
                roughness={0.8}
              />
            </mesh>
            {(movement.has(key) || anchors?.has(key)) && (
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.081, 0]}>
                <ringGeometry args={[0.108, 0.17, 4]} />
                <meshBasicMaterial
                  color={anchors?.has(key) ? "#c7ffbd" : "#91e9fa"}
                />
              </mesh>
            )}
            {outline && (
              <mesh
                rotation={[-Math.PI / 2, 0, Math.PI / 4]}
                position={[0, 0.09, 0]}
              >
                <ringGeometry args={[TILE_SIZE * 0.61, TILE_SIZE * 0.66, 4]} />
                <meshBasicMaterial color={outline} toneMapped={false} />
              </mesh>
            )}
            {(threatened.has(key) || charged.has(key)) && (
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.085, 0]}>
                <ringGeometry
                  args={[
                    0.9,
                    charged.has(key) ? 1.07 : 0.94,
                    charged.has(key) ? 32 : 4,
                  ]}
                />
                <meshBasicMaterial
                  color={charged.has(key) ? "#ef7661" : "#c28b68"}
                />
              </mesh>
            )}
          </group>
        );
      })}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.075, 0]}
        onClick={(event) => {
          event.stopPropagation();
          const tile = worldToTile(
            event.point.x,
            event.point.z,
            grid.battlefield,
          );
          if (tile) tactical?.selectTile(tile, event.nativeEvent);
        }}
      >
        <planeGeometry args={[width * TILE_SIZE, height * TILE_SIZE]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </>
  );
}
