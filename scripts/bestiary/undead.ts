import { type Object3D } from "three";
import {
  Sculpt,
  brass,
  bronze,
  ember,
  ink,
  joint,
  luminous,
  metal,
  steel,
  type Point,
} from "../miniature-sculpt";
import {
  belt,
  biped,
  bipedClips,
  ivory,
  leather,
  mantle,
  pauldron,
  rest,
  sides,
} from "./biped";

const blight = luminous("#99fa24");
const plum = "#652a9d";
const coal = "#393448";

function skull(
  head: Object3D,
  bone: string,
  burning: boolean,
  corpse: boolean,
) {
  const face = new Sculpt(head)
    .loft(
      [
        [-0.108, 0.12, 0.115, 0.028],
        [-0.03, 0.235, 0.19],
        [0.116, 0.276, 0.231],
        [0.226, 0.237, 0.21, -0.023],
        [0.303, 0.161, 0.157, -0.036],
        [0.33, 0.004, 0.002, -0.036],
      ],
      bone,
    )
    .orb([0, -0.088, 0.125], [0.166, 0.09, 0.118], bone)
    .orb([0, -0.129, 0.157], [0.158, 0.077, 0.104], ink)
    .orb([0, -0.194, 0.121], [0.15, 0.052, 0.12], bone)
    .shard([0, -0.024, 0.228], [0.044, 0.058, 0.019], ink);
  const eyes = new Sculpt(head, burning ? ember : blight);
  for (const side of sides) {
    face
      .orb(
        [side * 0.115, 0.058, 0.195],
        [0.105, 0.089, 0.057],
        ink,
        side * 0.22,
      )
      .orb(
        [side * 0.18, -0.014, 0.147],
        [0.067, 0.045, 0.054],
        bone,
        side * 0.33,
      )
      .orb(
        [side * 0.114, 0.137, 0.192],
        [0.134, 0.044, 0.06],
        bone,
        side * 0.36,
      )
      .sweep(
        [
          [side * 0.2, -0.021, 0.075, 0.033],
          [side * 0.165, -0.153, 0.112, 0.026],
          [side * 0.105, -0.197, 0.17, 0.025],
        ],
        bone,
      );
    eyes.orb(
      [side * 0.113, 0.055, 0.247],
      [0.043, 0.032, 0.016],
      ivory,
      side * 0.32,
    );
    for (let tooth = 0; tooth < 3; tooth++) {
      const offset = side * (0.024 + tooth * 0.043);
      if (!corpse || tooth !== 1)
        face.orb(
          [offset, -0.097, 0.257 - tooth * 0.013],
          [0.019, 0.034 + tooth * 0.004, 0.02],
          ivory,
        );
      face.shard(
        [offset, -0.165, 0.242 - tooth * 0.01],
        [0.024, 0.035, 0.027],
        bone,
      );
    }
    if (burning)
      eyes.cord(
        [
          [side * 0.16, 0.1, 0.201],
          [side * 0.2, 0.18, 0.13],
          [side * 0.115, 0.23, 0.163],
          [side * 0.143, 0.278, 0.142],
        ],
        0.009,
        "#ff7b32",
      );
  }
  if (corpse) {
    face
      .orb([-0.15, -0.024, 0.133], [0.094, 0.155, 0.083], bone, 0.43)
      .orb([0.038, -0.172, 0.196], [0.074, 0.036, 0.053], "#7c2933")
      .orb([0, 0.246, -0.064], [0.263, 0.129, 0.245], "#362430");
    for (let lock = 0; lock < 12; lock++) {
      const angle = lock * 0.48;
      const across = Math.cos(angle),
        forward = Math.sin(angle);
      face.sweep(
        [
          [0, 0.35, -0.04, 0.044],
          [across * 0.22, 0.29, forward * 0.16 - 0.045, 0.072],
          [across * 0.272, 0.15, forward * 0.224 - 0.06, 0.041],
          [
            across * 0.32 - 0.05,
            forward > 0.6 ? 0.077 : -0.18 + 0.07 * across,
            forward * 0.235 - 0.06,
            0.002,
          ],
        ],
        lock % 2 ? "#201a23" : "#493132",
      );
    }
  }
  face.finish("DeathMask");
  eyes.finish("SoulFire");
}

