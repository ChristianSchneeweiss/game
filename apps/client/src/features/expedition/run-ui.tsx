import type { Character } from "@loot-game/game/base-entity";
import { SkillIcon } from "@/components/skill-icon";
import { ActorPortrait, EnemyPortrait } from "@/components/game-art";
import { ChevronDown } from "lucide-react";
import { useState, type ReactNode } from "react";
import "./expedition.css";
import { readable, trailEntries } from "./run-info";
import { PartySpellSlots } from "./party-spell-slots";
import { EquipmentIcon } from "./equipment-icon";
import { RpgMeter } from "@/components/rpg-ui";
import { Button } from "@/components/ui/button";
import { slottedSpells } from "./spell-slot-info";

export function ExpeditionTitle({
  realm,
  eyebrow,
  title,
  children,
  outcome,
}: {
  realm?: string;
  eyebrow: string;
  title: string;
  children: ReactNode;
  outcome?: "victory" | "defeat";
}) {
  return (
    <header className="expedition-title" data-outcome={outcome}>
      <span className="realm-scene" data-realm={realm} aria-hidden="true" />
      <div>
        <p className="expedition-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{children}</p>
      </div>
    </header>
  );
}

export function WaveTrail({
  dungeonKey,
  waves,
  completed = 0,
  active = false,
}: {
  dungeonKey: string;
  waves: string[][];
  completed?: number;
  active?: boolean;
}) {
  const entries = trailEntries(dungeonKey, waves, completed, active);
  const [detail, setDetail] = useState<number>();
  const selected = detail !== undefined ? entries[detail] : undefined;
  return (
    <div className="expedition-stages">
      <ol className="expedition-trail" aria-label="Dungeon waves">
        {entries.map((wave, index) => (
          <li
            key={wave.id}
            data-state={wave.state}
            aria-current={wave.state === "current" ? "step" : undefined}
          >
            <button
              type="button"
              aria-expanded={detail === index}
              onClick={() => setDetail(detail === index ? undefined : index)}
              aria-description={wave.enemies}
            >
              <span className="wave-portrait">
                <EnemyPortrait type={waves[index]?.at(-1)} />
                <b>{wave.marker}</b>
              </span>{" "}
              <span>
                <small>{wave.label}</small> <strong>{wave.name}</strong>
              </span>
            </button>
          </li>
        ))}
      </ol>
      {selected && detail !== undefined && (
        <div className="expedition-scout" aria-live="polite">
          <strong>{selected.name}</strong>
          {waves[detail]?.map((type, index) => (
            <span key={`${type}-${index}`}>
              <EnemyPortrait type={type} />
              {readable(type)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
export function PartyCard({
  character,
  selected,
  onSelect,
  single = false,
  children,
  party,
}: {
  character: Character;
  selected?: boolean;
  onSelect?: () => void;
  single?: boolean;
  children?: ReactNode;
  party?: Character[];
}) {
  return (
    <article className="expedition-hero-card" data-selected={selected}>
      <div className="expedition-hero-heading">
        <span className="expedition-monogram" aria-hidden="true">
          <ActorPortrait actor={character} participants={party} />
        </span>
        <div>
          <small>Level {character.level}</small>
          <h3>{character.name}</h3>
        </div>
        {selected !== undefined && (
          <Button
            variant="outline"
            size="sm"
            className="expedition-select"
            disabled={!onSelect || (single && selected)}
            aria-label={
              single
                ? `${selected ? "Selected" : "Choose"} ${character.name}`
                : selected
                  ? `✓ In party, remove ${character.name}`
                  : `+ Add ${character.name}`
            }
            aria-pressed={selected}
            onClick={onSelect}
          >
            {single
              ? selected
                ? "✓ Selected"
                : "Choose"
              : selected
                ? "✓ In party"
                : "+ Add"}
          </Button>
        )}
      </div>
      <div className="expedition-resources">
        <RpgMeter
          label="Health"
          value={Math.ceil(character.health)}
          max={character.maxHealth}
          tone="health"
        />
        <RpgMeter
          label="Mana"
          value={Math.ceil(character.mana)}
          max={character.maxMana}
          tone="mana"
        />
      </div>
      <div className="expedition-card-actions">
        <div className="party-spell-strip">
          {slottedSpells(character).map(({ config }) => (
            <span key={config.id} title={config.name}>
              <SkillIcon type={config.type} size={30} />
            </span>
          ))}
        </div>
        {children}
      </div>
      <details className="expedition-party-details">
        <summary>
          View build <ChevronDown aria-hidden="true" size={15} />
        </summary>
        <div className="expedition-party-gear">
          {(["WEAPON", "ARMOR"] as const).map((slot) => (
            <span key={slot}>
              <EquipmentIcon
                type={character.equipped[slot]?.itemType}
                slot={slot}
              />
              <span>
                <small>{slot}</small>
                {character.equipped[slot]?.name ?? "Empty slot"}
              </span>
            </span>
          ))}
        </div>
        <PartySpellSlots character={character} />
        {character.passiveSkills.length > 0 && (
          <p className="expedition-muted">
            Passives:{" "}
            {character.passiveSkills
              .map((skill) => readable(skill.passiveType))
              .join(" · ")}
          </p>
        )}
      </details>
    </article>
  );
}
