import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import SuperJSON from "superjson";
import type { Entity } from "../../apps/game/src/entity-types";
import type { TimelineEventFull } from "../../apps/game/src/timeline-events";
import {
  combatImpact,
  meleeReach,
  recoilDistance,
  recoveryProgress,
} from "../../apps/client/src/routes/battle/-presentation/combat-impact";
import {
  castMotion,
  frameCast,
} from "../../apps/client/src/routes/battle/-presentation/combat-camera";
import {
  combatSounds,
  soundRegions,
} from "../../apps/client/src/routes/battle/-presentation/combat-sounds";
import { buildTimeline } from "../../apps/client/src/routes/battle/-presentation/timeline";
import { buildActionHistory } from "../../apps/client/src/routes/battle/-presentation/action-history";
import { impactFraction } from "../../apps/client/src/routes/battle/-presentation/visual-manifest";
import { meleeSweep } from "../../apps/client/src/routes/battle/-presentation/spell-geometry";

const { participants } = SuperJSON.parse<{ participants: Entity[] }>(
  readFileSync(
    new URL("./recordings/six-entity.json", import.meta.url),
    "utf8",
  ),
);
const [hero, ally, enemy] = participants;
const spellId = hero.spells[0].config.id;
const cast: TimelineEventFull = {
  round: 0,
  event: {
    eventType: "SPELL_CAST",
    data: {
      spellId,
      version: 2,
      roll: 14,
      isCrit: true,
      impacts: [
        { targetId: enemy.id, healthChange: -enemy.health, isCrit: true },
        { targetId: ally.id, healthChange: -8, isCrit: false },
        { targetId: hero.id, healthChange: 5, isCrit: false },
      ].map((hit) => ({
        ...hit,
        cause: { kind: "spell", id: spellId, sourceId: hero.id },
      })),
    },
  },
};

test("critical hits, lifesteal and a fall resolve per recipient and sound once per cast", () => {
  const [before, after, end] = buildTimeline(
    participants.map((entity) =>
      entity.id === hero.id ? { ...entity, health: entity.health - 5 } : entity,
    ),
    [cast, { round: 0, event: { eventType: "DEATH", data: { id: enemy.id } } }],
  );
  const impact = combatImpact(before, after);
  expect(impact.targets.get(enemy.id)).toEqual({
    change: -enemy.health,
    critical: true,
    fallen: true,
    sourceId: hero.id,
  });
  expect(impact.targets.get(ally.id)).toMatchObject({
    change: -8,
    critical: false,
    fallen: false,
  });
  expect(impact.targets.get(hero.id)).toMatchObject({
    change: 5,
    critical: false,
    fallen: false,
  });
  expect(combatSounds(after.cue!, impact, false).slice(1)).toEqual([
    "critical",
    "fall",
  ]);
  const death = combatImpact(after, end);
  expect(death.targets.size).toBe(0);
  expect(combatSounds(end.cue!, death, false)).toEqual([]);
});

test("legacy overkill shows actual lost health and misses never kick the camera", () => {
  const [before, after] = buildTimeline(participants, [
    {
      round: 0,
      event: {
        eventType: "SPELL_CAST",
        data: {
          spellId,
          roll: 5,
          isCrit: true,
          damageApplied: new Map([
            [enemy.id, 1000],
            [ally.id, 0],
          ]),
        },
      },
    },
  ]);
  const impact = combatImpact(before, after);
  expect(impact.targets.get(enemy.id)?.change).toBe(-enemy.health);
  expect(impact.targets.get(enemy.id)?.critical).toBe(true);
  expect(impact.targets.has(ally.id)).toBe(false);
  const focus = frameCast(
    after.cue,
    new Map([
      [hero.id, [-3, 0, 0]],
      [enemy.id, [3, 0, 0]],
    ]),
  )!;
  const missed = combatImpact(after, after);
  expect(castMotion(focus, missed, 0.1, 1)).toMatchObject({
    offsetX: 0,
    offsetZ: 0,
  });
  expect(castMotion(focus, impact, 0.1, 1).offsetX).toBeGreaterThan(0);
  for (const phase of [0, 0.4, 1]) {
    const still = castMotion(focus, impact, phase, 0);
    expect(still.magnification).toBe(1);
    expect(Math.abs(still.offsetX) + Math.abs(still.offsetZ)).toBe(0);
  }
});

