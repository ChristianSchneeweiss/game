import { trpc } from "@/utils/trpc";
import type { Character } from "@loot-game/game/base-entity";
import { equipmentBuildPreview } from "@loot-game/game/items/equipment/build-preview";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRef } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { slottedSpells, spellSlots } from "./spell-slot-info";
import { SpellSlotStatus } from "./spell-slot-status";
import { SpellCollection } from "./spell-collection";
import { EquippedSpells } from "./equipped-spells";
import { refreshBuilds } from "./refresh-builds";
import "./expedition.css";

export function SpellLoadout({ character }: { character: Character }) {
  const dropTarget = useRef<HTMLDivElement>(null);
  const spells = useQuery(trpc.getMySpells.queryOptions());
  const equip = useMutation(
    trpc.character.equipSpell.mutationOptions({ onSuccess: refreshBuilds }),
  );
  const unequip = useMutation(
    trpc.character.unequipSpell.mutationOptions({ onSuccess: refreshBuilds }),
  );
  const preview = equipmentBuildPreview(character);
  const equipped = slottedSpells(character).map((spell) => spell.config);
  const available =
    spells.data?.all.filter(
      (spell) => !spell.equippedBy && spell.type !== "basic-attack",
    ) ?? [];
  const slotsFull = equipped.length >= spellSlots.length;
  const busy = equip.isPending || unequip.isPending;
  const error = equip.error ?? unequip.error;
  return (
    <section
      className="expedition-loadout"
      aria-label={`${character.name}'s spell loadout`}
    >
      <div className="expedition-section-heading">
        <h2>Equipped spells</h2>
        <span role="status">
          <SpellSlotStatus count={equipped.length} />
        </span>
      </div>
      <EquippedSpells
        spells={equipped}
        character={preview}
        busy={busy}
        onRemove={(spellId, name) => {
          equip.reset();
          unequip.mutate(
            { spellId },
            { onSuccess: () => toast.success(`Unequipped ${name}.`) },
          );
        }}
      />
      {slotsFull ? (
        <p className="expedition-muted">Remove a spell to free up a slot.</p>
      ) : available.length > 0 && !spells.isError ? (
        <div ref={dropTarget} className="loadout-slot spell-drop">
          <span aria-hidden="true">+</span>
          <span>Drag an icon here or choose Equip.</span>
        </div>
      ) : null}
      {error && (
        <p role="alert" className="expedition-error">
          {error.message}
        </p>
      )}
      <h2>Available spells</h2>
      {spells.isError ? (
        <div role="alert" className="expedition-error">
          Could not load your spell collection.{" "}
          <Button variant="outline" onClick={() => void spells.refetch()}>
            Try again
          </Button>
        </div>
      ) : spells.isPending ? (
        <p role="status">Opening your spell collection…</p>
      ) : (
        <SpellCollection
          spells={available}
          character={preview}
          dropTarget={dropTarget}
          slotsFull={slotsFull}
          busy={busy}
          onEquip={(spellId, name) => {
            unequip.reset();
            equip.mutate(
              { characterId: character.id, spellId },
              { onSuccess: () => toast.success(`Equipped ${name}.`) },
            );
          }}
        />
      )}
    </section>
  );
}
