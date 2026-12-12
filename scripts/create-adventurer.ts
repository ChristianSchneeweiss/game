import { writeFile } from "node:fs/promises";
import { Group } from "three";
import { exportGlb } from "./original-model-export";
import {
  Sculpt,
  animate,
  brass,
  bronze,
  frost,
  ink,
  joint,
  metal,
  steel,
  stride,
  type Point,
} from "./miniature-sculpt";

const pearl = "#fff1bd";
const white = "#ffffff";
const leather = "#592d23";
const indigo = "#203461";
const root = new Group();
root.name = "Wayfarer";
const hips = joint(root, "hips", [0, 0.96, 0]);
const chest = joint(hips, "chest", [0, 0.13, 0]);
const hood = joint(chest, "hood", [0, 0.5, 0.015]);
const mantle = joint(chest, "mantle", [0, 0.4, -0.13]);

new Sculpt(hips)
  .loft(
    [
      [-0.3, 0.32, 0.22],
      [-0.06, 0.25, 0.177],
      [0.1, 0.2, 0.16],
    ],
    indigo,
    [0, 0, 0],
    0.045,
  )
  .loft(
    [
      [0, 0.265, 0.194],
      [0.11, 0.245, 0.18],
    ],
    leather,
  )
  .orb([0.24, 0.005, 0.1], [0.08, 0.11, 0.08], leather)
  .finish("Doublet");
new Sculpt(hips, metal)
  .loft(
    [
      [-0.29, 0.326, 0.226],
      [-0.27, 0.321, 0.223],
    ],
    brass,
  )
  .loft(
    [
      [-0.005, 0.268, 0.198],
      [0.011, 0.267, 0.198],
    ],
    bronze,
  )
  .loft(
    [
      [0.093, 0.251, 0.184],
      [0.11, 0.25, 0.185],
    ],
    brass,
  )
  .shard([0, 0.05, 0.194], [0.102, 0.082, 0.025], brass)
  .shard([0, 0.05, 0.215], [0.054, 0.045, 0.018], ink)
  .orb([0.24, 0.023, 0.182], [0.019, 0.019, 0.012], brass)
  .finish("Buckle");
new Sculpt(chest, metal)
  .loft(
    [
      [-0.06, 0.209, 0.163],
      [0.11, 0.23, 0.16],
      [0.29, 0.311, 0.208],
      [0.4, 0.32, 0.175],
      [0.5, 0.11, 0.105],
    ],
    white,
  )
  .finish("Knight_Body");
const inlay = new Sculpt(chest, metal);
for (const side of [-1, 1]) {
  for (const height of [0.09, 0.17, 0.25]) {
    inlay.cord(
      [
        [0, height - 0.051, 0.153 + height * 0.19],
        [side * 0.13, height + 0.01, 0.144 + height * 0.15],
        [side * 0.247, height + 0.12, 0.097],
      ],
      0.01,
      brass,
    );
  }
}
inlay
  .shard([0, 0.312, 0.246], [0.086, 0.11, 0.036], brass)
  .shard([0, 0.312, 0.27], [0.051, 0.081, 0.017], ink)
  .finish("Gorget");
new Sculpt(chest, frost)
  .shard([0, 0.312, 0.288], [0.028, 0.053, 0.018], white)
  .finish("Heartstone");
new Sculpt(chest)
  .loft(
    [
      [0.31, 0.245, 0.221],
      [0.4, 0.34, 0.239],
      [0.495, 0.27, 0.21],
      [0.557, 0.19, 0.158],
    ],
    "#d1baba",
  )
  .cord(
    [
      [-0.3, 0.46, 0.106],
      [-0.18, 0.43, 0.213],
      [0, 0.39, 0.238],
      [0.27, 0.47, 0.15],
    ],
    0.027,
    white,
  )
  .finish("Scarf");

function fold(across: number, along: number): Point {
  const edge = across * 2 - 1;
  const flare = 1 - along;
  return [
    edge * (0.28 + flare * 0.28) + 0.145 * flare ** 2,
    -flare * (1.33 - edge ** 2 * 0.18 + 0.045 * Math.cos(edge * 9)),
    -0.095 -
      0.42 * flare ** 1.75 +
      0.15 * edge ** 2 +
      0.055 * Math.cos(edge * 15),
  ];
}
new Sculpt(mantle).fabric(fold, white, 15).finish("Knight_Cape");
const hem = new Sculpt(mantle);
for (const edge of [0.025, 0.975]) {
  hem.cord(
    Array.from({ length: 10 }, (_, index) => fold(edge, index / 9)),
    0.013,
    brass,
  );
}
for (const row of [0.023, 0.067]) {
  hem.cord(
    Array.from({ length: 29 }, (_, index) => fold(index / 28, row)),
    0.01,
    brass,
  );
}
hem
  .cord(
    [
      [0, -0.16, -0.2],
      [0.16, -0.38, -0.225],
      [0.025, -0.66, -0.3],
      [-0.13, -0.38, -0.225],
      [0, -0.16, -0.2],
    ],
    0.014,
    brass,
  )
  .shard([0.012, -0.39, -0.198], [0.085, 0.17, 0.042], brass)
  .finish("EmbroideredHem");

