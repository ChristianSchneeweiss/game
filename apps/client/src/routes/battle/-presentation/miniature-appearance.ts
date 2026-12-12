import { Mesh, MeshStandardMaterial, type Object3D } from "three";
import { partyColor } from "../../../lib/party-color";
import {
  dressHeroEquipment,
  heroAppearanceFor,
  type HeroAppearance,
  type HeroEquipmentIdentity,
} from "./hero-equipment";

type Identity = {
  id: string;
  team: string;
  type?: string;
} & HeroEquipmentIdentity;
export type MiniatureAppearance =
  | HeroAppearance
  | "amber"
  | "teal"
  | "original";

export function appearanceFor(
  entity: Identity,
  participants: Identity[],
): MiniatureAppearance {
  return entity.team === "TEAM_A"
    ? heroAppearanceFor(entity, partyColor(entity.id, participants))
    : "original";
}

export function dressMiniature(
  root: Object3D,
  appearance: MiniatureAppearance,
) {
  if (typeof appearance === "object")
    return dressHeroEquipment(root, appearance);
  if (appearance === "original") return () => {};
  const originals = new Map<Mesh, Mesh["material"]>();
  const cloth = new MeshStandardMaterial({
    color: appearance === "amber" ? "#c99145" : "#3b9995",
    roughness: 0.8,
    flatShading: true,
  });
  root.traverse((node) => {
    if (
      node instanceof Mesh &&
      ["Knight_Cape", "Badge_Shield"].includes(node.name)
    ) {
      originals.set(node, node.material);
      node.material = cloth;
    }
  });
  return () => {
    for (const [mesh, material] of originals) mesh.material = material;
    cloth.dispose();
  };
}
