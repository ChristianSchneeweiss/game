import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { CastSample } from "./cast-demo";
import { SpellTypeSchema } from "@loot-game/game/spells/base/spell-types";
import { ActionFeedback } from "@/routes/battle/-presentation/action-feedback";
import { heroAppearanceFor } from "@/routes/battle/-presentation/hero-equipment";
import {
  Miniature,
  useMiniatureAssets,
} from "@/routes/battle/-presentation/miniature";
import { MiniatureBase } from "@/routes/battle/-presentation/miniature-base";
import { playbackPhase } from "@/routes/battle/-presentation/presentation-timing";
import {
  isMeleeSpell,
  type VisualCue,
} from "@/routes/battle/-presentation/timeline";
import {
  impactFraction,
  miniatureFor,
  miniatures,
} from "@/routes/battle/-presentation/visual-manifest";

const duration = 1800;
const sides = new Map<string, [number, number, number]>([
  ["caster", [-1.53, 0, 0]],
  ["target", [1.53, 0, 0]],
]);
const center = new Map<string, [number, number, number]>([
  ["caster", [0, 0, 0]],
]);
const opponent = miniatureFor({ team: "TEAM_B", type: "goblin" });
const ally = heroAppearanceFor({}, "teal");
const warrior = heroAppearanceFor(
  { equipped: { WEAPON: { itemType: "iron-sword" } } },
  "amber",
);
const mage = heroAppearanceFor(
  { equipped: { WEAPON: { itemType: "oakwarden-staff" } } },
  "amber",
);

type PreviewPhase = "casting" | "impact" | "ended";

function CastPlayback({
  clock,
  phase,
  setPhase,
}: {
  clock: ReturnType<typeof playbackPhase>;
  phase: PreviewPhase;
  setPhase: (phase: PreviewPhase) => void;
}) {
  const started = useRef(false);
  useFrame(() => {
    if (!started.current) {
      clock.start(duration);
      started.current = true;
    }
    const progress = clock.progress();
    if (progress === 1) setPhase("ended");
    else if (phase === "casting" && progress >= impactFraction)
      setPhase("impact");
  });
  return null;
}

function Camera({
  solo,
  raisedStaff,
}: {
  solo: boolean;
  raisedStaff: boolean;
}) {
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    camera.zoom = Math.min(
      size.width / (solo ? 3.7 : 6.44),
      size.height / (raisedStaff ? 3.98 : 3.39),
    );
    camera.lookAt(0, raisedStaff ? 1.58 : 1.08, 0);
    camera.updateProjectionMatrix();
  }, [camera, size, solo, raisedStaff]);
  return null;
}

export default function SpellPreview({ entry }: { entry: CastSample }) {
  const skillType = SpellTypeSchema.parse(entry.type);
  const melee = isMeleeSpell(skillType);
  const friendly = entry.targeting?.recipients === "allies";
  const solo = friendly && entry.targeting?.aim === "caster";
  const positions = solo ? center : sides;
  const assets = useMiniatureAssets(
    friendly ? [miniatures.party.url] : [miniatures.party.url, opponent.url],
  );
  const [play, setPlay] = useState(0);
  const [phase, setPhase] = useState<PreviewPhase>("casting");
  const [unavailable, setUnavailable] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const impact = phase === "impact";
  const ended = phase === "ended";
  const clock = useMemo(playbackPhase, [play]);
  const ready = [...assets.values()].every((result) => !!result.asset);
  useLayoutEffect(() => {
    const element = stage.current;
    if (!element) return;
    element.scrollIntoView({ block: "nearest" });
    const lost = () => setUnavailable(true);
    element.addEventListener("webglcontextlost", lost, true);
    return () => element.removeEventListener("webglcontextlost", lost, true);
  }, [ready, play, unavailable]);
  if (unavailable || [...assets.values()].some((result) => result.error))
    return <p role="status">The spell preview could not load.</p>;
  if (!ready) return <p role="status">Loading preview…</p>;
  const cue: VisualCue = {
    kind: "SPELL_CAST",
    casterId: "caster",
    targetIds: [solo ? "caster" : "target"],
    label: entry.name,
    style: melee ? "melee" : friendly ? "ward" : "spell",
    skillType,
  };
  return (
    <>
      <button
        type="button"
        className="replay-cast"
        disabled={!ended}
        onClick={() => {
          setPhase("casting");
          setPlay((previous) => previous + 1);
        }}
      >
        Replay
      </button>
      <div
        ref={stage}
        className="expedition-gear-preview"
        role="img"
        aria-label={`${entry.name} cast animation`}
      >
        <Canvas
          orthographic
          camera={{ position: [0, 3.55, 7.4], near: 0.1, far: 24 }}
          dpr={[1, 1.5]}
          frameloop={ended ? "demand" : "always"}
          fallback={<p>WebGL is unavailable.</p>}
        >
          <Camera solo={solo} raisedStaff={friendly} />
          {!ended && (
            <CastPlayback
              key={play}
              clock={clock}
              phase={phase}
              setPhase={setPhase}
            />
          )}
          <hemisphereLight args={["#d7eaff", "#948696", 1.56]} />
          <directionalLight
            position={[-3, 5, 4]}
            color="#ffe7bc"
            intensity={3.23}
          />
          <directionalLight
            position={[4, 3, -4]}
            color="#74edff"
            intensity={4}
          />
          {[...positions].map(([id, position]) => {
            const casting = id === "caster";
            const enemy = !casting && !friendly;
            const model = enemy ? opponent : miniatures.party;
            const appearance = casting ? (melee ? warrior : mage) : ally;
            return (
              <group
                key={id}
                position={position}
                rotation={[0, casting ? (solo ? 0.34 : 0.97) : -0.73, 0]}
              >
                <group position={[0, 0.163, 0]}>
                  <MiniatureBase color={enemy ? "#ff8b67" : "#7fdbd8"} />
                </group>
                <group position={[0, 0.173, 0]}>
                  <Miniature
                    asset={assets.get(model.url)!.asset!}
                    appearance={enemy ? "original" : appearance}
                    definition={model}
                    action={
                      casting && !ended
                        ? melee
                          ? "attack"
                          : friendly
                            ? "heal"
                            : "cast"
                        : enemy && impact
                          ? "hit"
                          : "idle"
                    }
                    cueKey={String(play)}
                    reducedMotion={ended}
                    deathSettled={false}
                    speed={1}
                    durationMs={duration}
                    cueProgress={clock.progress}
                  />
                </group>
              </group>
            );
          })}
          {!ended && (
            <ActionFeedback
              cue={cue}
              cueKey={String(play)}
              positions={positions}
              impact={impact}
              reducedMotion={false}
              phaseProgress={() =>
                impact
                  ? Math.max(
                      0,
                      (clock.progress() - impactFraction) /
                        (1 - impactFraction),
                    )
                  : Math.min(1, clock.progress() / impactFraction)
              }
            />
          )}
        </Canvas>
      </div>
    </>
  );
}
