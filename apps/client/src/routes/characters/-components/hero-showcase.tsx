import { lazy, Suspense } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronRight, Sparkles } from "lucide-react";
import type { Character } from "@loot-game/game/base-entity";
import { EQUIPMENT_SLOTS } from "@loot-game/game/items/equipment/equipment-slots";
import { xpNeededForLevelUp } from "@loot-game/game/utils/xp-curve";
import { EquipmentIcon } from "@/features/expedition/equipment-icon";
import { EquipmentPreviewBoundary } from "@/features/expedition/equipment-preview-boundary";
import { RpgMeter } from "@/components/rpg-ui";
import { SkillIcon } from "@/components/skill-icon";
import { CharacterVitals, coreAttributes } from "./character-ui";

const Preview = lazy(
  () => import("@/features/expedition/equipment-preview-scene"),
);

export function HeroShowcase({ character }: { character: Character }) {
  const destination = {
    to: "/characters/$character-id",
    params: { "character-id": character.id },
  } as const;
  const points = character.statPointsAvailable;
  return (
    <>
      <section
        className="hall-stage"
        aria-label={`${character.name}'s equipment`}
      >
        <EquipmentPreviewBoundary>
          <Suspense
            fallback={
              <p role="status" className="expedition-preview-fallback">
                Preparing your hero…
              </p>
            }
          >
            <Preview character={character} party={[character]} />
          </Suspense>
        </EquipmentPreviewBoundary>
        <div className="hall-gear">
          {EQUIPMENT_SLOTS.map((slot) => {
            const item = character.equipped[slot];
            const label = `${slot[0]}${slot.slice(1).toLowerCase()} · ${item?.name ?? "Empty"}`;
            return (
              <Link
                key={slot}
                {...destination}
                search={{ tab: "equipment", slot }}
                aria-label={label}
                data-equipped={!!item}
              >
                <EquipmentIcon slot={slot} type={item?.itemType} />
                <span aria-hidden="true">{label}</span>
              </Link>
            );
          })}
        </div>
      </section>
      <section className="hall-sheet" aria-label="Character overview">
        <header aria-live="polite">
          <p>
            Level {character.level} <span>◆</span>{" "}
            {character.equipped.WEAPON?.name ?? "Unarmed"}
          </p>
          <h2>{character.name}</h2>
        </header>
        <RpgMeter
          label="Experience"
          value={character.xp ?? 0}
          max={xpNeededForLevelUp(character.level)}
          tone="xp"
        />
        <CharacterVitals character={character} />
        <dl className="hall-stats">
          {coreAttributes.map(({ key, label, Icon }) => (
            <div key={key}>
              <dt>
                <Icon aria-hidden="true" size={17} />
                {label}
              </dt>
              <dd>{character.baseAttributes[key]}</dd>
            </div>
          ))}
        </dl>
        <Link
          {...destination}
          search={{ tab: "spells" }}
          className="hall-spells"
        >
          <span>
            Equipped spells <ChevronRight size={17} aria-hidden="true" />
          </span>
          <span>
            {character.spells.map((spell) => (
              <span key={spell.config.id} title={spell.config.name}>
                <SkillIcon type={spell.config.type} size={44} />
                <span className="sr-only">{spell.config.name}</span>
              </span>
            ))}
            {!character.spells.length && "Choose spells"}
          </span>
        </Link>
        <div className="hall-manage">
          {points > 0 && (
            <p>
              <Sparkles size={15} aria-hidden="true" />
              {points} {points === 1 ? "unspent point" : "unspent points"}
            </p>
          )}
          <Link
            {...destination}
            className="rpg-button rpg-button-primary rpg-button-lg"
            aria-label={`Manage build for ${character.name}`}
          >
            Manage build <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
