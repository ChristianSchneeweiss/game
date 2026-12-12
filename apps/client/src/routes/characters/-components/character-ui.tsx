import type { ReactNode } from "react";
import type { Character } from "@loot-game/game/base-entity";
import { Brain, Heart, MoveUpRight, Swords } from "lucide-react";
import { RpgMeter } from "@/components/rpg-ui";

export const coreAttributes = [
  { key: "strength", label: "Strength", short: "STR", Icon: Swords },
  { key: "vitality", label: "Vitality", short: "VIT", Icon: Heart },
  { key: "agility", label: "Agility", short: "AGI", Icon: MoveUpRight },
  { key: "intelligence", label: "Intelligence", short: "INT", Icon: Brain },
] as const;

export function CharacterVitals({ character }: { character: Character }) {
  return (
    <div className="character-vitals">
      <RpgMeter
        label="Health"
        value={character.health}
        max={character.maxHealth}
        tone="health"
      />
      <RpgMeter
        label="Mana"
        value={character.mana}
        max={character.maxMana}
        tone="mana"
      />
    </div>
  );
}

export function CharacterSectionHeading({
  title,
  children,
  aside,
}: {
  title: string;
  children?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <header className="character-section-heading">
      <div>
        <h2>{title}</h2>
        {children && <p>{children}</p>}
      </div>
      {aside}
    </header>
  );
}

export function formatCharacterLabel(value: string) {
  return value.replaceAll("-", " ").replaceAll("_", " ");
}

export function characterActionError(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback;
}