new Sculpt(hood)
  .loft(
    [
      [-0.052, 0.241, 0.207, -0.028],
      [0.11, 0.224, 0.216, -0.042],
      [0.26, 0.22, 0.23, -0.05],
      [0.364, 0.175, 0.192, -0.073],
      [0.414, 0.117, 0.147, -0.11],
      [0.45, 0.004, 0.005, -0.208],
    ],
    indigo,
    [0, 0, 0],
    0.026,
  )
  .orb([0, 0.167, 0.12], [0.18, 0.185, 0.124], "#070b19")
  .finish("Cowl");
const rim = new Sculpt(hood);
const eyes = new Sculpt(hood, frost);
const mask = new Sculpt(hood, metal);
for (const side of [-1, 1]) {
  const seam: Point[] = [
    [0, 0.322, 0.242],
    [0.111 * side, 0.303, 0.212],
    [0.183 * side, 0.225, 0.168],
    [0.196 * side, 0.1, 0.153],
    [0.222 * side, 0.002, 0.141],
  ];
  rim
    .cord(seam, 0.043, indigo)
    .cord(
      seam.map(([across, up, forward]) => [across, up, forward + 0.039]),
      0.012,
      brass,
    )
    .cord(
      [
        [0, 0.355, 0.228],
        [0.12 * side, 0.37, 0.081],
        [0.15 * side, 0.324, -0.155],
        [0.03 * side, 0.164, -0.266],
      ],
      0.01,
      bronze,
    );
  eyes.orb(
    [0.073 * side, 0.178, 0.233],
    [0.046, 0.018, 0.013],
    white,
    0.27 * side,
  );
  mask
    .shard(
      [side * 0.097, 0.09, 0.226],
      [0.103, 0.064, 0.031],
      steel,
      0.41 * side,
    )
    .shard(
      [side * 0.194, 0.238, 0.131],
      [0.041, 0.173, 0.048],
      brass,
      -0.46 * side,
    );
}
rim
  .shard([0, 0.32, 0.286], [0.053, 0.079, 0.023], brass)
  .shard([0, 0.32, 0.309], [0.024, 0.042, 0.009], pearl)
  .finish("Diadem");
eyes.finish("Starlight");
mask
  .shard([0, 0.091, 0.248], [0.062, 0.119, 0.028], brass)
  .finish("Knight_Helmet");

