import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Component,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { PCFShadowMap, PointLight, Vector3 } from "three";
import type { Entity } from "@loot-game/game/entity-types";
import type { Stats, VisualCue } from "./timeline";
import { useMiniatureAssets } from "./miniature";
import { miniatureFor, sceneFault } from "./visual-manifest";
import { ActionFeedback } from "./action-feedback";
import type { TimelineEventFull } from "@loot-game/game/timeline-events";
import { BattleEnvironment } from "./battle-environment";
import { encounterFor } from "./encounter-presentation";
import { appearanceFor } from "./miniature-appearance";
import { BattleActor } from "./battle-actor";
import { BattleLabels } from "./battle-labels";
import { recoveryProgress, type CombatImpact } from "./combat-impact";
import { castMotion, frameCast } from "./combat-camera";
import type { ConditionDetail } from "./battle-effects";
import type { GridState } from "@loot-game/game/tactical/types";
import type { BattleSession } from "../-hooks/use-battle";
import { TacticalArena } from "./tactical-arena";
import {
  gridCameraZoom,
  TILE_SIZE,
  tileToWorld,
} from "./tactical-presentation";

type Props = {
  grid?: GridState;
  tactical?: BattleSession["tactical"];
  participants: Entity[];
  stats: Map<string, Stats>;
  conditions: Map<string, ConditionDetail>;
  durationMs: number;
  activeId?: string;
  selected: string[];
  legal: string[];
  inspected?: string;
  onPick: (id: string) => void;
  cue?: VisualCue;
  resolvedEvent?: TimelineEventFull["event"];
  cueKey: string;
  impact: boolean;
  contact?: CombatImpact;
  motionScale: number;
  phaseProgress: () => number;
  cueProgress: () => number;
  speed: number;
  reducedMotion: boolean;
  onFailure: () => void;
};
type FrameSample = { frames: number; p50: number; p95: number; max: number };
export type SceneMetrics = FrameSample & {
  calls: number;
  triangles: number;
  geometries: number;
  textures: number;
  playback?: FrameSample & { kinds: string[] };
};
function frameSample(values: number[]): FrameSample {
  const sorted = [...values].sort((a, b) => a - b);
  return {
    frames: values.length,
    p50: sorted[Math.floor(sorted.length * 0.5)] ?? 0,
    p95: sorted[Math.floor(sorted.length * 0.95)] ?? 0,
    max: sorted.at(-1) ?? 0,
  };
}

declare global {
  interface Window {
    __battleSceneMetrics?: SceneMetrics;
  }
}

export class GraphicsBoundary extends Component<
  { children: ReactNode; onFailure: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? (
      <p role="alert">
        The 3D renderer could not start. Switch to Cards to continue fighting.
      </p>
    ) : (
      this.props.children
    );
  }
}

export function formation(participants: Entity[]) {
  const positions = new Map<string, [number, number, number]>();
  for (const team of ["TEAM_A", "TEAM_B"]) {
    const members = participants.filter((p) => p.team === team);
    members.forEach((entity, i) => {
      positions.set(
        entity.id,
        team === "TEAM_A"
          ? [-7 + i * 3.15, 0, members.length === 1 ? 0 : (i - 0.5) * 4.4]
          : [
              (i % 2) * 6.3 + Math.floor(i / 2) * 3.15,
              0,
              members.length <= 2
                ? (i - (members.length - 1) / 2) * 3.5
                : (Math.floor(i / 2) - 0.5) * 4.4,
            ],
      );
    });
  }
  return positions;
}

