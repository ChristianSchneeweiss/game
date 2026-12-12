import type { DisplayFrame } from "./timeline";
import { impactFraction } from "./visual-manifest";

export type Reaction = {
  change: number;
  critical: boolean;
  fallen: boolean;
  sourceId?: string;
};

export function combatImpact(before: DisplayFrame, after: DisplayFrame) {
  const targets = new Map<string, Reaction>();
  const event = after.event?.event;
  const impacts =
    event?.eventType === "SPELL_CAST" || event?.eventType === "EFFECT_TRIGGER"
      ? event.data.impacts
      : undefined;
  let damage = false;
  let critical = false;
  let fallen = false;
  for (const id of after.cue?.targetIds ?? []) {
    const previous = before.stats.get(id);
    const current = after.stats.get(id);
    if (!previous || !current) continue;
    const change = current.health - previous.health;
    if (!change) continue;
    const hits = impacts?.filter(
      (hit) =>
        hit.targetId === id &&
        Math.sign(hit.healthChange) === Math.sign(change),
    );
    const reaction = {
      change,
      critical: hits
        ? hits.some((hit) => hit.isCrit)
        : event?.eventType === "SPELL_CAST" && event.data.isCrit,
      fallen: !previous.flags.dead && current.flags.dead,
      sourceId: hits?.[0]?.cause.sourceId ?? after.cue?.casterId,
    };
    targets.set(id, reaction);
    damage ||= change < 0;
    critical ||= reaction.critical && change < 0;
    fallen ||= reaction.fallen;
  }
  return { targets, damage, critical, fallen };
}

export type CombatImpact = ReturnType<typeof combatImpact>;

export function recoveryProgress(
  progress: number,
  durationMs: number,
  impact?: CombatImpact,
) {
  if (!impact?.damage) return progress;
  const holdMs = impact.critical || impact.fallen ? 65 : 40;
  const hold = Math.min(0.25, holdMs / (durationMs * (1 - impactFraction)));
  return Math.max(0, (progress - hold) / (1 - hold));
}

export function meleeReach(progress: number) {
  if (progress >= impactFraction) {
    const release = (progress - impactFraction) / (1 - impactFraction);
    return (0.72 * (1 + Math.cos(Math.PI * release))) / 2;
  }
  const windup = progress / impactFraction;
  const drive = Math.max(0, (windup - 0.5) * 2);
  return (
    -0.14 * Math.sin(windup * Math.PI) + 0.72 * drive * drive * (3 - 2 * drive)
  );
}

export function recoilDistance(progress: number, heavy: boolean) {
  const impulse = 1 - (1 - Math.min(1, progress * 4)) ** 3;
  const settle = (1 + Math.cos(progress * Math.PI)) / 2;
  return impulse * settle * (heavy ? 0.46 : 0.3);
}
