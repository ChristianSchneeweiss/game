import {
  CylinderGeometry,
  DoubleSide,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshStandardMaterial,
  OctahedronGeometry,
  TorusGeometry,
  type BufferGeometry,
  type Material,
  type Object3D,
} from "three";
import { filigree, relicBlade, robePanel } from "./relic-geometry";
import {
  accessoryVisualFor,
  armorVisuals,
  weaponVisuals,
} from "../../../lib/equipment-visuals";
import { EQUIPMENT_SLOTS } from "@loot-game/game/items/equipment/equipment-slots";
import type { EquipmentSlot } from "@loot-game/game/items/equipment/equipment";

export type HeroEquipmentIdentity = {
  equipped?: Partial<Record<EquipmentSlot, { itemType: string }>>;
};
export type HeroAppearance = {
  kind: "hero";
  accent: "amber" | "teal";
  weapon: keyof typeof weaponVisuals | null;
  armor: keyof typeof armorVisuals | null;
  accessories?: Partial<Record<EquipmentSlot, string>>;
};
const appearances = new Map<string, HeroAppearance>();

export function heroAppearanceFor(
  entity: HeroEquipmentIdentity,
  accent: HeroAppearance["accent"],
): HeroAppearance {
  const weapon = entity.equipped?.WEAPON?.itemType;
  const armor = entity.equipped?.ARMOR?.itemType;
  const look: HeroAppearance = {
    kind: "hero",
    accent,
    weapon:
      weapon && Object.hasOwn(weaponVisuals, weapon)
        ? (weapon as keyof typeof weaponVisuals)
        : null,
    armor:
      armor && Object.hasOwn(armorVisuals, armor)
        ? (armor as keyof typeof armorVisuals)
        : null,
  };
  const accessories = EQUIPMENT_SLOTS.flatMap((slot) => {
    const type = entity.equipped?.[slot]?.itemType;
    return accessoryVisualFor(type)?.slot === slot ? [[slot, type]] : [];
  });
  if (accessories.length) look.accessories = Object.fromEntries(accessories);
  const key = `${look.accent}:${look.weapon}:${look.armor}:${JSON.stringify(look.accessories)}`;
  const existing = appearances.get(key);
  if (existing) return existing;
  appearances.set(key, look);
  return look;
}

