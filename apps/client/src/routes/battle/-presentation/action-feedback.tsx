import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  DoubleSide,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  NormalBlending,
  Object3D,
  Sprite,
  type BufferGeometry,
} from "three";
import type { TimelineEventFull } from "@loot-game/game/timeline-events";
import type { Battlefield } from "@loot-game/game/tactical/types";
import { useArcaneLight } from "./arcane-light";
import {
  castEffectFor,
  spellColors,
  type CastEffect,
} from "./spell-appearance";
import { meleeSweep, spellFlight, spellImpact } from "./spell-geometry";
import { tileToWorld, TILE_SIZE } from "./tactical-presentation";
import type { VisualCue } from "./timeline";

type Point = [number, number, number];
type Phase = {
  impact: boolean;
  phaseProgress: () => number;
  reducedMotion: boolean;
};
type Light = ReturnType<typeof useArcaneLight>;
type Props = Phase & {
  cue?: VisualCue;
  cueKey: string;
  positions: Map<string, Point>;
  battlefield?: Battlefield;
  event?: TimelineEventFull["event"];
};
const additive = {
  transparent: true,
  depthWrite: false,
  blending: AdditiveBlending,
  toneMapped: false,
};
const sparkCount = 24;

export function ActionFeedback({
  cue,
  cueKey,
  positions,
  battlefield,
  event,
  ...phase
}: Props) {
  const light = useArcaneLight();
  if (!cue?.casterId) return null;
  const source = positions.get(cue.casterId);
  const effect = castEffectFor(cue);
  if (!source || !effect) return null;
  const melee = cue.style === "melee";
  const targets = [...new Set(cue.targetIds)];
  return (
    <group key={cueKey}>
      {!melee && !phase.reducedMotion && (
        <SourceLight
          position={source}
          color={spellColors[effect]}
          light={light}
          {...phase}
        />
      )}
      {targets.map((id) => {
        const target = positions.get(id);
        const resolved = castEffectFor(cue, id, event);
        if (!target || !resolved) return null;
        return (
          <group key={id}>
            {melee &&
              !phase.reducedMotion &&
              id !== cue.casterId &&
              resolved !== "restore" && (
                <Sweep
                  source={source}
                  target={target}
                  effect={resolved}
                  {...phase}
                />
              )}
            {!melee &&
              !phase.impact &&
              !phase.reducedMotion &&
              id !== cue.casterId && (
                <Flight
                  source={source}
                  target={target}
                  effect={resolved}
                  light={light}
                  phaseProgress={phase.phaseProgress}
                />
              )}
            {phase.impact && (
              <Impact
                position={target}
                effect={resolved}
                light={light}
                {...phase}
              />
            )}
          </group>
        );
      })}
      {battlefield && phase.impact && cue.tiles?.length ? (
        <group>
          {cue.tiles.map((tile) => {
            const position = tileToWorld(tile, battlefield);
            return (
              <mesh
                key={`${tile.x},${tile.y}`}
                position={[position[0], 0.112, position[2]]}
                rotation={[-Math.PI / 2, 0, Math.PI / 4]}
              >
                <ringGeometry args={[TILE_SIZE * 0.61, TILE_SIZE * 0.647, 4]} />
                <meshBasicMaterial
                  {...additive}
                  color={spellColors[effect]}
                  opacity={0.75}
                />
              </mesh>
            );
          })}
        </group>
      ) : null}
    </group>
  );
}

