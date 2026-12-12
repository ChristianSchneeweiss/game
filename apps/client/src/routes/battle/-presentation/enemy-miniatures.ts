import type { EnemyType } from "@loot-game/game/enemies/base/enemy-types";
import type { MiniatureDefinition } from "./visual-manifest";
import placements from "./enemy-model-placements.json";

const sample =
  import.meta.env?.DEV && typeof window !== "undefined"
    ? new URLSearchParams(window.location.search).get("loadSample")
    : null;

const clips = {
  idle: "Idle",
  walk: "Walk",
  attack: "Attack",
  cast: "Cast",
  heal: "Cast",
  hit: "Hit",
  death: "Death",
};

function model(
  file: keyof typeof placements,
  size = 1,
  hover = 0,
): MiniatureDefinition {
  const { min, max, deathMinY } = placements[file];
  const footprint = Math.max(max[0] - min[0], max[2] - min[2]);
  const scale = Math.min((2.05 * size) / (max[1] - min[1]), 2.64 / footprint);
  const id = file.slice(0, -4);
  return {
    id,
    name: id.replaceAll("_", " "),
    url: `/models/enemies-v1/${file}${sample ? `?sample=${encodeURIComponent(sample)}` : ""}`,
    scale,
    facing: -Math.PI / 6,
    labelHeight: 2.6,
    offset: [
      (-(min[0] + max[0]) * scale) / 2,
      -min[1] * scale + hover,
      (-(min[2] + max[2]) * scale) / 2,
    ],
    deathOffsetY: -deathMinY * scale,
    halfDepth: ((max[2] - min[2]) * scale) / 2,
    clips,
  };
}

export const enemyMiniatures: Record<EnemyType, MiniatureDefinition> = {
  goblin: model("Goblin.glb"),
  "skeleton-grunt": model("Skeleton_Grunt.glb"),
  "rotting-corpse": model("Rotting_Corpse.glb"),
  "wisp-of-regret": model("Wisp_of_Regret.glb", 0.84, 0.19),
  "ghoul-knight-ivern": model("Ghoul_Knight_Ivern.glb", 1.1),
  "emberbound-revenant": model("Emberbound_Revenant.glb", 1.08),
  "ashen-skeleton": model("Ashen_Skeleton.glb"),
  "lurking-flame-wraith": model("Lurking_Flame_Wraith.glb", 0.96, 0.14),
  "crypt-crawler": model("Crypt_Crawler.glb"),
  "moss-covered-golem": model("Moss_Golem.glb"),
  "barkhide-shaman": model("Barkhide_Shaman.glb", 0.97),
  "hollowed-oakwarden": model("Hollowed_Oakwarden.glb", 1.1),
  "elder-treant": model("Elder_Treant.glb", 1.05),
  thundermaw: model("Thundermaw.glb", 1.09, 0.24),
  "thunder-drake": model("Thunder_Drake.glb", 1, 0.19),
  "sky-serpent": model("Sky_Serpent.glb", 1, 0.14),
  "storm-hatchling": model("Storm_Hatchling.glb", 0.81, 0.19),
  "skybolt-wyvern": model("Skybolt_Wyvern.glb", 1, 0.26),
  "commander-kelvaris": model("Commander_Kelvaris.glb", 1.09),
  "fishfolk-shaman": model("Fishfolk_Shaman.glb"),
  "fishfolk-scout": model("Fishfolk_Scout.glb", 0.93),
  "water-elemental": model("Water_Elemental.glb"),
};
