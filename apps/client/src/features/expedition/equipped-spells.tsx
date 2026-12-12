import { SkillIcon } from "@/components/skill-icon";
import type { Character } from "@loot-game/game/base-entity";
import { createSpellFromType } from "@loot-game/game/spells/base/spell-from-type";
import type { Spell } from "@loot-game/game/types";
import { X } from "lucide-react";
import { formatSpellText } from "./spell-slot-info";

type Props = {
  spells: Spell["config"][];
  character: Character;
  busy: boolean;
  onRemove: (spellId: string, name: string) => void;
};

export function EquippedSpells({ spells, character, busy, onRemove }: Props) {
  return (
    <>
      <p className="expedition-basic-attack">
        <SkillIcon type="basic-attack" size={24} />
        Basic Attack uses no slot.
      </p>
      <div className="equipped-spell-list">
        {spells.map((spell) => (
          <div className="expedition-spell" data-equipped="true" key={spell.id}>
            <SkillIcon type={spell.type} size={42} />
            <details>
              <summary>{spell.name}</summary>
              <p>
                {formatSpellText(
                  createSpellFromType(spell.id, spell.type).description(
                    character,
                  ).text,
                )}
              </p>
            </details>
            <button
              disabled={busy}
              onClick={() => onRemove(spell.id, spell.name)}
              aria-label={`Unequip ${spell.name}`}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
