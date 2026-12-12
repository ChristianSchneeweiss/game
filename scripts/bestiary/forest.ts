import { type Object3D } from "three";
import {
  Sculpt,
  brass,
  ink,
  joint,
  luminous,
  type Point,
} from "../miniature-sculpt";
import { biped, bipedClips, ivory, rest, sides } from "./biped";

const dark = "#482433",
  heartwood = "#a76635",
  sap = "#f1b660",
  moss = "#72952a",
  jade = "#12b89b";
const summer = ["#a3cf35", "#4f962d", "#d5e242", "#57ab52"];
const autumn = ["#b23f21", "#ea6318", "#ffb91e", "#ffd356"];
function leaves(
  sculpt: Sculpt,
  origin: Point,
  fall: boolean,
  scale: number,
  count = 7,
) {
  const [across, up, forward] = origin;
  for (let index = 0; index < count; index++) {
    const angle = index * 2.4,
      radius = scale * (0.14 + (index % 4) * 0.022);
    const reach = radius * Math.cos(angle),
      depth = radius * Math.sin(angle);
    const lift = scale * (0.08 + (index % 3) * 0.062);
    sculpt.sweep(
      [
        [across, up, forward, 0.008],
        [
          across + reach * 0.49,
          up + lift * 0.77,
          forward + depth * 0.52,
          0.064 * scale,
        ],
        [
          across + reach * 0.86,
          up + lift,
          forward + depth * 0.88,
          0.038 * scale,
        ],
        [
          across + reach * 1.27,
          up + lift * 0.89,
          forward + depth * 1.25,
          0.001,
        ],
      ],
      (fall ? autumn : summer)[index % 4],
      0.36,
      5,
    );
  }
}

function trunk(
  parent: Object3D,
  radius: number,
  height: number,
  bark: string,
  name: string,
) {
  const wood = new Sculpt(parent).loft(
    [
      [-height, radius * 0.86, radius * 0.8],
      [-height * 0.54, radius * 0.91, radius * 0.87],
      [0, radius, radius * 0.92],
      [0.067, radius * 0.52, radius * 0.52],
      [0.074, 0.002, 0.002],
    ],
    dark,
  );
  for (let index = 0; index < 9; index++) {
    const angle = (index * Math.PI * 2) / 9;
    const point = (
      level: number,
      twist: number,
      width: number,
      scale: number,
    ): [...Point, number] => [
      Math.sin(angle + twist) * radius * scale,
      level * height,
      Math.cos(angle + twist) * radius * scale * 0.91,
      width * radius,
    ];
    wood.sweep(
      [
        point(-1.1, 0, 0.046, 0.86),
        point(-0.88, 0.07, 0.33, 0.88),
        point(-0.47, 0.1, 0.366, 0.93),
        point(-0.02, 0.26, 0.406, 0.94),
        point(0.13 + (index % 3) * 0.081, 0.28, 0.013, 1.04),
      ],
      index % 3 ? bark : heartwood,
      0.72,
      5,
    );
  }
  wood.finish(name);
}

function rootStaff(parent: Object3D) {
  const root = joint(parent, "Crook", [0, 0, 0.054]);
  root.rotation.z = 0.16;
  const staff = new Sculpt(root)
    .sweep(
      [
        [0, -0.547, 0, 0.034],
        [-0.043, -0.271, 0, 0.05],
        [0, 0.06, 0, 0.046],
        [-0.059, 0.484, 0, 0.058],
        [0, 0.93, 0, 0.083],
      ],
      heartwood,
    )
    .cord(
      [
        [0, 0.674, 0],
        [-0.16, 0.946, 0],
        [-0.114, 1.156, 0],
        [0.078, 1.268, 0],
        [0.195, 1.154, 0],
        [0.138, 1.047, 0],
      ],
      0.041,
      sap,
    )
    .cord(
      [
        [-0.041, 0.53, 0],
        [0.11, 0.842, 0],
        [0.224, 0.949, 0],
        [0.281, 1.096, 0],
      ],
      0.032,
      heartwood,
    );
  leaves(staff, [-0.156, 0.944, 0], false, 0.76);
  leaves(staff, [0.244, 1.011, 0], false, 0.5);
  staff.finish("RootStaff");
  new Sculpt(root, luminous("#33ffcb"))
    .shard([0.019, 1.047, 0], [0.085, 0.156, 0.083], ivory)
    .finish("Seed");
}