function helm(head: Object3D) {
  const armor = new Sculpt(head, metal)
    .loft(
      [
        [0.148, 0.29, 0.247],
        [0.236, 0.277, 0.252],
        [0.333, 0.203, 0.19],
        [0.395, 0.066, 0.06],
        [0.41, 0.001, 0.001],
      ],
      steel,
    )
    .loft(
      [
        [0.136, 0.302, 0.264],
        [0.17, 0.297, 0.261],
      ],
      brass,
    )
    .shard([0, 0.166, 0.253], [0.065, 0.148, 0.042], brass)
    .shard([0, 0.205, 0.286], [0.029, 0.058, 0.017], plum);
  for (const side of sides) {
    armor
      .shard(
        [side * 0.235, 0.003, 0.102],
        [0.072, 0.236, 0.124],
        steel,
        side * -0.1,
      )
      .cord(
        [
          [side * 0.252, -0.189, 0.117],
          [side * 0.215, 0.016, 0.227],
          [side * 0.232, 0.143, 0.172],
        ],
        0.016,
        brass,
      )
      .cord(
        [
          [0, 0.18, 0.269],
          [side * 0.122, 0.237, 0.231],
          [side * 0.159, 0.315, 0.112],
          [0, 0.398, 0.061],
        ],
        0.012,
        brass,
      );
  }
  armor.finish("CrownPlate");
  const plume = new Sculpt(head);
  for (let strand = -2; strand <= 2; strand++) {
    const across = strand * 0.052;
    plume.sweep(
      [
        [across * 0.3, 0.376, 0, 0.025],
        [across, 0.504, 0.02, 0.062],
        [across, 0.56, -0.152, 0.093],
        [across * 0.8, 0.484, -0.353, 0.089],
        [across * 0.42, 0.246, -0.457, 0.051],
        [across * 0.27, 0.044 + across, -0.369, 0.002],
      ],
      strand % 2 ? "#7f2ab4" : "#b64fe2",
    );
  }
  plume.finish("IvernPlume");
}

function hood(head: Object3D) {
  const hood = new Sculpt(head).loft(
    [
      [-0.244, 0.356, 0.254, -0.089],
      [0, 0.317, 0.319, -0.06],
      [0.237, 0.291, 0.295, -0.05],
      [0.33, 0.223, 0.249, -0.076],
      [0.41, 0.086, 0.126, -0.163],
      [0.379, 0.002, 0.002, -0.314],
    ],
    "#302643",
    rest,
    0.042,
  );
  for (const side of sides) {
    const rim: Point[] = [
      [0, 0.297, 0.22],
      [side * 0.174, 0.202, 0.239],
      [side * 0.236, 0.026, 0.21],
      [side * 0.216, -0.136, 0.226],
      [side * 0.439, -0.275, 0.08],
    ];
    hood.cord(rim, 0.049, coal).cord(
      rim.map(([across, up, forward]) => [across, up, forward + 0.048]),
      0.012,
      brass,
    );
  }
  for (let lock = -3; lock <= 3; lock++) {
    const across = lock * 0.041;
    hood.sweep(
      [
        [across, -0.172, 0.196, 0.038],
        [across, -0.27, 0.284, 0.052],
        [across * 0.6 + 0.018, -0.369, 0.326, 0.031],
        [across * 0.32, -0.535 + Math.abs(across), 0.265, 0.001],
      ],
      lock % 2 ? "#88777a" : "#c5b4a1",
    );
  }
  hood.finish("AshenCowl");
}

