import { crawler } from "./bestiary/crawler";
import { fishfolk } from "./bestiary/coast";
import { tree } from "./bestiary/forest";
import { sky } from "./bestiary/sky";
import { spirit } from "./bestiary/spirits";
import { undead } from "./bestiary/undead";
import { writeOriginalModel } from "./original-model-export";

const creatures = [
  () => undead("Skeleton_Grunt"),
  () => undead("Rotting_Corpse"),
  () => spirit(false),
  () => undead("Ghoul_Knight_Ivern"),
  () => undead("Emberbound_Revenant"),
  () => undead("Ashen_Skeleton"),
  () => spirit(true),
  crawler,
  () => tree("Barkhide_Shaman"),
  () => tree("Hollowed_Oakwarden"),
  () => tree("Elder_Treant"),
  () => sky("Thundermaw"),
  () => sky("Thunder_Drake"),
  () => sky("Sky_Serpent"),
  () => sky("Storm_Hatchling"),
  () => sky("Skybolt_Wyvern"),
  () => fishfolk("Commander_Kelvaris"),
  () => fishfolk("Fishfolk_Shaman"),
  () => fishfolk("Fishfolk_Scout"),
];

for (const create of creatures) {
  const { root, clips } = create();
  await writeOriginalModel(`${root.name}.glb`, root, clips);
}