test("a recorded zero hit shows 0 damage for one frame without a hit reaction or a false zero on healing", () => {
  const frames = buildTimeline(participants, [
    {
      round: 0,
      event: {
        eventType: "SPELL_CAST",
        data: {
          version: 2,
          spellId,
          roll: 4,
          isCrit: false,
          damageApplied: new Map([[enemy.id, 0]]),
          healingApplied: new Map([[hero.id, 0]]),
          impacts: [enemy.id, hero.id].map((targetId) => ({
            targetId,
            healthChange: 0,
            isCrit: false,
            cause: { kind: "spell", id: spellId, sourceId: hero.id },
          })),
        },
      },
    },
    cast,
  ]);
  expect(frames[1].stats.get(enemy.id)?.zeroDamage).toBe(true);
  expect(frames[1].stats.get(hero.id)?.zeroDamage).toBeUndefined();
  expect(frames[2].stats.get(enemy.id)?.zeroDamage).toBeUndefined();
  expect(combatImpact(frames[0], frames[1]).targets.size).toBe(0);
  const history = buildActionHistory(frames, participants, new Map());
  expect(history[0].results[0]).toContain("0 damage");
  expect(history[0].results[1]).not.toContain("0 damage");
});

test("the strike lands at the baked pose and both models return to their bases", () => {
  const [before, after] = buildTimeline(participants, [cast]);
  const impact = combatImpact(before, after);
  expect(meleeReach(0)).toBeCloseTo(0);
  expect(meleeReach(0.18)).toBeLessThan(0);
  expect(meleeReach(impactFraction)).toBeGreaterThan(meleeReach(0.4));
  expect(meleeReach(1)).toBeCloseTo(0);
  expect(recoveryProgress(0.1, 540, impact)).toBe(0);
  expect(recoveryProgress(1, 540, impact)).toBe(1);
  expect(recoveryProgress(0.1, 540)).toBe(0.1);
  expect(recoilDistance(0, true)).toBe(0);
  expect(recoilDistance(0.25, true)).toBeGreaterThan(
    recoilDistance(0.25, false),
  );
  expect(recoilDistance(1, false)).toBe(0);
  for (const distance of [2.4, 16]) {
    const sweep = meleeSweep("slash", distance);
    expect(sweep.attributes.position.array.every(Number.isFinite)).toBe(true);
    sweep.dispose();
  }
});

test("battle sound skips passives and rapid windups and every local sample is audible and bounded", () => {
  const [, after] = buildTimeline(participants, [cast]);
  const cue = { ...after.cue!, style: "melee" as const };
  expect(combatSounds(cue, undefined, false)).toEqual(["swing"]);
  expect(combatSounds(cue, undefined, true)).toEqual([]);
  expect(combatSounds({ ...cue, style: "effect" }, undefined, false)).toEqual(
    [],
  );
  const wave = readFileSync(
    new URL("../../apps/client/public/audio/combat.wav", import.meta.url),
  );
  const rate = wave.readUInt32LE(24);
  expect(wave.toString("ascii", 8, 12)).toBe("WAVE");
  let cursor = 44;
  for (const region of soundRegions.values()) {
    expect(44 + Math.round(region.start * rate) * 2).toBe(cursor);
    const end = cursor + Math.round(region.duration * rate) * 2;
    let peak = 0;
    expect(wave.readInt16LE(cursor)).toBe(0);
    while (cursor < end) {
      peak = Math.max(peak, Math.abs(wave.readInt16LE(cursor)));
      cursor += 2;
    }
    expect(peak).toBeGreaterThan(1024);
    expect(peak).toBeLessThan(32767);
    expect(wave.readInt16LE(end - 2)).toBe(0);
  }
  expect(cursor).toBe(wave.length);
});
