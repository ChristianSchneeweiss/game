import { useMemo, type ReactNode } from "react";
import { AdditiveBlending, Mesh, type Object3D } from "three";
import type { Battlefield } from "@loot-game/game/tactical/types";
import { arenaPalette } from "./arena-palette";
import { useArcaneLight } from "./arcane-light";
import { ArenaBeacon, BrokenPillar } from "./arena-stone";
import type { EncounterId } from "./encounter-presentation";
import { useMiniatureAssets } from "./miniature";
import { tileKey, tileToWorld } from "./tactical-presentation";

function Scenery({
  model,
  children,
}: {
  model?: Object3D;
  children?: ReactNode;
}) {
  const instance = useMemo(() => {
    const copy = model?.clone();
    copy?.traverse((node) => {
      if (node instanceof Mesh) {
        node.castShadow = true;
        node.receiveShadow = true;
      }
    });
    return copy;
  }, [model]);
  return instance ? <primitive object={instance} dispose={null} /> : children;
}

export function ArenaFrame({
  encounter,
  halfWidth,
  halfHeight,
  battlefield,
}: {
  encounter: EncounterId;
  halfWidth: number;
  halfHeight: number;
  battlefield?: Battlefield;
}) {
  const url = `/models/arenas/${encounter}.glb`;
  const scene = useMiniatureAssets([url]).get(url)?.asset?.scene;
  const shrine = scene?.getObjectByName("Shrine");
  const crest = scene?.getObjectByName("Crest");
  const obstacle = scene?.getObjectByName("Obstacle");
  const colors = arenaPalette[encounter];
  const { halo } = useArcaneLight();
  return (
    <>
      <mesh position={[0, -0.51, 0]} receiveShadow>
        <boxGeometry
          args={[halfWidth * 2 + 0.72, 0.65, halfHeight * 2 + 0.72]}
        />
        <meshStandardMaterial color="#23293a" roughness={0.85} />
      </mesh>
      <mesh position={[0, -0.21, 0]}>
        <boxGeometry
          args={[halfWidth * 2 + 0.82, 0.09, halfHeight * 2 + 0.82]}
        />
        <meshStandardMaterial color={colors.trim} metalness={0.31} />
      </mesh>
      <mesh position={[0, -0.123, 0]}>
        <boxGeometry
          args={[halfWidth * 2 + 0.52, 0.14, halfHeight * 2 + 0.52]}
        />
        <meshStandardMaterial color="#253341" />
      </mesh>
      <mesh position={[0, -0.755, 0]}>
        <boxGeometry
          args={[halfWidth * 2 + 0.74, 0.07, halfHeight * 2 + 0.74]}
        />
        <meshStandardMaterial color={colors.trim} metalness={0.47} />
      </mesh>
      {[-0.7, -0.35, 0, 0.35, 0.7].map((offset) => (
        <group
          key={offset}
          position={[offset * halfWidth, -0.463, halfHeight + 0.396]}
          scale={offset === 0 ? 1 : 0.539}
        >
          <Scenery model={crest} />
        </group>
      ))}
      {[-1, 1].flatMap((side) =>
        [-1, 1].map((end) => (
          <group
            key={`${side}:${end}`}
            position={[
              side * (halfWidth + 0.096),
              0,
              end * (halfHeight + 0.14),
            ]}
            scale={end < 0 ? 1 : 0.765}
          >
            <Scenery model={shrine}>
              <ArenaBeacon color={colors.light} />
            </Scenery>
            <sprite position={[0, 1.411, 0]} scale={[2.06, 2.06, 1]}>
              <spriteMaterial
                color={colors.light}
                map={halo}
                transparent
                opacity={0.6}
                blending={AdditiveBlending}
                depthWrite={false}
              />
            </sprite>
          </group>
        )),
      )}
      {battlefield?.blocked.map((tile) => (
        <group
          key={tileKey(tile)}
          position={tileToWorld(tile, battlefield)}
          rotation={[0, Math.sin(tile.x * 3 + tile.y) * 0.45, 0]}
        >
          <Scenery model={obstacle}>
            <BrokenPillar />
          </Scenery>
        </group>
      ))}
    </>
  );
}