export function tree(
  name: "Barkhide_Shaman" | "Hollowed_Oakwarden" | "Elder_Treant",
) {
  const sage = name === "Barkhide_Shaman",
    elder = name === "Elder_Treant",
    hollow = !sage && !elder;
  const bark = sage ? "#844423" : elder ? "#82422d" : "#644135";
  const { root, hips, chest, head, limbs } = biped(
    name,
    sage ? 0.33 : 0.424,
    sage ? 1.02 : 1.2,
  );
  const light = luminous(sage ? "#45ffd3" : "#b3fa39");
  const face = new Sculpt(head);
  head.position.set(0, hollow ? 0.704 : 0.725, 0.08);
  head.scale.setScalar(sage ? 0.98 : 1.12);
  trunk(hips, 0.279, 0.159, bark, "RootBelt");
  const bole = joint(chest, "Bole", [0, 0.553, 0]);
  trunk(bole, sage ? 0.286 : 0.356, 0.574, bark, "Bark");
  const collar = new Sculpt(chest);
  if (sage) {
    for (let bead = -5; bead <= 5; bead++) {
      const angle = bead * 0.26;
      collar.orb(
        [
          Math.sin(angle) * 0.369,
          0.398 - 0.18 * Math.cos(angle),
          0.351 * Math.cos(angle),
        ],
        [0.054, 0.054, 0.054],
        bead % 2 ? jade : brass,
      );
    }
    collar.shard([0, 0.122, 0.353], [0.057, 0.087, 0.032], jade);
    rootStaff(limbs[0].hand);
  } else if (hollow) {
    collar.orb([0, 0.259, 0.352], [0.176, 0.269, 0.081], ink);
    for (const side of sides)
      collar.cord(
        [
          [0, 0.008, 0.339],
          [side * 0.136, 0.103, 0.39],
          [side * 0.196, 0.307, 0.373],
          [side * 0.137, 0.49, 0.337],
          [0, 0.59, 0.29],
        ],
        0.04,
        heartwood,
      );
    new Sculpt(chest, light)
      .shard([0, 0.249, 0.446], [0.062, 0.144, 0.044], "#d4ff7c")
      .finish("HollowSoul");
  } else leaves(collar, [0.266, 0.179, 0.276], true, 0.86);
  collar.finish("Gorget");
  face
    .loft(
      [
        [-0.23, 0.102, 0.105, 0.171],
        [-0.127, 0.215, 0.182, 0.094],
        [0.026, 0.292, 0.255],
        [0.24, 0.306, 0.25, -0.021],
        [0.359, 0.204, 0.197, -0.04],
        [0.4, 0.01, 0.014, -0.092],
      ],
      hollow ? dark : heartwood,
    )
    .orb([0, -0.092, 0.24], [0.142, 0.064, 0.074], ink);
  const eyes = new Sculpt(head, light);
  for (const side of sides) {
    face
      .orb([side * 0.131, 0.072, 0.23], [0.131, 0.084, 0.066], ink, side * 0.34)
      .sweep(
        [
          [0, 0.128, 0.288, 0.036],
          [side * 0.126, 0.164, 0.304, 0.053],
          [side * 0.23, 0.226, 0.234, 0.059],
          [side * 0.364, 0.333, 0.171, 0.001],
        ],
        elder ? ivory : sage ? sap : bark,
      )
      .sweep(
        [
          [side * 0.265, 0.205, 0.12, 0.079],
          [side * 0.233, 0.008, 0.183, 0.066],
          [side * 0.183, -0.087, 0.245, 0.046],
          [side * 0.106, -0.234, 0.217, 0.001],
        ],
        sage ? sap : bark,
      );
    eyes.orb(
      [side * 0.13, 0.073, 0.287],
      [0.069, 0.037, 0.023],
      ivory,
      side * 0.38,
    );
    const reach = hollow ? 0.53 : 0.47;
    face
      .sweep(
        [
          [side * 0.13, 0.21, 0, 0.109],
          [side * 0.26, 0.384, -0.073, 0.082],
          [side * reach, 0.521, -0.129, 0.051],
          [side * (reach + 0.036), 0.697, -0.086, 0.024],
          [side * (reach + 0.014), 0.831, -0.023, 0.001],
        ],
        bark,
      )
      .sweep(
        [
          [side * 0.263, 0.366, -0.091, 0.067],
          [side * 0.229, 0.561, -0.108, 0.036],
          [side * 0.322, 0.732, -0.109, 0.002],
        ],
        heartwood,
      )
      .sweep(
        [
          [side * reach, 0.517, -0.123, 0.041],
          [side * 0.626, 0.571, -0.071, 0.026],
          [side * 0.726, 0.67, 0.038, 0.001],
        ],
        heartwood,
      );
    if (!hollow) {
      leaves(face, [side * 0.43, 0.548, -0.104], elder, 1.09, 12);
      leaves(face, [side * 0.243, 0.288, -0.13], elder, 1.36, 12);
      leaves(face, [side * 0.576, 0.526, 0.03], elder, 0.64);
    } else {
      face
        .sweep(
          [
            [side * 0.071, 0.15, 0.213, 0.064],
            [side * 0.181, 0.248, 0.203, 0.093],
            [side * 0.152, 0.511, 0.167, 0.001],
          ],
          bark,
        )
        .sweep(
          [
            [side * 0.104, -0.046, 0.269, 0.051],
            [side * 0.086, -0.119, 0.307, 0.041],
            [side * 0.076, -0.33, 0.298, 0.002],
          ],
          heartwood,
        );
    }
    if (elder)
      face.sweep(
        [
          [0, -0.006, 0.335, 0.054],
          [side * 0.126, -0.066, 0.351, 0.068],
          [side * 0.216, -0.151, 0.341, 0.043],
          [side * 0.289, -0.183, 0.293, 0.002],
        ],
        ivory,
      );
  }
  if (sage) {
    face.shard([0, 0.057, 0.289], [0.069, 0.338, 0.084], sap).cord(
      [
        [0.004, 0.18, 0.329],
        [-0.073, 0.279, 0.274],
        [0, 0.344, 0.188],
        [0.073, 0.286, 0.258],
        [0.022, 0.253, 0.286],
      ],
      0.018,
      dark,
    );
    for (const side of sides)
      face.shard(
        [side * 0.102, -0.079, 0.284],
        [0.084, 0.154, 0.045],
        sap,
        side * -0.21,
      );
  } else if (elder) {
    face.orb([0, 0.041, 0.303], [0.083, 0.121, 0.087], heartwood);
    for (let lock = -5; lock <= 5; lock++) {
      const across = lock * 0.042;
      face.sweep(
        [
          [across, -0.115, 0.251, 0.049],
          [across * 0.98, -0.202, 0.336, 0.063],
          [across * 0.754 + 0.029, -0.374, 0.384, 0.046],
          [
            across * 0.667 - 0.01,
            -0.509 + Math.abs(across) * 0.44,
            0.347,
            0.029,
          ],
          [across * 0.416, -0.673 + Math.abs(across), 0.411, 0.001],
        ],
        lock % 2 ? ivory : "#cdae82",
      );
    }
  }
  face.finish("HeartwoodMask");
  eyes.finish("ForestLight");
  for (const { side, suffix, thigh, shin, foot, arm, forearm, hand } of limbs) {
    trunk(thigh, 0.146, 0.342, bark, `ThighWood${suffix}`);
    trunk(shin, 0.152, 0.328, bark, `ShinWood${suffix}`);
    trunk(arm, sage ? 0.132 : 0.191, 0.339, bark, `ArmWood${suffix}`);
    trunk(forearm, sage ? 0.133 : 0.188, 0.351, bark, `Gauntlet${suffix}`);
    const roots = new Sculpt(foot),
      grip = new Sculpt(hand);
    for (const digit of [-1, 0, 1]) {
      roots.sweep(
        [
          [0, 0.091, 0, 0.086],
          [digit * 0.083, 0, 0.084, 0.076],
          [digit * 0.139, -0.044, 0.192, 0.053],
          [digit * 0.177, -0.078, 0.306 - Math.abs(digit) * 0.073, 0.001],
        ],
        digit ? bark : heartwood,
      );
      grip.sweep(
        [
          [digit * 0.059, 0.079, 0, 0.068],
          [digit * 0.081, -0.043, 0.051, 0.052],
          [digit * 0.065, -0.124, 0.121, 0.035],
          [digit * 0.054, -0.119, 0.17, 0.002],
        ],
        digit ? heartwood : sap,
      );
    }
    roots.finish(`RootToes${suffix}`);
    grip.finish(`WoodClaws${suffix}`);
    const growth = new Sculpt(arm).orb(
      [0, 0.048, 0],
      [0.206, 0.157, 0.208],
      moss,
    );
    leaves(growth, [side * 0.038, 0.097, 0.023], elder, sage ? 0.76 : 1.13, 11);
    if (hollow)
      for (let vine = 0; vine < 4; vine++) {
        growth.sweep(
          [
            [side * 0.084, 0.149, vine * 0.064 - 0.104, 0.072],
            [side * 0.174, -0.039, vine * 0.064 - 0.077, 0.057],
            [
              side * 0.184,
              -0.219 - (vine % 2) * 0.173,
              vine * 0.074 - 0.077,
              0.001,
            ],
          ],
          vine % 2 ? moss : "#a6bf32",
        );
      }
    growth.finish(`Bough${suffix}`);
  }
  return { root, clips: bipedClips(root, sage ? "ritual" : "slam") };
}
