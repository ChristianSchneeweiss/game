import { Group } from "three";
import { writeOriginalModel } from "./original-model-export";
import {
  Sculpt,
  animate,
  brass,
  bronze,
  ember,
  ink,
  joint,
  metal,
  stride,
  type Point,
} from "./miniature-sculpt";

const jade = "#679743";
const lime = "#9dbd57";
const olive = "#49652b";
const hide = "#673524";
const rust = "#a55223";
const bone = "#ffeba6";
const iron = "#575265";
const root = new Group();
root.name = "Goblin";
const hips = joint(root, "hips", [0, 0.54, 0]);
const chest = joint(hips, "chest", [0, 0.045, 0]);
const head = joint(chest, "head", [0, 0.38, 0.15]);
new Sculpt(hips)
  .loft(
    [
      [-0.167, 0.285, 0.203],
      [0.028, 0.222, 0.183],
      [0.108, 0.182, 0.141],
    ],
    hide,
    [0, 0, 0],
    0.048,
  )
  .loft(
    [
      [-0.021, 0.254, 0.196],
      [0.074, 0.234, 0.182],
    ],
    "#321d1c",
  )
  .shard([0, -0.093, 0.191], [0.138, 0.182, 0.029], "#ba2e1b")
  .shard([0, 0.011, 0.225], [0.078, 0.081, 0.029], brass)
  .finish("Satchel");
new Sculpt(chest)
  .loft(
    [
      [0, 0.21, 0.168],
      [0.147, 0.202, 0.175, -0.018],
      [0.32, 0.299, 0.219, -0.045],
      [0.434, 0.251, 0.199, -0.044],
      [0.51, 0.129, 0.15, -0.048],
    ],
    jade,
  )
  .cord(
    [
      [-0.21, 0.073, 0.072],
      [-0.085, 0.143, 0.162],
      [0.089, 0.265, 0.166],
      [0.212, 0.429, 0.059],
      [0.159, 0.45, -0.18],
      [-0.08, 0.22, -0.198],
      [-0.215, 0.08, -0.057],
    ],
    0.048,
    hide,
  )
  .orb([-0.015, 0.192, 0.21], [0.057, 0.057, 0.021], brass)
  .finish("Harness");
const face = new Sculpt(head)
  .loft(
    [
      [-0.031, 0.057, 0.052, 0.065],
      [0.041, 0.197, 0.186, 0.044],
      [0.141, 0.257, 0.223, 0.014],
      [0.269, 0.298, 0.237],
      [0.386, 0.266, 0.216, -0.017],
      [0.474, 0.182, 0.149, -0.036],
      [0.5, 0.018, 0.042, -0.036],
    ],
    jade,
  )
  .orb([0, 0.049, 0.156], [0.195, 0.101, 0.131], olive)
  .orb([0, 0.099, 0.237], [0.19, 0.069, 0.067], "#321419")
  .orb([0, 0.153, 0.218], [0.182, 0.061, 0.108], lime)
  .orb([0, 0.048, 0.208], [0.161, 0.062, 0.094], jade)
  .loft(
    [
      [0.146, 0.024, 0.052, 0.35],
      [0.19, 0.081, 0.102, 0.289],
      [0.246, 0.059, 0.07, 0.24],
      [0.34, 0.028, 0.029, 0.211],
    ],
    lime,
  )
  .cord(
    [
      [-0.061, 0.17, 0.329],
      [-0.05, 0.118, 0.353],
      [0, 0.099, 0.361],
      [0.05, 0.118, 0.353],
      [0.061, 0.17, 0.329],
    ],
    0.011,
    brass,
  );