/** Dress only the cloned knight. Cached meshes, textures and rig data remain untouched. */
export function dressHeroEquipment(root: Object3D, look: HeroAppearance) {
  const materials = new Set<Material>();
  const geometries = new Set<BufferGeometry>();
  const additions: Object3D[] = [];
  const originals: {
    mesh: Mesh;
    material: Mesh["material"];
    visible: boolean;
  }[] = [];
  const weapon = look.weapon ? weaponVisuals[look.weapon] : undefined;
  const wayfarer = Boolean(root.getObjectByName("Wayfarer"));
  const builtInSword =
    weapon?.kind === "sword" && (!wayfarer || look.weapon === "iron-sword");
  const armor = look.armor ? armorVisuals[look.armor] : undefined;
  const plate = armor?.kind === "plate";
  const cloth = look.accent === "amber" ? "#df2631" : "#0ed3c5";
  const armorColor = armor?.color ?? "#425c87";
  const accessoryColor = (slot: EquipmentSlot) =>
    accessoryVisualFor(look.accessories?.[slot])?.color;
  root.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    originals.push({
      mesh: node,
      material: node.material,
      visible: node.visible,
    });
    if (node.name === "1H_Sword") node.visible = builtInSword;
    if (node.name === "Badge_Shield") node.visible = plate;
    if (node.name === "Knight_Helmet")
      node.visible = plate || Boolean(accessoryColor("HELMET"));
    const isArmor = [
      "Knight_Body",
      "Knight_ArmLeft",
      "Knight_ArmRight",
      "Knight_LegLeft",
      "Knight_LegRight",
      "Knight_Helmet",
    ].includes(node.name);
    const isCloth = ["Knight_Cape", "Badge_Shield", "Scarf"].includes(
      node.name,
    );
    const accessoryTint =
      node.name === "Knight_Helmet"
        ? accessoryColor("HELMET")
        : node.name.startsWith("Knight_Arm")
          ? accessoryColor("GLOVES")
          : node.name.startsWith("Knight_Leg")
            ? accessoryColor("BOOTS")
            : node.name === "Knight_Cape"
              ? accessoryColor("CLOAK")
              : undefined;
    const swordTint =
      node.name === "1H_Sword" && builtInSword && look.weapon !== "iron-sword"
        ? weapon.color
        : undefined;
    if (!isArmor && !isCloth && !swordTint) return;
    const tint = (original: Material) => {
      const own = original.clone();
      if (own instanceof MeshStandardMaterial) {
        own.color.set(
          swordTint ?? accessoryTint ?? (isCloth ? cloth : armorColor),
        );
        own.metalness =
          swordTint || (isArmor && plate) ? 0.5 : isArmor ? 0.24 : 0;
        own.roughness = swordTint || isArmor ? 0.4 : 0.88;
      }
      materials.add(own);
      return own;
    };
    node.material = Array.isArray(node.material)
      ? node.material.map(tint)
      : tint(node.material);
  });
  const material = (color: string, emissive = false) => {
    const own = new MeshStandardMaterial({
      color,
      flatShading: true,
      roughness: 0.7,
      side: DoubleSide,
      ...(emissive ? { emissive: color, emissiveIntensity: 1.5 } : {}),
    });
    materials.add(own);
    return own;
  };
  const add = (
    parent: Group,
    geometry: BufferGeometry,
    surface: Material,
    y: number,
  ) => {
    geometries.add(geometry);
    const mesh = new Mesh(geometry, surface);
    mesh.position.y = y;
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  };
  if (weapon && look.weapon && !builtInSword) {
    const socket = root.getObjectByName("handslotr");
    const sword = root.getObjectByName("1H_Sword");
    if (socket && sword) {
      const relic = new Group();
      relic.name =
        look.weapon === "oakwarden-staff"
          ? "Equipped_Oakwarden_Staff"
          : `Equipped_${look.weapon}`;
      relic.position.copy(sword.position);
      relic.quaternion.copy(sword.quaternion);
      relic.rotateZ(-Math.PI / 2);
      socket.add(relic);
      additions.push(relic);
      const finish = material(weapon.color);
      const gold = material("#f6bf62");
      gold.metalness = 0.46;
      gold.roughness = 0.34;
      const seed = material(weapon.gem, true);
      if (weapon.kind === "staff") {
        const crown = wayfarer ? 1.09 : 1.57;
        const length = crown + 0.46;
        add(
          relic,
          new CylinderGeometry(0.033, 0.021, length, 10),
          finish,
          length / 2 - 0.6,
        );
        for (const band of [-0.56, -0.128, 0.123, crown - 0.392, crown - 0.275])
          add(relic, new CylinderGeometry(0.047, 0.041, 0.044, 10), gold, band);
        add(
          relic,
          new OctahedronGeometry(0.097).scale(1, 1.82, 1),
          seed,
          crown,
        );
        const oak = look.weapon === "oakwarden-staff",
          star = look.weapon === "starfall-staff",
          tide = look.weapon === "tideglass-staff";
        const setting = star || tide ? gold : finish;
        for (const side of [-1, 1]) {
          const reach = side * (tide ? 0.19 : 0.157);
          const curl = side * (oak ? 0.059 : tide ? 0.21 : 0.118);
          add(
            relic,
            filigree(
              [
                [0, -0.302, 0],
                [reach * 0.78, -0.169, 0],
                [reach, 0.035, 0],
                [curl, 0.202, 0],
              ],
              0.024,
            ),
            setting,
            crown,
          );
          add(
            relic,
            new OctahedronGeometry(0.043)
              .scale(1, 2.52, 0.72)
              .rotateZ(side * (oak ? 0.63 : -0.39))
              .translate(curl, 0.185, 0),
            gold,
            crown,
          );
          if (oak || tide) {
            add(
              relic,
              filigree(
                [
                  [0, -0.259, 0.021],
                  [reach * 0.65, -0.19, 0.033],
                  [reach * 1.29, -0.109, 0.014],
                  [reach * 1.38, -0.022, 0],
                ],
                0.012,
              ),
              gold,
              crown,
            );
            add(
              relic,
              new OctahedronGeometry(0.044)
                .scale(1, 2.23, 0.63)
                .rotateZ(-side * 0.49)
                .translate(reach * 1.38, 0, 0),
              material(oak ? "#79b546" : "#56ced7"),
              crown,
            );
          }
        }
        if (!oak && !tide) {
          add(
            relic,
            new TorusGeometry(0.219, 0.016, 6, star ? 8 : 28),
            gold,
            crown,
          );
          for (let index = 0; index < 6; index++) {
            const angle = (index * Math.PI) / 3;
            add(
              relic,
              new OctahedronGeometry(0.034)
                .scale(1, star ? 2.16 : 1.31, 1)
                .translate(0, 0.216, 0)
                .rotateZ(angle),
              seed,
              crown,
            );
          }
        }
      } else {
        finish.metalness = 0.54;
        finish.roughness = 0.28;
        add(
          relic,
          new CylinderGeometry(0.032, 0.036, 0.368, 9),
          material("#4d2a27"),
          -0.015,
        );
        add(relic, new OctahedronGeometry(0.069), gold, -0.187);
        add(relic, relicBlade(look.weapon), finish, 0);
        add(
          relic,
          new OctahedronGeometry(0.074).scale(3.21, 0.84, 0.82),
          gold,
          0.153,
        );
        for (const side of [-1, 1]) {
          add(
            relic,
            filigree(
              [
                [0, 0, 0],
                [side * 0.114, 0.059, 0],
                [side * 0.204, 0.054, 0],
                [side * 0.226, 0.119, 0],
              ],
              0.019,
            ),
            gold,
            0.134,
          );
          add(
            relic,
            new OctahedronGeometry(0.039).translate(0, 0, side * 0.063),
            seed,
            0.166,
          );
        }
        const deep = look.weapon === "ashen-falchion";
        add(
          relic,
          filigree(
            [
              [0, 0, 0.028],
              [deep ? -0.036 : 0, 0.223, 0.029],
              [deep ? -0.124 : 0, 0.491, 0.029],
            ],
            0.009,
          ),
          seed,
          0.217,
        );
      }
    }
  }
  if (armor?.kind === "robes") {
    const hips = root.getObjectByName("hips");
    if (hips) {
      const robe = new Group();
      robe.name =
        look.armor === "int-armor"
          ? "Equipped_Arcanist_Robes"
          : `Equipped_${look.armor}`;
      add(robe, robePanel(0.253, 0.382, 0.546), material(armor.skirt), -0.147);
      add(robe, robePanel(0.379, 0.39, 0.039), material(cloth), -0.386);
      add(robe, robePanel(0.384, 0.394, 0.017), material("#e3b65c"), -0.411);
      add(
        robe,
        new OctahedronGeometry(0.114)
          .scale(1, 2.21, 0.261)
          .rotateX(-0.26)
          .translate(0, 0, 0.298),
        material(armor.color),
        -0.163,
      );
      hips.add(robe);
      additions.push(robe);
    }
  }
  for (const slot of ["BELT", "AMULET", "RING"] as const) {
    const type = look.accessories?.[slot];
    const color = accessoryColor(slot);
    const socket =
      slot === "AMULET" && wayfarer
        ? root.getObjectByName("chest")
        : root.getObjectByName(slot === "RING" ? "handslotr" : "hips");
    if (!type || !color || !socket) continue;
    const accessory = new Group();
    accessory.name = `Equipped_${type}`;
    if (slot === "BELT") {
      add(
        accessory,
        new CylinderGeometry(0.266, 0.283, 0.068, 16).scale(1, 1, 0.771),
        material(color),
        0.05,
      );
      add(
        accessory,
        new OctahedronGeometry(0.068)
          .scale(1.33, 1, 0.347)
          .translate(0, 0, 0.217),
        material("#edb55d"),
        0.05,
      );
    } else if (slot === "AMULET") {
      const gold = material("#e3b65c");
      add(
        accessory,
        filigree(
          [
            [-0.167, 0.391, 0.223],
            [0, 0.228, 0.255],
            [0.167, 0.391, 0.223],
          ],
          0.011,
        ),
        gold,
        0,
      );
      add(
        accessory,
        new OctahedronGeometry(0.061)
          .scale(1, 1.41, 0.415)
          .translate(0, 0, 0.252),
        gold,
        0.207,
      );
      add(
        accessory,
        new IcosahedronGeometry(0.036, 0).translate(0, 0, 0.277),
        material(color, true),
        0.207,
      );
    } else {
      add(
        accessory,
        new TorusGeometry(0.036, 0.011, 6, 12)
          .rotateY(Math.PI / 2)
          .translate(-0.039, 0, 0.054),
        material("#e3b65c"),
        0,
      );
      add(
        accessory,
        new IcosahedronGeometry(0.023, 0).translate(-0.042, 0, 0.091),
        material(color, true),
        0,
      );
    }
    socket.add(accessory);
    additions.push(accessory);
  }
  return () => {
    for (const { mesh, material, visible } of originals) {
      mesh.material = material;
      mesh.visible = visible;
    }
    additions.forEach((node) => node.removeFromParent());
    materials.forEach((item) => item.dispose());
    geometries.forEach((item) => item.dispose());
  };
}
