import { Shirt } from "lucide-react";
import { GameArt } from "@/components/game-art";
import { armorVisualFor, weaponVisualFor } from "@/lib/equipment-visuals";
import type { EquipmentSlot } from "@loot-game/game/items/equipment/equipment";
import { equipmentSlotIcons } from "@/lib/equipment-details";

export function EquipmentIcon({
  type,
  slot,
}: {
  type?: string;
  slot?: EquipmentSlot;
}) {
  const weapon = weaponVisualFor(type);
  const armor = armorVisualFor(type);
  const art = weapon?.kind ?? armor?.kind ?? (type && slot);
  const Icon = slot ? equipmentSlotIcons[slot] : Shirt;
  return (
    <span className="expedition-equipment-icon" aria-hidden="true">
      {art === "staff" ||
      art === "sword" ||
      art === "robes" ||
      art === "plate" ||
      art === "HELMET" ||
      art === "CLOAK" ||
      art === "BOOTS" ||
      art === "GLOVES" ||
      art === "RING" ? (
        <GameArt name={art} />
      ) : (
        <Icon size={24} />
      )}
    </span>
  );
}