const eyes = new Sculpt(head, ember);
for (const side of [-1, 1]) {
  const across = (width: number) => side * width;
  face
    .orb(
      [across(0.127), 0.257, 0.198],
      [0.112, 0.073, 0.061],
      ink,
      across(0.32),
    )
    .orb(
      [across(0.123), 0.321, 0.219],
      [0.143, 0.052, 0.065],
      olive,
      across(0.41),
    )
    .orb(
      [across(0.19), 0.188, 0.175],
      [0.097, 0.043, 0.054],
      lime,
      across(0.55),
    )
    .orb([across(0.05), 0.177, 0.363], [0.02, 0.013, 0.01], ink)
    .loft(
      [
        [0.047, 0.036, 0.03, -0.032],
        [0.093, 0.035, 0.026],
        [0.19, 0.002, 0.001, 0.018],
      ],
      bone,
      [across(0.126), 0, 0.291],
    )
    .shard([across(0.066), 0.108, 0.304], [0.021, 0.042, 0.021], bone)
    .cord(
      [
        [across(0.208), 0.35, 0.067],
        [across(0.359), 0.371, 0.016],
        [across(0.529), 0.432, -0.046],
      ],
      0.028,
      lime,
    );
  eyes.orb(
    [across(0.121), 0.255, 0.249],
    [0.069, 0.036, 0.022],
    bone,
    across(0.33),
  );
  for (const inner of [false, true]) {
    face.fabric(
      (distance, height) => {
        const progress = inner ? distance * 0.77 : distance;
        const width = (height - 0.5) * (inner ? 0.143 : 0.263) * (1 - progress);
        return [
          across((inner ? 0.25 : 0.212) + progress * 0.355),
          0.23 + progress * 0.22 + width,
          0.082 -
            0.135 * progress +
            (inner ? 0.012 : 0) -
            0.048 * Math.sin(height * Math.PI) * (1 - progress),
        ];
      },
      inner ? "#ce7652" : jade,
      4,
    );
  }
}
for (let index = 0; index < 6; index++) {
  face.shard(
    [0, 0.487 - index * 0.014, 0.115 - index * 0.068],
    [0.067, 0.163 + index * 0.007, 0.095],
    index % 2 ? "#b7341d" : "#e96b25",
    0.11,
  );
}
face
  .cord(
    [
      [0.36, 0.286, 0.017],
      [0.383, 0.222, 0.063],
      [0.34, 0.18, 0.08],
      [0.303, 0.231, 0.068],
      [0.33, 0.29, 0.018],
    ],
    0.014,
    brass,
  )
  .finish("Grin");
eyes.finish("EmberGaze");

