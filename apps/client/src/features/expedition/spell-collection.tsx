import { SkillIcon } from "@/components/skill-icon";
import type { Character } from "@loot-game/game/base-entity";
import { createSpellFromType } from "@loot-game/game/spells/base/spell-from-type";
import type { Spell } from "@loot-game/game/types";
import type { RefObject } from "react";
import { LoadoutIcon } from "./loadout-icon";
import { readable } from "./run-info";
import { formatSpellText } from "./spell-slot-info";

type Props = {
  spells: Pick<Spell["config"], "id" | "type">[];
  character: Character;
  dropTarget: RefObject<HTMLDivElement | null>;
  slotsFull: boolean;
  busy: boolean;
  onEquip: (spellId: string, name: string) => void;
};

export function SpellCollection({
  spells,
  character,
  dropTarget,
  slotsFull,
  busy,
  onEquip,
}: Props) {
  if (!spells.length)
    return (
      <p className="expedition-muted">
        No unequipped spells. Find more in dungeon rewards.
      </p>
    );
  const canEquip = !busy && !slotsFull;
  return (
    <div className="expedition-spell-list">
      {spells.map((spell) => {
        const ability = createSpellFromType(spell.id, spell.type);
        const { manaCost, cooldown, text } = ability.description(character);
        const equip = () => onEquip(spell.id, ability.config.name);
        return (
          <div className="expedition-spell" key={spell.id}>
            <LoadoutIcon
              name={ability.config.name}
              target={dropTarget}
              onEquip={canEquip ? equip : undefined}
            >
              <SkillIcon type={spell.type} size={42} />
            </LoadoutIcon>
            <div>
              <strong>{ability.config.name}</strong>
              <small className="expedition-spell-state">
                {manaCost} mana · {cooldown} cooldown
              </small>
              <p>{formatSpellText(text)}</p>
            </div>
            <button
              disabled={!canEquip}
              onClick={equip}
              aria-label={`Equip ${readable(spell.type)}`}
            >
              Equip
            </button>
          </div>
        );
      })}
    </div>
  );
}