function Sweep({
  source,
  target,
  effect,
  impact,
  phaseProgress,
}: Phase & { source: Point; target: Point; effect: CastEffect }) {
  const mesh = useRef<Mesh<BufferGeometry, MeshBasicMaterial>>(null);
  const across = target[0] - source[0];
  const depth = target[2] - source[2];
  const distance = Math.hypot(across, depth);
  const geometry = useMemo(
    () => meleeSweep(effect, distance),
    [effect, distance],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame(() => {
    const phase = phaseProgress();
    const travel = impact ? 1 : Math.max(0, (phase - 0.42) / 0.58);
    const fade = impact ? Math.max(0, 1 - phase * 3) : Math.min(1, travel * 4);
    const sweep = mesh.current!;
    sweep.visible = fade > 0;
    sweep.material.opacity = fade;
    const progress = 0.18 + 0.82 * travel;
    sweep.position.set(
      source[0] + across * progress,
      1.27 + 0.32 * Math.sin(progress * Math.PI),
      source[2] + depth * progress,
    );
    sweep.rotation.set(0, Math.atan2(across, depth), travel - 0.79);
  });
  return (
    <mesh ref={mesh} geometry={geometry} visible={false}>
      <meshBasicMaterial vertexColors side={DoubleSide} {...additive} />
    </mesh>
  );
}

function SourceLight({
  position,
  color,
  light,
  impact,
  phaseProgress,
}: Phase & { position: Point; color: string; light: Light }) {
  const group = useRef<Group>(null);
  const seal = useRef<Mesh<BufferGeometry, MeshBasicMaterial>>(null);
  const glow = useRef<Sprite>(null);
  useFrame(() => {
    const time = phaseProgress();
    const strength = impact
      ? Math.max(0, 1 - time * 2.7)
      : Math.min(1, time * 5);
    group.current!.visible = strength > 0;
    seal.current!.rotation.z = (impact ? 1 + time : time) * 0.89;
    seal.current!.scale.setScalar(0.65 + 0.35 * strength);
    seal.current!.material.opacity = strength;
    glow.current!.material.opacity = 0.56 * strength;
    glow.current!.position.y = 0.54 + Math.min(1, impact ? 1 : time * 2) * 0.79;
  });
  return (
    <group ref={group} position={position} visible={false}>
      <mesh ref={seal} position={[0, 0.216, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.78, 2.78]} />
        <meshBasicMaterial map={light.seal} color={color} {...additive} />
      </mesh>
      <sprite ref={glow} scale={[2.72, 2.72, 1]}>
        <spriteMaterial map={light.halo} color={color} {...additive} />
      </sprite>
    </group>
  );
}

function Flight({
  source,
  target,
  effect,
  light,
  phaseProgress,
}: {
  source: Point;
  target: Point;
  effect: CastEffect;
  light: Light;
  phaseProgress: () => number;
}) {
  const flight = useMemo(
    () => spellFlight(source, target, effect),
    [source, target, effect],
  );
  const projectile = useRef<Group>(null);
  const trail = useRef<Mesh<BufferGeometry, MeshBasicMaterial>>(null);
  const color = spellColors[effect];
  useEffect(() => () => flight.geometry.dispose(), [flight]);
  useFrame(() => {
    const time = phaseProgress();
    const progress = Math.max(0, (time - 0.18) / 0.82);
    const step = Math.round(flight.steps * progress);
    const start = flight.electric ? 0 : Math.max(0, step - 24);
    flight.geometry.setDrawRange(
      start * flight.indicesPerStep,
      (step - start) * flight.indicesPerStep,
    );
    trail.current!.visible = step > 0;
    trail.current!.material.opacity = flight.electric ? 1 : 0.87;
    const orb = projectile.current!;
    orb.visible = time > 0;
    orb.position.set(...flight.path(progress));
    orb.scale.setScalar(Math.min(1, time * 6));
    orb.rotation.y = time * 6;
  });
  return (
    <>
      <mesh
        ref={trail}
        geometry={flight.geometry}
        visible={false}
        frustumCulled={false}
      >
        <meshBasicMaterial vertexColors side={DoubleSide} {...additive} />
      </mesh>
      <group ref={projectile} visible={false}>
        <sprite scale={[2.42, 2.42, 1]}>
          <spriteMaterial color={color} map={light.halo} {...additive} />
        </sprite>
        <mesh>
          <icosahedronGeometry args={[0.163, 1]} />
          <meshBasicMaterial color="#fff9cd" toneMapped={false} />
        </mesh>
        <mesh rotation={[0.7, 0, 0.35]}>
          <torusGeometry args={[0.238, 0.032, 5, 16]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      </group>
    </>
  );
}

function Impact({
  position,
  effect,
  light,
  phaseProgress,
  reducedMotion,
}: Phase & {
  position: Point;
  effect: CastEffect;
  light: Light;
}) {
  const motif = useMemo(() => spellImpact(effect), [effect]);
  useEffect(() => () => motif.dispose(), [motif]);
  const color = spellColors[effect];
  const bloom = useRef<Sprite>(null);
  const seal = useRef<Mesh<BufferGeometry, MeshBasicMaterial>>(null);
  const shape = useRef<Mesh<BufferGeometry, MeshBasicMaterial>>(null);
  const sparks = useRef<InstancedMesh>(null);
  const transform = useMemo(() => new Object3D(), []);
  const turns = [
    "torrent",
    "arcane",
    "water",
    "soul",
    "blades",
    "wind",
    "leaves",
    "restore",
    "drain",
  ].includes(effect);
  const solid = ["stone", "roots", "splinters", "bark"].includes(effect);
  useFrame(() => {
    const progress = reducedMotion ? 0.34 : phaseProgress();
    const fade = Math.min(1, (1 - progress) * 2.65);
    const rise = 1 - (1 - Math.min(1, progress * 3.8)) ** 3;
    const pulse = 0.87 + 0.16 * rise;
    shape.current!.scale.set(pulse, 0.26 + rise * 0.74, pulse);
    shape.current!.rotation.y = turns ? progress * 1.76 : 0;
    shape.current!.material.opacity = fade;
    seal.current!.rotation.z = -progress * 0.83;
    seal.current!.scale.setScalar(0.71 + 0.32 * rise + progress * 0.08);
    seal.current!.material.opacity = fade;
    bloom.current!.material.opacity = fade * (0.39 + 0.52 * (1 - rise));
    if (!sparks.current) return;
    const burst = 1 - (1 - progress) ** 3;
    for (let index = 0; index < sparkCount; index++) {
      const angle = index * 2.39996 + progress * (turns ? 1.18 : 0.1);
      const radius = 0.159 + burst * (0.694 + (index % 5) * 0.148);
      const lift =
        0.15 +
        burst * (0.47 + (index % 7) * 0.212) -
        progress * progress * (turns ? 0.02 : 0.45);
      transform.position.set(
        Math.cos(angle) * radius,
        lift,
        Math.sin(angle) * radius,
      );
      transform.rotation.set(
        Math.sin(angle) * 0.63,
        angle,
        -Math.cos(angle) * 0.75,
      );
      const size = fade * (0.018 + (index % 4) * 0.009);
      transform.scale.set(size, size * (2.1 + (1 - burst) * 5), size);
      transform.updateMatrix();
      sparks.current.setMatrixAt(index, transform.matrix);
    }
    sparks.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group position={[position[0], 0.219, position[2]]}>
      <sprite ref={bloom} position={[0, 0.812, 0]} scale={[3.919, 3.919, 1]}>
        <spriteMaterial {...additive} color={color} map={light.halo} />
      </sprite>
      <mesh ref={seal} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.74, 2.74]} />
        <meshBasicMaterial map={light.seal} color={color} {...additive} />
      </mesh>
      <mesh ref={shape} geometry={motif}>
        <meshBasicMaterial
          vertexColors
          side={DoubleSide}
          transparent
          depthWrite={false}
          toneMapped={false}
          blending={solid ? NormalBlending : AdditiveBlending}
        />
      </mesh>
      {!reducedMotion && (
        <instancedMesh
          ref={sparks}
          args={[undefined, undefined, sparkCount]}
          frustumCulled={false}
        >
          <octahedronGeometry />
          <meshBasicMaterial {...additive} color={color} />
        </instancedMesh>
      )}
    </group>
  );
}