function guard(hand: Object3D) {
  const shield = joint(hand, "Shield", [0, 0, 0.107]);
  shield.rotation.y = 0.36;
  const rim: Point[] = [
    [0, -0.439, 0],
    [0.284, -0.207, 0],
    [0.32, 0.226, 0],
    [0, 0.331, 0],
    [-0.32, 0.226, 0],
    [-0.284, -0.207, 0],
    [0, -0.439, 0],
  ];
  const plate = new Sculpt(shield, metal)
    .cord(rim, 0.036, brass)
    .shard([0, -0.016, 0.092], [0.136, 0.304, 0.046], brass)
    .shard([0, 0.025, 0.136], [0.086, 0.161, 0.039], plum);
  for (const side of sides) {
    plate
      .fabric(
        (column, along) => {
          const across = side > 0 ? 1 - column : column;
          return [
            side * across * (0.316 - 0.03 * along),
            0.329 - 0.101 * across - along * (0.768 - 0.325 * across),
            0.109 * (1 - across),
          ];
        },
        steel,
        2,
      )
      .cord(
        [
          [0, 0.01, 0.12],
          [side * 0.135, 0.122, 0.081],
          [side * 0.257, 0.159, 0.041],
        ],
        0.016,
        brass,
      );
  }
  plate.finish("IvernShield");
}