for (const side of [-1, 1]) {
  const suffix = side < 0 ? "Right" : "Left";
  const thigh = joint(hips, `thigh${suffix}`, [side * 0.136, -0.058, 0]);
  thigh.rotation.set(-0.49, side * 0.32, side * 0.25);
  const shin = joint(thigh, `shin${suffix}`, [0, -0.237, 0]);
  shin.rotation.x = 0.79;
  new Sculpt(thigh)
    .orb([0, -0.14, 0], [0.111, 0.18, 0.124], olive)
    .finish(`Haunch${suffix}`);
  const foot = new Sculpt(shin)
    .loft(
      [
        [-0.205, 0.076, 0.079],
        [-0.12, 0.101, 0.098],
        [-0.051, 0.106, 0.104],
        [0.01, 0.1, 0.09],
      ],
      hide,
    )
    .loft(
      [
        [-0.084, 0.109, 0.111],
        [-0.049, 0.11, 0.11],
      ],
      rust,
    )
    .orb([0, -0.211, 0.05], [0.12, 0.076, 0.155], jade)
    .shard([0, -0.021, 0.103], [0.09, 0.109, 0.043], iron);
  for (const digit of [-1, 0, 1])
    foot.shard([digit * 0.062, -0.219, 0.19], [0.039, 0.042, 0.077], bone);
  foot.finish(`Claws${suffix}`);
  const arm = joint(chest, `arm${suffix}`, [side * 0.252, 0.32, -0.037]);
  arm.rotation.set(0.28, 0, side * 0.47);
  const forearm = joint(arm, `forearm${suffix}`, [0, -0.271, 0]);
  forearm.rotation.x = -1.087;
  new Sculpt(arm)
    .orb([0, -0.106, 0], [0.12, 0.218, 0.124], jade)
    .loft(
      [
        [-0.199, 0.119, 0.129],
        [-0.132, 0.13, 0.136],
      ],
      hide,
    )
    .finish(`Bicep${suffix}`);
  if (side > 0) {
    new Sculpt(arm, metal)
      .loft(
        [
          [-0.104, 0.178, 0.19],
          [0.02, 0.18, 0.188],
          [0.117, 0.132, 0.145],
          [0.151, 0.01, 0.014],
        ],
        iron,
      )
      .loft(
        [
          [-0.109, 0.183, 0.195],
          [-0.079, 0.184, 0.196],
        ],
        bronze,
      )
      .shard([0.038, 0.142, 0], [0.066, 0.143, 0.067], bone, -0.26)
      .shard([0.15, 0.08, 0], [0.06, 0.126, 0.059], bone, -0.76)
      .orb([0, -0.003, 0.191], [0.037, 0.037, 0.014], brass)
      .finish("ScavengedPlate");
  }
  const hand = new Sculpt(forearm)
    .orb([0, -0.111, 0], [0.101, 0.196, 0.11], jade)
    .loft(
      [
        [-0.22, 0.092, 0.097],
        [-0.12, 0.11, 0.119],
      ],
      hide,
    )
    .loft(
      [
        [-0.176, 0.109, 0.118],
        [-0.149, 0.113, 0.12],
      ],
      bronze,
    )
    .orb([0, -0.301, 0], [0.102, 0.119, 0.115], olive);
  for (const digit of [-1, 0, 1]) {
    hand.orb([digit * 0.049, -0.33, 0.079], [0.028, 0.086, 0.04], lime);
  }
  hand.finish(`Fist${suffix}`);
}
const rest: Point = [0, 0, 0];
await writeOriginalModel("Goblin.glb", root, [
  animate(root, "Idle", [0, 0.46, 1.1, 1.68, 2.2], {
    chest: [rest, [-0.12, 0.09, 0], [0.04, 0, 0], [-0.069, -0.08, 0], rest],
    head: [
      rest,
      [0.05, 0.088, 0],
      [0, -0.27, 0.095],
      [0.11, -0.17, 0.04],
      rest,
    ],
    armLeft: [rest, [0, 0, 0.107], rest, [0, 0, 0.13], rest],
    forearmRight: [rest, [-0.17, 0, 0], rest, [-0.06, 0, 0], rest],
  }),
  stride(root),
  animate(
    root,
    "Attack",
    [0, 0.29, 0.45, 0.59, 1],
    {
      chest: [rest, [-0.34, -0.8, 0], [0.36, 0.53, 0], [0.42, 0.71, 0], rest],
      armRight: [
        rest,
        [-0.52, 0, -0.81],
        [-1.59, 0, 0.21],
        [-1.28, -0.4, 0.86],
        rest,
      ],
      forearmRight: [rest, [-0.25, 0, 0], [1.02, 0, 0], [0.73, 0, 0], rest],
      armLeft: [rest, [-0.47, 0, 0.25], [0.83, 0, 0.67], [0.56, 0, 0.3], rest],
    },
    [rest, [0, -0.08, -0.08], [0, 0.09, 0.32], [0, -0.08, 0.24], rest],
  ),
  animate(root, "Cast", [0, 0.28, 0.45, 1], {
    chest: [rest, [-0.35, 0, 0], [0.24, 0, 0], rest],
    armRight: [rest, [-1.82, 0, -0.81], [-1.51, 0, 0.21], rest],
    armLeft: [rest, [-1.82, 0, 0.81], [-1.51, 0, -0.21], rest],
  }),
  animate(root, "Hit", [0, 0.13, 0.41], {
    chest: [rest, [-0.57, 0.4, -0.28], rest],
    head: [rest, [-0.39, 0.29, 0.3], rest],
  }),
  animate(
    root,
    "Death",
    [0, 0.2, 0.49, 0.67],
    {
      hips: [rest, [-0.31, 0.3, 0.21], [-1.8, 0, -0.08], [-1.69, 0, 0]],
      armRight: [rest, [0.1, 0, -0.71], [0, 0, -0.88], [0, 0, -0.56]],
      armLeft: [rest, [0.1, 0, 0.53], [0, 0, 0.67], [0, 0, 0.41]],
    },
    [rest, [0, 0.03, 0], [0, -0.36, 0], [0, -0.31, 0]],
  ),
]);
