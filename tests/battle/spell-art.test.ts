import { expect, spyOn, test } from "bun:test";
import { readFileSync } from "node:fs";
import { SpellTypeSchema } from "../../apps/game/src/spells/base/spell-types";
import type { TimelineEventFull } from "../../apps/game/src/timeline-events";
import { arenaPalette } from "../../apps/client/src/routes/battle/-presentation/arena-palette";
import { playbackPhase } from "../../apps/client/src/routes/battle/-presentation/presentation-timing";
import {
  castEffectFor,
  spellColors,
} from "../../apps/client/src/routes/battle/-presentation/spell-appearance";
import {
  spellFlight,
  spellImpact,
} from "../../apps/client/src/routes/battle/-presentation/spell-geometry";
import type { VisualCue } from "../../apps/client/src/routes/battle/-presentation/timeline";
import { loadModelGeometry } from "../../scripts/enemy-model-geometry";

const {
  validateBytes,
}: {
  validateBytes(bytes: Uint8Array): Promise<{
    issues: { numErrors: number; numWarnings: number };
  }>;
} = require("gltf-validator");

const cue: VisualCue = {
  kind: "SPELL_CAST",
  casterId: "source",
  targetIds: ["target", "source"],
  label: "Soulflare",
  skillType: "soulflare",
  style: "heal",
};

test("every spell produces bounded impact geometry and a path between the recorded endpoints", () => {
  const seen = new Set<string>();
  for (const spell of SpellTypeSchema.options) {
    const effect = castEffectFor({ ...cue, skillType: spell.value })!;
    seen.add(effect);
    const impact = spellImpact(effect);
    expect(impact.index!.count).toBeGreaterThan(0);
    impact.computeBoundingSphere();
    expect(impact.boundingSphere!.radius).toBeGreaterThan(0);
    expect(impact.boundingSphere!.radius).toBeLessThan(2.4);
    const flight = spellFlight([-4, 0, 3], [2, 0, -1], effect);
    expect(flight.path(0)).toEqual([-4, 1.48, 3]);
    const destination = flight.path(1);
    expect(destination[0]).toBeCloseTo(2);
    expect(destination[1]).toBeCloseTo(1.17);
    expect(destination[2]).toBeCloseTo(-1);
    expect(flight.indicesPerStep % 3).toBe(0);
    expect(flight.geometry.index!.count).toBe(
      flight.steps * flight.indicesPerStep,
    );
    expect(
      flight.geometry.attributes.position.array.every(Number.isFinite),
    ).toBe(true);
    impact.dispose();
    flight.geometry.dispose();
  }
  expect([...seen].sort()).toEqual(Object.keys(spellColors).sort());
});

test("cast feedback skips passive bookkeeping and separates damage from lifesteal restoration", () => {
  const event: TimelineEventFull["event"] = {
    eventType: "SPELL_CAST",
    data: {
      spellId: "drain",
      roll: 7,
      isCrit: false,
      version: 2,
      impacts: [
        { targetId: "target", healthChange: -8 },
        { targetId: "source", healthChange: 4 },
      ].map((hit) => ({
        ...hit,
        isCrit: false,
        cause: { kind: "spell", id: "drain", sourceId: "source" },
      })),
    },
  };
  expect(castEffectFor(cue, "target", event)).toBe("soul");
  expect(castEffectFor(cue, "source", event)).toBe("restore");
  expect(castEffectFor({ ...cue, style: "effect" })).toBeUndefined();
  expect(castEffectFor({ ...cue, kind: "EFFECT_TRIGGER" })).toBeUndefined();
  expect(castEffectFor({ ...cue, casterId: undefined })).toBeUndefined();
  expect(castEffectFor({ ...cue, skillType: undefined, style: "spell" })).toBe(
    "arcane",
  );
});

test("pausing freezes a phase and changing speed consumes only the remaining time", () => {
  let time = 0;
  const clock = spyOn(performance, "now").mockImplementation(() => time);
  try {
    const phase = playbackPhase();
    expect(phase.start(400)).toBe(400);
    time = 100;
    phase.pause();
    time = 1000;
    expect(phase.progress()).toBeCloseTo(0.25);
    expect(phase.start(200)).toBe(150);
    time = 1100;
    expect(phase.progress()).toBeCloseTo(0.75);
    time = 1200;
    expect(phase.progress()).toBe(1);
  } finally {
    clock.mockRestore();
  }
});

test("each arena ships its own shrine, obstacle and crest", async () => {
  for (const theme of Object.keys(arenaPalette)) {
    const bytes = readFileSync(
      new URL(
        `../../apps/client/public/models/arenas/${theme}.glb`,
        import.meta.url,
      ),
    );
    const { issues } = await validateBytes(new Uint8Array(bytes));
    expect(issues.numErrors).toBe(0);
    expect(issues.numWarnings).toBe(0);
    const asset = await loadModelGeometry(bytes);
    for (const name of ["Shrine", "Obstacle", "Crest"]) {
      expect(
        asset.scene.getObjectByName(name)!.children.length,
      ).toBeGreaterThan(0);
    }
  }
});