export function undead(
  name:
    | "Skeleton_Grunt"
    | "Rotting_Corpse"
    | "Ghoul_Knight_Ivern"
    | "Ashen_Skeleton"
    | "Emberbound_Revenant",
) {
  const corpse = name === "Rotting_Corpse",
    knight = name === "Ghoul_Knight_Ivern",
    mage = name === "Emberbound_Revenant";
  const ash = name === "Ashen_Skeleton",
    burning = ash || mage;
  const bone = corpse ? "#919d48" : burning ? "#514655" : ivory;
  const sash = knight ? plum : mage ? "#381e4a" : ash ? "#e24a19" : "#a32d2c";
  const { root, hips, chest, head, limbs } = biped(
    name,
    knight ? 0.344 : 0.291,
    corpse ? 1.13 : 1,
  );
  chest.rotation.x = corpse ? 0.33 : 0.07;
  head.rotation.x = -chest.rotation.x;
  if (corpse) head.rotation.z = -0.205;
  skull(head, bone, burning, corpse);
  if (knight) helm(head);
  if (mage) hood(head);
  if (ash) {
    const flames = new Sculpt(head, luminous("#ff3a00", 0.76));
    for (let index = -2; index <= 2; index++) {
      const across = index * 0.078;
      flames.sweep(
        [
          [across, 0.204, -0.102, 0.067],
          [across, 0.317, -0.128, 0.071],
          [across * 1.22, 0.385, -0.176, 0.049],
          [across * 1.33 - 0.04, 0.511 - Math.abs(across) * 0.56, -0.31, 0.001],
        ],
        index % 2 ? "#ffb209" : "#ff3812",
      );
    }
    flames
      .cord(
        [
          [-0.13, 0.071, 0.253],
          [-0.081, 0.16, 0.253],
          [-0.116, 0.197, 0.212],
          [-0.054, 0.299, 0.137],
          [-0.103, 0.299, -0.151],
        ],
        0.013,
        "#ffa215",
      )
      .finish("CinderCrest");
  }
  belt(hips, 0.247, sash);
  mantle(
    chest,
    sash,
    knight || mage ? brass : leather,
    knight || mage ? 1.16 : 0.67,
  );
  const torso = new Sculpt(chest);
  if (knight || mage || corpse) {
    torso
      .loft(
        [
          [-0.065, 0.211, 0.172],
          [0.194, 0.221, 0.176],
          [0.409, 0.311, 0.217],
          [0.516, 0.274, 0.173],
          [0.587, 0.091, 0.105],
        ],
        knight ? steel : mage ? coal : "#533034",
      )
      .loft(
        [
          [0.453, 0.291, 0.216],
          [0.507, 0.332, 0.218],
          [0.584, 0.251, 0.173],
          [0.609, 0.109, 0.129],
        ],
        sash,
        rest,
        0.04,
      )
      .shard([0, 0.439, 0.228], [0.085, 0.128, 0.035], brass);
    if (!corpse)
      for (let row = 0; row < 3; row++) {
        torso.cord(
          [
            [-0.236, 0.415 - row * 0.093, 0.144],
            [0, 0.265 - row * 0.091, 0.218],
            [0.236, 0.415 - row * 0.093, 0.144],
          ],
          0.014,
          brass,
        );
      }
    if (mage)
      new Sculpt(hips)
        .loft(
          [
            [-0.682, 0.413, 0.345, -0.045],
            [-0.549, 0.369, 0.296],
            [-0.164, 0.286, 0.246],
          ],
          coal,
          rest,
          0.076,
        )
        .loft(
          [
            [-0.649, 0.417, 0.353, -0.036],
            [-0.617, 0.406, 0.341, -0.022],
          ],
          brass,
          rest,
          0.076,
        )
        .finish("Hem");
  } else {
    torso
      .cord(
        [
          [0, 0, 0],
          [0, 0.3, -0.04],
          [0, 0.52, 0],
          [0, 0.66, 0.056],
        ],
        0.062,
        bone,
      )
      .cord(
        [
          [-0.273, 0.483, 0],
          [0, 0.466, 0.151],
          [0.273, 0.483, 0],
        ],
        0.049,
        bone,
      )
      .cord(
        [
          [0, 0.19, 0.142],
          [0, 0.34, 0.171],
          [0, 0.472, 0.153],
        ],
        0.036,
        bone,
      )
      .cord(
        [
          [-0.258, 0.52, 0.089],
          [-0.102, 0.338, 0.183],
          [0.191, 0.01, 0.131],
        ],
        0.037,
        leather,
      )
      .shard([-0.071, 0.288, 0.211], [0.067, 0.074, 0.017], brass);
    for (const side of sides)
      for (let rib = 0; rib < 4; rib++) {
        const level = 0.437 - rib * 0.077,
          span = side * (0.245 - rib * 0.014);
        torso.cord(
          [
            [0, level, -0.037],
            [span * 0.69, level - 0.025, -0.097],
            [span, level - 0.047, 0.02],
            [span * 0.61, level - 0.069, 0.126],
            [0, level - 0.043, 0.156],
          ],
          0.026,
          bone,
        );
      }
    if (ash)
      new Sculpt(chest, ember)
        .shard([0, 0.305, 0.047], [0.091, 0.173, 0.087], "#ff7b12")
        .finish("CoalHeart");
  }
  torso.finish("Ribcage");
  for (const { side, suffix, thigh, shin, foot, arm, forearm, hand } of limbs) {
    const bulk = corpse || knight || mage;
    const radius = bulk ? 0.098 : 0.048;
    for (const segment of [thigh, shin, arm, forearm]) {
      const part = new Sculpt(segment);
      part
        .orb([0, -0.012, 0], [radius * 1.23, radius * 1.1, radius * 1.29], bone)
        .loft(
          [
            [-0.347, radius * 1.24, radius * 1.18],
            [-0.291, radius, radius],
            [-0.13, radius * 0.85, radius * 0.94],
            [-0.033, radius * 1.11, radius * 1.14],
          ],
          knight ? steel : mage ? coal : bone,
        );
      if (segment === shin || segment === forearm) {
        part
          .loft(
            [
              [-0.285, radius + 0.026, radius + 0.023],
              [-0.124, radius + 0.041, radius + 0.04],
            ],
            knight ? steel : leather,
          )
          .loft(
            [
              [-0.17, radius + 0.044, radius + 0.043],
              [-0.136, radius + 0.044, radius + 0.043],
            ],
            knight || mage ? brass : bronze,
          )
          .shard(
            [0, -0.143, radius + 0.036],
            [radius * 0.61, 0.103, 0.031],
            knight ? brass : sash,
          );
      }
      part.finish(`${segment.name}Bone`);
    }
    if (knight || mage || (side === 1 && !corpse))
      pauldron(
        arm,
        side,
        knight ? steel : mage ? coal : leather,
        burning ? "#fd6c24" : knight ? brass : bronze,
      );
    new Sculpt(foot)
      .orb([0, -0.019, 0.055], [0.108, 0.088, 0.181], knight ? steel : leather)
      .loft(
        [
          [-0.092, 0.119, 0.194, 0.059],
          [-0.057, 0.118, 0.194, 0.059],
        ],
        ink,
      )
      .shard([0, 0.042, 0.137], [0.081, 0.031, 0.103], knight ? brass : bronze)
      .finish(`Boot${suffix}`);
    const fingers = new Sculpt(hand).orb(rest, [0.085, 0.101, 0.09], bone);
    for (const digit of [-1, 0, 1])
      fingers.sweep(
        [
          [side * 0.042, digit * 0.05, 0.018, 0.024],
          [side * 0.053, digit * 0.047, 0.086, 0.022],
          [-side * 0.039, digit * 0.047, corpse ? 0.207 : 0.107, 0.012],
        ],
        bone,
      );
    fingers.finish(`Grip${suffix}`);
    if (corpse) arm.rotation.x = side < 0 ? -0.91 : -0.48;
    if (corpse) {
      const cloth = new Sculpt(arm).orb(
        [0, -0.019, 0],
        [0.155, 0.142, 0.161],
        leather,
      );
      for (let shred = 0; shred < 7; shred++) {
        const across = Math.sin(shred * 0.9),
          forward = Math.cos(shred * 0.9);
        cloth.sweep(
          [
            [0, 0.084, 0, 0.058],
            [across * 0.121, 0.039, forward * 0.126, 0.07],
            [across * 0.156, -0.048, forward * 0.147, 0.063],
            [
              across * 0.133,
              -0.167 - (shred % 3) * 0.039,
              forward * 0.137,
              0.002,
            ],
          ],
          shred % 2 ? "#7f3543" : "#9d4342",
          0.72,
        );
      }
      cloth.finish(`Rags${suffix}`);
    }
    if (knight && side === 1) guard(hand);
    if (side > 0 || corpse) continue;
    const haft = joint(hand, "Relic", [0, 0, 0.047]);
    haft.rotation.set(0.23, 0, -0.12);
    const weapon = new Sculpt(haft, metal);
    if (mage) {
      weapon.cord(
        [
          [0, -0.51, 0],
          [0, 0.42, 0],
          [-0.041, 0.867, 0],
          [0, 0.96, 0],
        ],
        0.042,
        bronze,
      );
      for (const prong of sides)
        weapon.sweep(
          [
            [0, 0.65, 0, 0.055],
            [prong * 0.167, 0.834, 0, 0.043],
            [prong * 0.151, 1.034, 0, 0.041],
            [prong * 0.097, 1.19, 0, 0.001],
          ],
          brass,
        );
      new Sculpt(haft, ember)
        .shard([0, 0.993, 0], [0.096, 0.204, 0.091], ivory)
        .finish("Cinder");
    } else {
      const length = knight ? 1.083 : 0.829;
      weapon
        .cord(
          [
            [0, -0.18, 0],
            [0, 0, 0],
            [0, 0.22, 0],
          ],
          0.043,
          leather,
        )
        .shard([0, -0.172, 0], [0.068, 0.079, 0.076], brass)
        .shard([0, 0.158, 0], [0.21, 0.064, 0.053], brass)
        .sweep(
          [
            [0, 0.177, 0, 0.109],
            [0, 0.318, 0, 0.094],
            [0, length - 0.181, 0, 0.079],
            [0, length, 0, 0.001],
          ],
          ash ? coal : "#becbe0",
          0.31,
          4,
        )
        .shard(
          [0, 0.49, 0.027],
          [0.026, 0.32, 0.011],
          burning ? "#ff5417" : steel,
        );
    }
    weapon.finish("GraveRelic");
  }
  return {
    root,
    clips: bipedClips(root, mage ? "ritual" : corpse ? "claw" : "slash"),
  };
}
