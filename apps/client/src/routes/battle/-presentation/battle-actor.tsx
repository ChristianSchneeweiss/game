import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { Group } from "three";
import type { Entity } from "@loot-game/game/entity-types";
import type { Stats, VisualCue } from "./timeline";
import { Miniature, type MiniatureAssetResult } from "./miniature";
import { MiniatureBase } from "./miniature-base";
import { impactFraction, miniatureFor } from "./visual-manifest";
import { meleeReach, recoilDistance, type Reaction } from "./combat-impact";
import { hasSpellFeedback } from "./spell-appearance";
import type { MiniatureAppearance } from "./miniature-appearance";

type ActorProps = {
  entity: Entity;
  position: [number, number, number];
  aim?: [number, number, number];
  source?: [number, number, number];
  reaction?: Reaction;
  recovery: () => number;
  cueProgress: () => number;
  asset: MiniatureAssetResult["asset"];
  appearance: MiniatureAppearance;
  stats?: Stats;
  active: boolean;
  selected: boolean;
  legal: boolean;
  cue?: VisualCue;
  cueKey: string;
  impact: boolean;
  speed: number;
  durationMs: number;
  reducedMotion: boolean;
  onPick?: (id: string) => void;
};

export function BattleActor({
  entity,
  position,
  asset,
  appearance,
  stats,
  active,
  selected,
  legal: isLegal,
  ...props
}: ActorProps) {
  const placement = useRef<Group>(null);
  const root = useRef<Group>(null);
  const definition = miniatureFor(entity);
  const dead = stats?.flags.dead;
  const legal = isLegal && !dead;
  const path =
    props.cue?.kind === "MOVE" &&
    props.cue.casterId === entity.id &&
    !props.reducedMotion &&
    !dead
      ? props.cue.path
      : undefined;
  const steps = Math.max(0, (path?.length ?? 0) - 1);
  const hit = props.impact && props.cue?.targetIds.includes(entity.id);
  const struck = props.reaction && props.reaction.change < 0;
  const casting =
    props.cue?.casterId === entity.id && hasSpellFeedback(props.cue);
  const action = dead
    ? "death"
    : casting
      ? props.cue?.style === "melee"
        ? "attack"
        : props.cue?.style === "heal" || props.cue?.style === "ward"
          ? "heal"
          : "cast"
      : struck
        ? "hit"
        : steps && definition.clips.walk
          ? "walk"
          : "idle";
  const color = dead
    ? "#535652"
    : selected
      ? "#f2d393"
      : legal
        ? "#b3d7cf"
        : (stats?.team ?? entity.team) === "TEAM_A"
          ? "#5fd7ff"
          : "#ff7659";
  useFrame(() => {
    if (placement.current) placement.current.position.set(...position);
    if (!root.current) return;
    const progress = poseProgress();
    root.current.position.set(0, 0.2, 0);
    if (path && steps && progress < 1) {
      const index = Math.floor(progress * steps);
      const from = path[index];
      const to = path[index + 1];
      root.current.rotation.y = Math.atan2(to.x - from.x, to.y - from.y);
    } else if (casting && props.aim && !props.reducedMotion) {
      const facing = definition.facing;
      const aim = Math.atan2(
        props.aim[0] - position[0],
        props.aim[2] - position[2],
      );
      const turn = Math.atan2(Math.sin(aim - facing), Math.cos(aim - facing));
      const weight = Math.min(1, progress * 5, (1 - progress) * 4);
      root.current.rotation.y = facing + turn * weight;
      if (props.cue?.style === "melee") {
        const reach = meleeReach(progress);
        root.current.position.x = Math.sin(aim) * reach;
        root.current.position.z = Math.cos(aim) * reach;
      }
    } else {
      root.current.rotation.y = definition.facing;
    }
    if (struck && props.source && !props.reducedMotion) {
      const across = position[0] - props.source[0];
      const depth = position[2] - props.source[2];
      const distance = Math.hypot(across, depth);
      if (distance > 0) {
        const force = recoilDistance(
          props.recovery(),
          !!(props.reaction?.critical || props.reaction?.fallen),
        );
        root.current.position.x += (across / distance) * force;
        root.current.position.z += (depth / distance) * force;
      }
    }
  });
  function poseProgress() {
    return casting && props.impact
      ? impactFraction + (1 - impactFraction) * props.recovery()
      : props.cueProgress();
  }
  return (
    <group ref={placement} position={position}>
      <group position={[0, 0.18, 0]}>
        <MiniatureBase color={color} selected={selected} legal={legal} />
      </group>
      {active && (
        <mesh
          position={[0, definition.labelHeight + 0.22, 0]}
          rotation={[0, 0, Math.PI]}
        >
          <coneGeometry args={[0.18, 0.36, 4]} />
          <meshBasicMaterial color="#e3bd74" />
        </mesh>
      )}
      {selected &&
        [0, 1, 2, 3].map((i) => (
          <mesh
            key={i}
            position={[
              Math.cos((i * Math.PI) / 2) * 1.04,
              0.22,
              Math.sin((i * Math.PI) / 2) * 1.04,
            ]}
            rotation={[0, (-i * Math.PI) / 2, Math.PI / 2]}
          >
            <coneGeometry args={[0.1, 0.22, 3]} />
            <meshBasicMaterial color="#ffdf9c" />
          </mesh>
        ))}
      {hit && props.cue?.kind === "EFFECT_TRIGGER" && (
        <mesh position={[0, 0.226, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.98, 1.062, 32]} />
          <meshBasicMaterial
            color={props.cue.style === "heal" ? "#9ef0b7" : "#ffbd90"}
            transparent
            opacity={0.8}
          />
        </mesh>
      )}
      <group
        ref={root}
        rotation={[0, definition.facing, 0]}
        position={[0, 0.2, 0]}
      >
        {asset ? (
          <Miniature
            asset={asset}
            appearance={appearance}
            definition={definition}
            action={action}
            cueKey={
              dead
                ? "death"
                : casting || hit || action === "walk"
                  ? props.cueKey
                  : action
            }
            speed={props.speed}
            cueProgress={
              casting || action === "walk" ? poseProgress : undefined
            }
            reactionProgress={
              struck && (action === "hit" || action === "death")
                ? props.recovery
                : undefined
            }
            cueDurationMs={props.durationMs}
            durationMs={
              action === "walk"
                ? (2 * props.durationMs) / steps
                : props.durationMs
            }
            reducedMotion={props.reducedMotion}
            deathSettled={!!dead && !props.reaction?.fallen}
          />
        ) : (
          <group rotation={[0, 0, dead ? Math.PI / 2 : 0]}>
            <mesh position={[0, 0.85, 0]} castShadow>
              <capsuleGeometry args={[0.35, 0.85, 4, 8]} />
              <meshStandardMaterial color={color} />
            </mesh>
            <mesh position={[0, 1.7, 0]}>
              <icosahedronGeometry args={[0.3, 0]} />
              <meshStandardMaterial color="#e5d6b4" />
            </mesh>
          </group>
        )}
      </group>
      {/* One stable generous proxy; scenery and model details do not compete for input. */}
      <mesh
        position={[0, 1.3, 0]}
        onClick={
          props.onPick
            ? (event) => {
                event.stopPropagation();
                props.onPick?.(entity.id);
              }
            : undefined
        }
      >
        <boxGeometry args={[1.7, 2.8, 1.7]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}
