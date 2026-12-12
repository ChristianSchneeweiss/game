import type { VisualCue } from "./timeline";
import type { TimelineEventFull } from "@loot-game/game/timeline-events";
import type { SpellType } from "@loot-game/game/spells/base/spell-types";

const effects = {
  fireball: "fire",
  "cinder-wisp": "fire",
  cinderbrand: "brand",
  "charred-chains": "chains",
  soulflare: "soul",
  "vital-strike": "drain",
  "lightning-surge": "lightning",
  "volt-lash": "lightning",
  "storm-pulse": "storm",
  "aqua-wave": "water",
  "tidal-pulse": "water",
  "torrent-spiral": "torrent",
  "tidepiercer-thrust": "tide-spear",
  "ocean-blessing": "restore",
  "stream-of-life": "restore",
  rootgrasp: "roots",
  "stone-bark": "bark",
  "splinter-shot": "splinters",
  "natures-embrace": "leaves",
  "single-heal": "leaves",
  "verdant-smite": "verdant",
  "crushing-blow": "stone",
  earthshatter: "stone",
  "festering-blow": "venom",
  "basic-attack": "slash",
  "crude-strike": "slash",
  "precise-thrust": "pierce",
  "stunning-strike": "stun",
  "staggering-jab": "pierce",
  "battle-roar": "roar",
  rupture: "rupture",
  "final-verdict": "verdict",
  "aegis-wall": "shield",
  "bulwark-bash": "bash",
  "deflecting-stance": "shield",
  "bladestorm-rhythm": "blades",
  "iron-will": "shield",
  "arcane-channeling": "arcane",
  "fleetfoot-gambit": "wind",
} as const satisfies Record<SpellType, string>;

export type CastEffect = (typeof effects)[SpellType];

function isRestoration(targetId: string, event?: TimelineEventFull["event"]) {
  if (event?.eventType !== "SPELL_CAST") return false;
  const { impacts, healingApplied, damageApplied } = event.data;
  if (healingApplied?.has(targetId) && !damageApplied?.has(targetId))
    return true;
  const resolved = impacts?.filter((impact) => impact.targetId === targetId);
  return (
    resolved?.some((hit) => hit.healthChange > 0) &&
    resolved.every((hit) => hit.healthChange >= 0)
  );
}

export function hasSpellFeedback(cue: VisualCue) {
  return cue.kind === "SPELL_CAST" && cue.style !== "effect" && !!cue.casterId;
}

export function castEffectFor(
  cue: VisualCue,
  targetId?: string,
  event?: TimelineEventFull["event"],
): CastEffect | undefined {
  if (!hasSpellFeedback(cue)) return undefined;
  const effect =
    cue.skillType && Object.hasOwn(effects, cue.skillType)
      ? effects[cue.skillType]
      : undefined;
  if (targetId && effect !== "leaves" && isRestoration(targetId, event))
    return "restore";
  if (effect) return effect;
  if (cue.style === "melee") return "slash";
  if (cue.style === "heal") return "restore";
  if (cue.style === "ward") return "shield";
  return "arcane";
}

export const spellColors: Record<CastEffect, string> = {
  fire: "#ff5916",
  brand: "#ff8e27",
  chains: "#ff7135",
  soul: "#ff5eb9",
  drain: "#ec3263",
  lightning: "#8eacff",
  storm: "#b378ff",
  water: "#15dcff",
  torrent: "#349aff",
  "tide-spear": "#5be8fc",
  restore: "#49ffc5",
  roots: "#91db3f",
  bark: "#d6df61",
  splinters: "#fec353",
  leaves: "#5efca2",
  verdant: "#beff53",
  stone: "#e5b887",
  venom: "#b6fc28",
  slash: "#ffcb87",
  pierce: "#fff0c1",
  stun: "#ffe649",
  roar: "#ff994a",
  rupture: "#ff433c",
  verdict: "#ffdb54",
  shield: "#7ce5ff",
  bash: "#eebd70",
  blades: "#b8d7ff",
  arcane: "#bd8cff",
  wind: "#54ffd3",
};
