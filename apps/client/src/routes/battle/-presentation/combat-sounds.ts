import { castEffectFor, type CastEffect } from "./spell-appearance";
import type { VisualCue } from "./timeline";
import type { CombatImpact } from "./combat-impact";

const lengths = {
  step: 180,
  swing: 250,
  charge: 380,
  blade: 430,
  stone: 530,
  fire: 640,
  thunder: 690,
  water: 550,
  soul: 650,
  heal: 780,
  ward: 600,
  critical: 460,
  fall: 800,
  tick: 240,
};
export type CombatSound = keyof typeof lengths;
export const soundRegions = new Map<
  CombatSound,
  { start: number; duration: number }
>();
let offset = 0;
for (const name of Object.keys(lengths) as CombatSound[]) {
  soundRegions.set(name, {
    start: offset / 1000,
    duration: lengths[name] / 1000,
  });
  offset += lengths[name];
}

const impactSounds = {
  fire: "fire",
  brand: "fire",
  chains: "fire",
  soul: "soul",
  drain: "soul",
  lightning: "thunder",
  storm: "thunder",
  water: "water",
  torrent: "water",
  "tide-spear": "water",
  restore: "heal",
  roots: "stone",
  bark: "ward",
  splinters: "stone",
  leaves: "heal",
  verdant: "soul",
  stone: "stone",
  venom: "soul",
  slash: "blade",
  pierce: "blade",
  stun: "stone",
  roar: "stone",
  rupture: "blade",
  verdict: "blade",
  shield: "ward",
  bash: "stone",
  blades: "blade",
  arcane: "soul",
  wind: "water",
} satisfies Record<CastEffect, CombatSound>;

export function combatSounds(
  cue: VisualCue,
  contact: CombatImpact | undefined,
  quick: boolean,
): CombatSound[] {
  if (cue.kind === "MOVE")
    return quick || (contact && (cue.path?.length ?? 0) <= 2) ? [] : ["step"];
  const effect = castEffectFor(cue);
  if (!contact) {
    if (!effect || quick) return [];
    return cue.style === "melee" ? ["swing"] : ["charge"];
  }
  const sounds: CombatSound[] = [];
  if (effect) sounds.push(impactSounds[effect]);
  else if (cue.kind === "CONSUMABLE_USE") sounds.push("heal");
  else if (cue.kind === "EFFECT_TRIGGER" && contact.targets.size && !quick)
    sounds.push(contact.damage ? "tick" : "heal");
  if (contact.critical) sounds.push("critical");
  if (contact.fallen) sounds.push("fall");
  return sounds;
}
