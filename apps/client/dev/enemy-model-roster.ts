import type { EnemyType } from "@loot-game/game/enemies/base/enemy-types";
import { enemyMiniatures } from "../src/routes/battle/-presentation/enemy-miniatures";

const details: Record<EnemyType, [string, string, string]> = {
  goblin: [
    "Goblin",
    "Dungeon",
    "Copper crest, salvaged pauldron and a lunging swipe.",
  ],
  "skeleton-grunt": [
    "Skeleton Grunt",
    "Dungeon",
    "Exposed ribs beneath a leather baldric and a red mantle.",
  ],
  "rotting-corpse": [
    "Rotting Corpse",
    "Dungeon",
    "A hunched scavenger with ragged sleeves and grasping hands.",
  ],
  "wisp-of-regret": [
    "Wisp of Regret",
    "Dungeon",
    "A pale hood trails ribbons of sea-green light.",
  ],
  "ghoul-knight-ivern": [
    "Ghoul Knight Ivern",
    "Dungeon · Boss",
    "A violet plume and a matching kite shield mark Ivern’s guard.",
  ],
  "emberbound-revenant": [
    "Emberbound Revenant",
    "Firelands · Boss",
    "A cinder glows between the prongs of a gilded staff.",
  ],
  "ashen-skeleton": [
    "Ashen Skeleton",
    "Firelands",
    "An ember burns through blackened ribs and a cracked skull.",
  ],
  "lurking-flame-wraith": [
    "Lurking Flame Wraith",
    "Firelands",
    "A blazing mask and flame crest above a twisting train.",
  ],
  "crypt-crawler": [
    "Crypt Crawler",
    "Crypt",
    "Eight ruby eyes, hooked fangs and an alternating eight-legged gait.",
  ],
  "moss-covered-golem": [
    "Moss-Covered Golem",
    "Forest",
    "Young oaks, ivy and a rune set into ancient stone.",
  ],
  "barkhide-shaman": [
    "Barkhide Shaman",
    "Forest",
    "A carved mask, turquoise beads and a living root staff.",
  ],
  "hollowed-oakwarden": [
    "Hollowed Oakwarden",
    "Forest · Boss",
    "A bare branch crown and a luminous seed inside a hollow trunk.",
  ],
  "elder-treant": [
    "Elder Treant",
    "Forest",
    "Ochre leaves and a long beard of silver roots.",
  ],
  thundermaw: [
    "Thundermaw",
    "Skyreach · Boss",
    "A gilded lower jaw and forked horns above violet wings.",
  ],
  "thunder-drake": [
    "Thunder Drake",
    "Skyreach",
    "Ivory horns and blue scales on a four-legged flier.",
  ],
  "sky-serpent": [
    "Sky Serpent",
    "Skyreach",
    "Swept fins and a long, curling jade tail.",
  ],
  "storm-hatchling": [
    "Storm Hatchling",
    "Skyreach",
    "A short-winged red hatchling with oversized amber eyes.",
  ],
  "skybolt-wyvern": [
    "Skybolt Wyvern",
    "Skyreach",
    "Long violet wings with hooked claws at the joints.",
  ],
  "commander-kelvaris": [
    "Commander Kelvaris",
    "Coast · Boss",
    "Gold-edged lamellar armor and the three tines of Tidepiercer.",
  ],
  "fishfolk-shaman": [
    "Fishfolk Shaman",
    "Coast",
    "A branching coral crown, pearl necklace and matching crozier.",
  ],
  "fishfolk-scout": [
    "Fishfolk Scout",
    "Coast",
    "Orange fins, a green mantle and a narrow harpoon.",
  ],
  "water-elemental": [
    "Water Elemental",
    "Coast",
    "A sea-glass crown floats above a spinning current.",
  ],
};

export const enemyModelRoster = (Object.keys(details) as EnemyType[]).map(
  (id) => {
    const [name, family, notes] = details[id];
    return { id, name, family, notes, file: `${enemyMiniatures[id].id}.glb` };
  },
);
