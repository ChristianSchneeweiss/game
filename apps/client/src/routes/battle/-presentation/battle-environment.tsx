import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  Color,
  InstancedMesh,
  Object3D,
  Points,
} from "three";
import { ArenaFrame } from "./arena-frame";
import { arenaPalette } from "./arena-palette";
import { useArenaStone } from "./arena-stone";
import { useArcaneLight } from "./arcane-light";
import type { EncounterPresentation } from "./encounter-presentation";
import { TILE_SIZE } from "./tactical-presentation";

const columns = 10;
const rows = 4;
const tileWidth = 2.24;
const halfWidth = (columns * tileWidth) / 2;
const halfHeight = (rows * TILE_SIZE) / 2;

export function BattleEnvironment({
  encounter,
  reducedMotion,
  speed,
}: {
  encounter: EncounterPresentation;
  reducedMotion: boolean;
  speed: number;
}) {
  const floor = useRef<InstancedMesh>(null);
  const motes = useRef<Points>(null);
  const time = useRef(0);
  const stone = useArenaStone();
  const { seal } = useArcaneLight();
  const colors = arenaPalette[encounter.id];
  const dust = useMemo(
    () =>
      new Float32Array(
        Array.from({ length: 72 }, (_, index) => [
          Math.cos(index * 2.39) * 11.8,
          0.42 + (index % 12) * 0.336,
          Math.sin(index * 1.76) * 1.721 - 5.62,
        ]).flat(),
      ),
    [],
  );
  useFrame((_, delta) => {
    if (reducedMotion || !motes.current || speed === 0) return;
    time.current += Math.min(delta, 0.1) * speed;
    motes.current.position.set(
      Math.sin(time.current * 0.29) * 0.46,
      Math.sin(time.current * 0.49) * 0.37,
      0,
    );
  });
  useLayoutEffect(() => {
    const mesh = floor.current!;
    const tile = new Object3D();
    const tint = new Color();
    for (let index = 0; index < columns * rows; index++) {
      const column = index % columns,
        row = Math.floor(index / columns);
      tile.position.set(
        (column + 0.5) * tileWidth - halfWidth,
        -0.048,
        (row + 0.5) * TILE_SIZE - halfHeight,
      );
      tile.scale.x = tileWidth / TILE_SIZE;
      tile.rotation.y = (index % 2) * Math.PI;
      tile.updateMatrix();
      mesh.setMatrixAt(index, tile.matrix);
      mesh.setColorAt(
        index,
        tint.set((column + row) % 2 ? colors.stone : colors.alternate),
      );
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [colors]);
  return (
    <group position={[1.4, 0, 0]}>
      <hemisphereLight args={["#d7eaff", "#948696", 1.56]} />
      <directionalLight
        position={[-6, 12, 7]}
        intensity={3.1}
        color="#ffe7bf"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-bias={-0.001}
      />
      <directionalLight
        position={[7, 6, -6]}
        intensity={2.2}
        color={colors.rim}
      />
      <ArenaFrame
        encounter={encounter.id}
        halfWidth={halfWidth}
        halfHeight={halfHeight}
      />
      <instancedMesh
        ref={floor}
        args={[stone.geometry, undefined, columns * rows]}
        receiveShadow
      >
        <meshStandardMaterial map={stone.map} roughness={0.78} />
      </instancedMesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.071, 0]}>
        <planeGeometry args={[9.45, 9.45]} />
        <meshBasicMaterial
          color={colors.light}
          map={seal}
          transparent
          depthWrite={false}
          opacity={0.21}
          blending={AdditiveBlending}
        />
      </mesh>
      <points ref={motes}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dust, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={colors.light}
          size={0.062}
          transparent
          opacity={0.68}
          depthWrite={false}
        />
      </points>
    </group>
  );
}