for (const side of [-1, 1]) {
  const suffix = side < 0 ? "Right" : "Left";
  const thigh = joint(hips, `thigh${suffix}`, [0.139 * side, -0.039, 0]);
  thigh.rotation.set(-side * 0.092, side * 0.19, side * 0.105);
  const shin = joint(thigh, `shin${suffix}`, [0, -0.435, 0]);
  new Sculpt(thigh)
    .orb([0, -0.22, 0], [0.128, 0.29, 0.131], ink)
    .finish(`Trousers${suffix}`);
  new Sculpt(shin)
    .loft(
      [
        [-0.46, 0.123, 0.196, 0.066],
        [-0.421, 0.127, 0.2, 0.072],
        [-0.362, 0.12, 0.179, 0.054],
        [-0.287, 0.098, 0.113],
        [-0.096, 0.125, 0.122],
        [0, 0.112, 0.109],
      ],
      leather,
    )
    .orb([0, -0.449, 0.068], [0.13, 0.032, 0.211], ink)
    .finish(`Boot${suffix}`);
  new Sculpt(shin, metal)
    .loft(
      [
        [-0.302, 0.102, 0.118],
        [-0.12, 0.132, 0.129],
        [-0.05, 0.131, 0.12],
      ],
      white,
    )
    .shard([0, -0.005, 0.113], [0.129, 0.139, 0.055], white)
    .orb([0, -0.412, 0.186], [0.122, 0.059, 0.095], white)
    .finish(`Knight_Leg${suffix}`);
  new Sculpt(shin, metal)
    .loft(
      [
        [-0.331, 0.111, 0.135, 0.012],
        [-0.299, 0.109, 0.127, 0.005],
      ],
      brass,
    )
    .loft(
      [
        [-0.097, 0.137, 0.133],
        [-0.073, 0.137, 0.129],
      ],
      brass,
    )
    .shard([0, -0.008, 0.17], [0.046, 0.097, 0.015], brass)
    .finish(`Spurs${suffix}`);
  const arm = joint(chest, `arm${suffix}`, [side * 0.316, 0.334, 0]);
  arm.rotation.set(0.13, 0, side * 0.214);
  const elbow = joint(arm, `elbow${suffix}`, [0, -0.32, 0]);
  elbow.rotation.x = side < 0 ? -0.8 : -0.38;
  const hand = joint(
    elbow,
    side < 0 ? "handslotr" : "handslotl",
    [0, -0.321, 0],
  );
  hand.rotation.set(
    -elbow.rotation.x - arm.rotation.x,
    0,
    -arm.rotation.z * 0.55,
  );
  new Sculpt(arm)
    .orb([0, -0.16, 0], [0.112, 0.25, 0.114], ink)
    .finish(`Sleeve${suffix}`);
  const plate = new Sculpt(arm, metal);
  for (const tier of [0, 1, 2]) {
    const offset: Point = [0, -tier * 0.087, 0];
    const radius = 0.179 - tier * 0.021;
    plate
      .loft(
        [
          [-0.068, radius, radius],
          [-0.005, radius * 0.95, radius * 0.94],
          [0.086, radius * 0.57, radius * 0.54],
          [0.115, 0.014, 0.012],
        ],
        steel,
        offset,
      )
      .loft(
        [
          [-0.076, radius + 0.004, radius + 0.004],
          [-0.05, radius + 0.002, radius + 0.002],
        ],
        brass,
        offset,
      );
  }
  plate
    .shard([0, -0.054, 0.181], [0.059, 0.09, 0.024], brass)
    .shard([0, -0.052, 0.204], [0.031, 0.054, 0.009], pearl)
    .finish(`Pauldron${suffix}`);
  new Sculpt(elbow, metal)
    .loft(
      [
        [-0.277, 0.077, 0.078],
        [-0.182, 0.084, 0.092],
        [-0.074, 0.124, 0.129],
        [0.031, 0.108, 0.11],
        [0.095, 0.018, 0.018],
      ],
      white,
    )
    .finish(`Knight_Arm${suffix}`);
  new Sculpt(elbow, metal)
    .loft(
      [
        [-0.281, 0.086, 0.085],
        [-0.246, 0.083, 0.09],
      ],
      brass,
    )
    .loft(
      [
        [-0.086, 0.126, 0.129],
        [-0.06, 0.131, 0.134],
      ],
      brass,
    )
    .shard([0, -0.15, 0.11], [0.045, 0.091, 0.023], brass)
    .finish(`Bracer${suffix}`);
  const grip = new Sculpt(hand).orb(
    [0.02 * side, 0, 0],
    [0.079, 0.1, 0.082],
    leather,
  );
  for (const finger of [-1, 0, 1])
    grip.orb([0, finger * 0.046, 0.046], [0.076, 0.025, 0.048], "#804832");
  grip
    .orb(
      [-side * 0.059, 0.055, 0.041],
      [0.038, 0.06, 0.04],
      leather,
      side * 0.8,
    )
    .finish(`Glove${suffix}`);
  if (side > 0) {
    new Sculpt(elbow, metal)
      .shard([0.12, -0.16, 0.06], [0.074, 0.31, 0.22], white)
      .shard([0.195, -0.16, 0.06], [0.021, 0.188, 0.117], pearl)
      .finish("Badge_Shield");
  } else {
    const blade = new Sculpt(hand, metal)
      .loft(
        [
          [-0.22, 0.025, 0.025],
          [0.155, 0.025, 0.025],
        ],
        leather,
      )
      .shard([0, -0.19, 0], [0.051, 0.064, 0.051], brass)
      .shard([0, 0.144, 0], [0.22, 0.056, 0.065], brass)
      .loft(
        [
          [0.16, 0.076, 0.021],
          [0.25, 0.091, 0.032],
          [0.86, 0.063, 0.023],
          [1.045, 0.001, 0.001],
        ],
        "#dfeaff",
      )
      .shard([0, 0.42, 0.031], [0.022, 0.32, 0.007], steel)
      .finish("1H_Sword");
    blade.geometry.rotateZ(-Math.PI / 2);
    blade.rotation.z = Math.PI / 2;
  }
}