function CameraAndMetrics({
  positions,
  labels,
  onFailure,
  cue,
  contact,
  phaseProgress,
  motionScale,
  speed,
  participants,
  grid,
}: Pick<
  Props,
  | "cue"
  | "contact"
  | "phaseProgress"
  | "motionScale"
  | "speed"
  | "participants"
  | "grid"
  | "onFailure"
> & {
  positions: Map<string, [number, number, number]>;
  labels: Map<string, HTMLDivElement>;
}) {
  const { camera, size, gl, invalidate } = useThree();
  const times = useRef<number[]>([]);
  const activeTimes = useRef<number[]>([]);
  const activeKinds = useRef(new Set<string>());
  const frameCount = useRef(0);
  const point = useMemo(() => new Vector3(), []);
  const light = useRef<PointLight>(null);
  const cast = useMemo(() => frameCast(cue, positions), [cue, positions]);
  const zoom = grid
    ? gridCameraZoom(
        grid.battlefield.width,
        grid.battlefield.height,
        size.width,
        size.height,
      )
    : Math.min(size.width / 24, size.height / 9.3);
  const center = grid ? 0 : 1.4;
  const depth = grid ? 18 : 15;
  const labelHeights = useMemo(
    () =>
      new Map(
        participants.map((entity) => [
          entity.id,
          miniatureFor(entity).labelHeight,
        ]),
      ),
    [participants],
  );
  useEffect(() => {
    gl.domElement.addEventListener("webglcontextlost", onFailure);
    return () =>
      gl.domElement.removeEventListener("webglcontextlost", onFailure);
  }, [gl, onFailure]);
  useLayoutEffect(() => {
    if ("zoom" in camera && size.width && size.height) {
      camera.zoom = zoom;
      camera.position.set(center, grid ? 17.5 : 9.5, depth);
      camera.lookAt(center, grid ? 0.55 : 1.65, 0);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      // Keep overhead labels within one projected tile as the viewport changes.
      for (const label of labels.values()) {
        label.style.setProperty(
          "--name-width",
          `${Math.max(24, zoom * (grid ? TILE_SIZE : 3.15) - 4)}px`,
        );
      }
    }
  }, [camera, size, labels, center, depth, zoom]);
  useLayoutEffect(() => invalidate());
  useFrame((_, delta) => {
    const phase = phaseProgress();
    const motion =
      cast && motionScale > 0
        ? castMotion(cast, contact, phase, motionScale)
        : undefined;
    const magnification = motion?.magnification ?? 1;
    const pan = 1 - 1 / magnification;
    camera.position.x =
      center +
      ((cast?.focusX ?? center) - center) * pan +
      (motion?.offsetX ?? 0);
    camera.position.z =
      depth + (cast?.focusZ ?? 0) * pan + (motion?.offsetZ ?? 0);
    if (zoom && camera.zoom !== zoom * magnification) {
      camera.zoom = zoom * magnification;
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();
    if (light.current) {
      light.current.intensity = motion?.light ?? 0;
      if (cast && motion) {
        const origin = contact ? cast.target : cast.source;
        light.current.position.set(origin[0], 2.45, origin[2] + 1.1);
        light.current.color.set(cast.color);
      }
    }
    for (const [id, position] of positions) {
      point
        .set(position[0], labelHeights.get(id) ?? 2.6, position[2])
        .project(camera);
      const label = labels.get(id);
      if (label) {
        const horizontal = ((point.x + 1) * size.width) / 2;
        const vertical = Math.max(26, ((1 - point.y) * size.height) / 2);
        label.style.transform = `translate(${horizontal}px, ${vertical}px) translate(-50%, -100%)`;
        label.style.visibility = "visible";
        if (contact?.targets.has(id)) {
          const number = label.querySelector<HTMLElement>(".battle-float");
          const loss = label.querySelector<HTMLElement>(".battle-health-loss");
          const progress = motionScale ? phase : 0.35;
          if (loss)
            loss.style.transform = `scaleX(${1 - Math.max(0, (progress - 0.3) / 0.7) ** 2})`;
          if (number) {
            const lift = 1 - (1 - progress) ** 3;
            const punch = motionScale
              ? 0.24 * Math.sin(Math.min(1, progress * 3) * Math.PI)
              : 0;
            const left =
              Math.max(34, Math.min(size.width - 34, horizontal)) - horizontal;
            const top = vertical < 84 ? 66 : 3;
            number.style.transform = `translate(calc(-50% + ${left}px), ${top - lift * 17}px) scale(${1 + punch})`;
            number.style.opacity = String(Math.min(1, (1 - progress) * 5));
          }
        }
      }
    }
    const values = times.current;
    values.push(delta * 1000);
    if (values.length > 1800) values.shift();
    if (cue && speed > 0) {
      activeTimes.current.push(delta * 1000);
      if (activeTimes.current.length > 1800) activeTimes.current.shift();
      activeKinds.current.add(cue.kind);
    }
    if (++frameCount.current % 60 === 0) {
      window.__battleSceneMetrics = {
        ...frameSample(values),
        playback: {
          ...frameSample(activeTimes.current),
          kinds: [...activeKinds.current],
        },
        calls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
        geometries: gl.info.memory.geometries,
        textures: gl.info.memory.textures,
      };
    }
  });
  return <pointLight ref={light} intensity={0} distance={5} />;
}

function Diorama({
  onFailure,
  labels,
  onAssetStatus,
  ...props
}: Props & {
  labels: Map<string, HTMLDivElement>;
  onAssetStatus: (status: string) => void;
}) {
  const definitions = useMemo(
    () => props.participants.map(miniatureFor),
    [props.participants],
  );
  const assets = useMiniatureAssets(
    definitions.map((definition) => definition.url),
  );
  const positions = useMemo(
    () =>
      props.grid
        ? new Map(
            props.participants.map((entity) => [
              entity.id,
              tileToWorld(
                props.grid!.positions[entity.id],
                props.grid!.battlefield,
              ),
            ]),
          )
        : formation(props.participants),
    [props.participants, props.grid],
  );
  const recovery = () =>
    recoveryProgress(props.phaseProgress(), props.durationMs, props.contact);
  useFrame(() => {
    if (
      !props.grid ||
      props.cue?.kind !== "MOVE" ||
      !props.cue.casterId ||
      !props.cue.path?.length ||
      props.reducedMotion
    )
      return;
    const route = props.cue.path;
    const fraction = props.cueProgress() * (route.length - 1);
    const segment = Math.min(route.length - 1, Math.floor(fraction));
    const start = tileToWorld(route[segment], props.grid.battlefield);
    const end = tileToWorld(
      route[Math.min(segment + 1, route.length - 1)],
      props.grid.battlefield,
    );
    const position = positions.get(props.cue.casterId);
    if (position) {
      position[0] = start[0] + (end[0] - start[0]) * (fraction - segment);
      position[2] = start[2] + (end[2] - start[2]) * (fraction - segment);
    }
  });
  useEffect(() => {
    const failed = new Set<string>();
    let loading = false;
    let missingClip = false;
    for (const definition of definitions) {
      const result = assets.get(definition.url);
      if (result?.error) failed.add(definition.name);
      else if (!result?.asset) loading = true;
      else {
        const clips = new Set<string>();
        for (const clip of result.asset.animations)
          if (clip.duration > 0) clips.add(clip.name);
        missingClip ||= Object.values(definition.clips).some(
          (name) => name !== null && !clips.has(name),
        );
      }
    }
    onAssetStatus(
      failed.size
        ? `${[...failed].join(", ")} unavailable · simple miniature fallback`
        : loading
          ? "Loading miniatures…"
          : missingClip
            ? "Animation unavailable · impact markers remain active"
            : "",
    );
    if (!loading && !failed.size) performance.mark("battle-model-ready");
  }, [assets, definitions, onAssetStatus]);
  if (sceneFault === "graphics")
    throw new Error("Development graphics failure check");
  return (
    <>
      <CameraAndMetrics
        grid={props.grid}
        positions={positions}
        participants={props.participants}
        labels={labels}
        onFailure={onFailure}
        cue={props.cue}
        contact={props.contact}
        phaseProgress={props.phaseProgress}
        motionScale={props.motionScale}
        speed={props.speed}
      />
      {props.grid ? (
        <TacticalArena
          grid={props.grid}
          tactical={props.tactical}
          footprint={props.cue?.tiles}
          encounter={encounterFor(props.participants).id}
        />
      ) : (
        <BattleEnvironment
          encounter={encounterFor(props.participants)}
          reducedMotion={props.reducedMotion}
          speed={props.speed}
        />
      )}
      {props.participants.map((entity) => (
        <BattleActor
          key={entity.id}
          {...props}
          entity={entity}
          reaction={props.contact?.targets.get(entity.id)}
          source={positions.get(
            props.contact?.targets.get(entity.id)?.sourceId ?? "",
          )}
          recovery={recovery}
          aim={positions.get(
            props.cue?.targetIds.find((id) => id !== entity.id) ?? "",
          )}
          stats={props.stats.get(entity.id)}
          selected={props.selected.includes(entity.id)}
          legal={props.legal.includes(entity.id)}
          active={props.activeId === entity.id}
          // Movement planning picks the ground through the miniature's tall hitbox.
          onPick={
            props.tactical &&
            (!props.tactical.targeting ||
              (props.tactical.spellGuidance?.castPositions.length ?? 0) > 0) &&
            props.tactical.reachable.length > 0
              ? undefined
              : props.onPick
          }
          appearance={appearanceFor(entity, props.participants)}
          position={positions.get(entity.id)!}
          asset={assets.get(miniatureFor(entity).url)?.asset}
        />
      ))}
      <ActionFeedback
        battlefield={props.grid?.battlefield}
        event={props.resolvedEvent}
        cue={props.cue}
        cueKey={props.cueKey}
        positions={positions}
        impact={props.impact}
        phaseProgress={props.phaseProgress}
        reducedMotion={props.reducedMotion}
      />
    </>
  );
}

export default function BattleScene(props: Props) {
  const labels = useRef(new Map<string, HTMLDivElement>());
  const [assetStatus, setAssetStatus] = useState("Loading miniatures…");
  return (
    <div className="battle-canvas-wrap">
      <GraphicsBoundary onFailure={props.onFailure}>
        <Canvas
          orthographic
          frameloop={
            props.reducedMotion || props.speed === 0 ? "demand" : "always"
          }
          shadows={{ type: PCFShadowMap }}
          dpr={[1, 1.5]}
          camera={{ position: [0.4, 8.5, 15], near: 0.1, far: 100, zoom: 50 }}
          fallback={<p>WebGL is unavailable. Use Cards to continue.</p>}
        >
          <Diorama
            {...props}
            labels={labels.current}
            onAssetStatus={setAssetStatus}
          />
        </Canvas>
      </GraphicsBoundary>
      <BattleLabels {...props} labels={labels.current} />
      {assetStatus && (
        <p className="battle-asset-notice" role="status">
          {assetStatus}
        </p>
      )}
    </div>
  );
}
