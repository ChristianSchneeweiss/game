import { castEffectFor, spellColors } from "./spell-appearance";
import type { VisualCue } from "./timeline";
import type { CombatImpact } from "./combat-impact";

type Point = [number, number, number];

export function frameCast(
  cue: VisualCue | undefined,
  positions: Map<string, Point>,
) {
  if (!cue?.casterId) return;
  const source = positions.get(cue.casterId);
  const effect = castEffectFor(cue);
  if (!source || !effect) return;
  const targets = cue.targetIds.flatMap((id) => {
    const point = positions.get(id);
    return point && id !== cue.casterId ? [point] : [];
  });
  const target = targets[0] ?? source;
  const center = targets.reduce(
    (sum, point) => [sum[0] + point[0], sum[1] + point[2]],
    [source[0], source[2]],
  );
  const support = cue.style === "ward" || cue.style === "heal";
  return {
    source,
    target,
    focusX: center[0] / (targets.length + 1),
    focusZ: center[1] / (targets.length + 1),
    angle: Math.atan2(target[0] - source[0], target[2] - source[2]),
    zoom: support ? 0.035 : cue.major ? 0.1 : 0.065,
    color: spellColors[effect],
    major: cue.major,
  };
}

export function castMotion(
  cast: NonNullable<ReturnType<typeof frameCast>>,
  impact: CombatImpact | undefined,
  phase: number,
  motionScale: number,
) {
  const approach = (1 - Math.cos(Math.PI * phase)) / 2;
  const focus = impact ? 1 - approach : approach;
  const heavy = impact?.critical || impact?.fallen;
  const kick = impact?.damage
    ? (heavy ? 1.5 : cast.major ? 1 : 0.6) * (1 - phase) ** 4
    : 0;
  const shake = motionScale * kick * Math.sin(phase * Math.PI * 6);
  return {
    magnification: 1 + motionScale * (cast.zoom * focus + 0.024 * kick),
    offsetX: shake * Math.sin(cast.angle) * 0.16,
    offsetZ: shake * (Math.cos(cast.angle) * 0.13 + 0.09),
    light: impact ? (1 - phase) ** 3 * (heavy ? 26 : 17) : approach * 4,
  };
}