const rest: Point = [0, 0, 0];
const times = [0, 0.27, 0.45, 0.63, 1];
const animations = [
  animate(root, "Idle", [0, 1.04, 2.2, 3.28, 4.4], {
    chest: [rest, [-0.045, 0.035, 0], rest, [-0.038, -0.03, 0], rest],
    hood: [
      rest,
      [0.04, -0.12, -0.025],
      [0.02, -0.085, 0],
      [0.045, 0.074, 0],
      rest,
    ],
    mantle: [
      rest,
      [0.11, -0.09, 0.04],
      [0.06, 0, -0.04],
      [0.137, 0.11, -0.012],
      rest,
    ],
    elbowRight: [rest, [-0.07, 0, 0], rest, [-0.047, 0, 0], rest],
  }),
  stride(root),
  animate(
    root,
    "1H_Melee_Attack_Slice_Diagonal",
    times,
    {
      chest: [
        rest,
        [-0.19, -0.83, -0.06],
        [0.19, 0.65, 0.14],
        [0.27, 0.76, 0.19],
        rest,
      ],
      armRight: [
        rest,
        [-1.62, 0, -0.93],
        [-1.37, -0.15, 0.62],
        [-0.78, -0.55, 0.9],
        rest,
      ],
      handslotr: [
        rest,
        [-0.66, 0, 0],
        [1.54, 0, -0.52],
        [1.72, 0, -0.65],
        rest,
      ],
      armLeft: [rest, [-0.71, 0, 0.41], [0.72, 0, 0.37], [0.56, 0, 0.42], rest],
      mantle: [rest, [0.15, 0.52, 0], [0.44, -0.4, 0], [0.24, -0.55, 0], rest],
    },
    [rest, [0, -0.04, -0.06], [0, -0.045, 0.2], [0, -0.06, 0.16], rest],
  ),
  animate(root, "Spellcast_Shoot", times, {
    chest: [rest, [-0.19, 0.49, 0], [0.2, -0.31, 0], [0.11, -0.4, 0], rest],
    armLeft: [
      rest,
      [-0.62, 0, 0.94],
      [-1.52, 0.25, -0.2],
      [-1.44, 0.22, -0.14],
      rest,
    ],
    armRight: [rest, [-0.74, 0, -0.35], [0.03, 0, -0.29], [0, 0, -0.18], rest],
    mantle: [rest, [0.14, 0.5, 0], [0.69, -0.13, 0], [0.5, 0.2, 0], rest],
  }),
  animate(root, "Spellcast_Raise", times, {
    armRight: [
      rest,
      [-0.79, 0, -0.49],
      [-1.99, 0, -0.52],
      [-1.74, 0, -0.5],
      rest,
    ],
    handslotr: [rest, [0.76, 0, 0.39], [1.94, 0, 0.4], [1.63, 0, 0.34], rest],
    armLeft: [rest, [-0.7, 0, 0.08], [-1.78, 0, 0.67], [-1.62, 0, 0.79], rest],
    hood: [rest, [-0.12, 0, 0], [-0.48, 0, 0], [-0.37, 0, 0], rest],
  }),
  animate(root, "Hit_A", [0, 0.11, 0.23, 0.43], {
    chest: [rest, [-0.46, 0.22, -0.11], [-0.24, 0.12, 0], rest],
    hood: [rest, [-0.21, 0, 0.16], [0.12, 0, 0.08], rest],
    armLeft: [rest, [0.26, 0, 0.59], [0.21, 0, 0.2], rest],
  }),
  animate(
    root,
    "Death_A",
    [0, 0.17, 0.51, 0.69],
    {
      hips: [rest, [-0.23, 0.11, 0], [-1.62, 0, -0.09], [-1.55, 0, 0]],
      armRight: [rest, [-0.32, 0, -0.6], [0.12, 0, -1.11], [0.02, 0, -0.98]],
      handslotr: [rest, [0, 0, 0.13], [0.38, 0, -0.47], [0.45, 0, -0.59]],
      mantle: [rest, [0.16, 0, 0], [-0.51, 0, 0], [-0.39, 0, 0]],
    },
    [rest, [0, -0.09, 0], [0, -0.69, 0], [0, -0.65, 0]],
  ),
];
const bytes = await exportGlb(root, animations);
await writeFile(
  new URL(
    "../apps/client/public/models/battle-v2/adventurer.glb",
    import.meta.url,
  ),
  bytes,
);
console.log(
  `Created adventurer.glb with ${animations.length} animations in ${bytes.length} bytes.`,
);
