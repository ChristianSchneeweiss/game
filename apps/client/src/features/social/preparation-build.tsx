import { EquipmentLoadout } from "@/features/expedition/equipment-loadout";
import { SpellLoadout } from "@/features/expedition/spell-loadout";
import type { trpcClient } from "@/utils/trpc";
import { useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { SlidersHorizontal } from "lucide-react";

export type OwnedCharacter = Awaited<
  ReturnType<typeof trpcClient.character.getCharacters.query>
>[number];

export function PreparationBuild({
  character,
  party,
}: {
  character: OwnedCharacter;
  party: OwnedCharacter[];
}) {
  const [tab, setTab] = useState<"equipment" | "spells">("equipment");
  const panel = useRef<HTMLDivElement>(null);
  return (
    <Dialog>
      <DialogTrigger
        className="edit-loadout"
        aria-label={`Edit loadout for ${character.name}`}
      >
        <SlidersHorizontal aria-hidden="true" size={16} /> Edit loadout
      </DialogTrigger>
      <DialogContent
        className="expedition build-workshop"
        aria-describedby={undefined}
        onEscapeKeyDown={(event) => {
          if (panel.current?.querySelector("[data-dragging]"))
            event.preventDefault();
        }}
      >
        <DialogTitle>{character.name} · Loadout</DialogTitle>
        <div className="expedition-build-tabs" aria-label="Build section">
          <button
            aria-pressed={tab === "equipment"}
            onClick={() => setTab("equipment")}
          >
            Gear & appearance
          </button>
          <button
            aria-pressed={tab === "spells"}
            onClick={() => setTab("spells")}
          >
            Spell loadout
          </button>
        </div>
        <div key={tab} ref={panel} className="build-workshop-panel">
          {tab === "equipment" ? (
            <EquipmentLoadout
              key={character.id}
              character={character}
              party={party}
            />
          ) : (
            <SpellLoadout key={character.id} character={character} />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
