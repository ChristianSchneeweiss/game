import type { DungeonKey } from "@loot-game/game/dungeons/dungeon-keys";
import {
  Flame,
  Leaf,
  Skull,
  Snowflake,
  Waves,
  Zap,
  type LucideIcon,
} from "lucide-react";

type Realm = {
  key: DungeonKey;
  title: string;
  flavor: string;
  icon: LucideIcon;
  color: string;
  position: [number, number];
  recommendedMinLevel: number;
  recommendedMaxLevel: number;
};

export const dungeonCatalog: Realm[] = [
  {
    key: "dungeon1",
    title: "Avalanche Lair",
    icon: Snowflake,
    color: "#90e5ff",
    position: [20, 26],
    recommendedMinLevel: 1,
    recommendedMaxLevel: 2,
    flavor:
      "Follow the blue light into the ice caves. Goblins guard the entrance and the dead patrol the tunnels.",
  },
  {
    key: "crypt-of-forgotten-echoes",
    title: "Crypt of Forgotten Echoes",
    icon: Skull,
    color: "#dfacff",
    position: [52, 23],
    recommendedMinLevel: 2,
    recommendedMaxLevel: 3,
    flavor:
      "The bells have fallen silent. Save enough strength to face Ivern beyond the restless dead.",
  },
  {
    key: "trial-of-the-ashen",
    title: "Trial of the Ashen",
    icon: Flame,
    color: "#ff9061",
    position: [83, 27],
    recommendedMinLevel: 4,
    recommendedMaxLevel: 5,
    flavor:
      "Cross the lava fields and climb the black keep. The Emberbound Revenant holds the throne.",
  },
  {
    key: "trial-of-the-nature",
    title: "Trial of the Nature",
    icon: Leaf,
    color: "#abf099",
    position: [20, 62],
    recommendedMinLevel: 5,
    recommendedMaxLevel: 6,
    flavor:
      "Beyond the Mossgate, the old forest stirs. Fight through living stone and bark to reach the Oakwarden.",
  },
  {
    key: "trial-of-the-storm",
    title: "Trial of the Storm",
    icon: Zap,
    color: "#c5c6ff",
    position: [53, 58],
    recommendedMinLevel: 6,
    recommendedMaxLevel: 7,
    flavor:
      "Climb the spire beneath a gathering storm. Watch the skies for drakes on the way to Thundermaw.",
  },
  {
    key: "trial-of-the-tides",
    title: "Trial of the Tides",
    icon: Waves,
    color: "#64f0eb",
    position: [84, 65],
    recommendedMinLevel: 7,
    recommendedMaxLevel: 9,
    flavor:
      "Wade through the drowned court. Commander Kelvaris and his scouts still hold the marble steps.",
  },
];

export const dungeonName = (key: string) =>
  dungeonCatalog.find((realm) => realm.key === key)?.title ??
  key.replaceAll("-", " ");
