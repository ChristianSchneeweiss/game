import { Skull } from "lucide-react";
import type { EnemyType } from "@loot-game/game/enemies/base/enemy-types";
import { partyColor, type PartyMember } from "../lib/party-color";

const atlas = [
  "amber",
  "teal",
  "goblin",
  "moss-covered-golem",
  "plate",
  "sword",
  "staff",
  "robes",
  "healing-potion",
  "mana-potion",
  "crystal",
  "RING",
  "HELMET",
  "BOOTS",
  "GLOVES",
  "CLOAK",
] as const;
type GameArtName = (typeof atlas)[number];

const enemyAtlas: Readonly<Record<string, number | undefined>> = {
  "skeleton-grunt": 0,
  "rotting-corpse": 1,
  "wisp-of-regret": 2,
  "ghoul-knight-ivern": 3,
  "emberbound-revenant": 4,
  "ashen-skeleton": 5,
  "lurking-flame-wraith": 6,
  "crypt-crawler": 7,
  "barkhide-shaman": 8,
  "hollowed-oakwarden": 9,
  "elder-treant": 10,
  thundermaw: 11,
  "thunder-drake": 12,
  "sky-serpent": 13,
  "storm-hatchling": 14,
  "skybolt-wyvern": 15,
  "commander-kelvaris": 16,
  "fishfolk-shaman": 17,
  "fishfolk-scout": 18,
  "water-elemental": 19,
} satisfies Record<Exclude<EnemyType, GameArtName>, number>;

function Sprite({ index, columns }: { index: number; columns: 4 | 5 }) {
  return (
    <span
      aria-hidden="true"
      className="game-art"
      data-columns={columns}
      style={{
        backgroundPosition: `${((index % columns) * 100) / (columns - 1)}% ${(Math.floor(index / columns) * 100) / 3}%`,
      }}
    />
  );
}

export function GameArt({ name }: { name: GameArtName }) {
  return <Sprite index={atlas.indexOf(name)} columns={4} />;
}

export function EnemyPortrait({ type }: { type?: string }) {
  if (type === "goblin" || type === "moss-covered-golem")
    return <GameArt name={type} />;
  const index = type ? enemyAtlas[type] : undefined;
  return typeof index === "number" ? (
    <Sprite index={index} columns={5} />
  ) : (
    <Skull aria-hidden="true" size="58%" />
  );
}

export function ActorPortrait({
  actor,
  participants,
}: {
  actor: PartyMember & { type?: string };
  participants?: PartyMember[];
}) {
  return actor.team === "TEAM_A" ? (
    <GameArt name={partyColor(actor.id, participants)} />
  ) : (
    <EnemyPortrait type={actor.type} />
  );
}
