import { Group, type Object3D } from "three";
import {
  Sculpt,
  animate,
  brass,
  bronze,
  ink,
  joint,
  metal,
  stride,
  type Point,
} from "../miniature-sculpt";

export const rest: Point = [0, 0, 0];
export const sides = [-1, 1] as const;
export const ivory = "#ffe5aa";
export const leather = "#67372c";

export function biped(name: string, breadth = 0.34, reach = 1) {
  const root = new Group();
  root.name = name;
  const hips = joint(root, "hips", [0, 0.745, 0]);
  const chest = joint(hips, "chest", [0, 0.06, 0]);
  const head = joint(chest, "head", [0, 0.69, 0.075]);
  const limbs = sides.map((side) => {
    const suffix = side < 0 ? "Right" : "Left";
    const thigh = joint(hips, `thigh${suffix}`, [side * breadth * 0.46, 0, 0]);
    thigh.rotation.set(-0.2, -side * 0.16, side * 0.15);
    const shin = joint(thigh, `shin${suffix}`, [0, -0.34, 0]);
    shin.rotation.set(0.39, 0, -side * 0.12);
    const foot = joint(shin, `foot${suffix}`, [0, -0.32, 0]);
    foot.rotation.x = -0.19;
    const arm = joint(chest, `arm${suffix}`, [side * breadth, 0.482, 0]);
    arm.rotation.set(0.08, 0, side * 0.29);
    arm.scale.setScalar(reach);
    const forearm = joint(arm, `forearm${suffix}`, [0, -0.34, 0]);
    forearm.rotation.x = -0.68;
    const hand = joint(forearm, `hand${suffix}`, [0, -0.35, 0]);
    hand.rotation.set(0.72, 0, -side * 0.23);
    return { side, suffix, thigh, shin, foot, arm, forearm, hand };
  });
  return { root, hips, chest, head, limbs };
}

export function bipedClips(
  root: Group,
  style: "slash" | "claw" | "thrust" | "ritual" | "slam",
) {
  const heavy = style === "slam";
  const swipe = style === "claw" || heavy;
  const thrust = style === "thrust";
  const regal = style === "ritual";
  const tempo = heavy ? 1.6 : regal ? 1.35 : swipe ? 0.89 : 1;
  return [
    animate(
      root,
      "Idle",
      [0, 0.65, 1.18, 1.8, 2.6].map((time) => time * tempo),
      {
        chest: [
          rest,
          [-0.06, 0.07, 0],
          [-0.03, 0.047, -0.023],
          [0.043, -0.056, 0],
          rest,
        ],
        head: [
          rest,
          [0.012, -0.16, 0.04],
          [0.06, -0.12, 0.033],
          [0.036, 0.14, -0.03],
          rest,
        ],
        armRight: [rest, [0.07, 0, -0.04], rest, [-0.056, 0, 0.04], rest],
        forearmLeft: [rest, [0.05, 0, 0], [-0.12, 0, 0], [-0.05, 0, 0], rest],
      },
    ),
    stride(root),
    animate(
      root,
      "Attack",
      [0, 0.24, 0.45, 0.59, 1],
      {
        chest: [
          rest,
          [-0.28, -0.56, -0.09],
          [0.27, 0.53, 0.05],
          [0.31, 0.61, 0.09],
          rest,
        ],
        head: [
          rest,
          [0.13, 0.32, 0],
          [-0.08, -0.32, 0],
          [-0.08, -0.36, 0],
          rest,
        ],
        armRight: [
          rest,
          [thrust ? 0.45 : -1.65, 0, -0.65],
          [-1.42, 0.08, 0.15],
          [-1.21, -0.17, 0.65],
          rest,
        ],
        forearmRight: [rest, [-0.42, 0, 0], [0.57, 0, 0], [0.48, 0, 0], rest],
        handRight: [
          rest,
          [thrust ? 1.3 : 0.12, 0, -0.45],
          [thrust ? 2.25 : 1.77, 0, 0.26],
          [1.75, 0, 0.48],
          rest,
        ],
        armLeft: [
          rest,
          [heavy ? -1.8 : -0.3, 0, 0.59],
          [heavy ? -1.37 : 0.62, 0, 0.26],
          [heavy ? -1.18 : 0.56, 0, 0.19],
          rest,
        ],
        thighRight: [rest, [0.14, 0, 0], [-0.56, 0, 0], [-0.46, 0, 0], rest],
        shinRight: [rest, [0.1, 0, 0], [0.33, 0, 0], [0.35, 0, 0], rest],
      },
      [rest, [0, -0.05, -0.11], [0, 0.038, 0.31], [0, -0.064, 0.27], rest],
    ),
    animate(root, "Cast", [0, 0.22, 0.45, 0.61, 1], {
      chest: [rest, [-0.23, -0.23, 0], [0.17, 0.14, 0], [0.12, 0.13, 0], rest],
      head: [rest, [-0.25, 0.05, 0], [-0.11, -0.14, 0], rest, rest],
      armRight: [
        rest,
        [-0.83, 0, -0.34],
        [regal ? -0.98 : -1.44, 0, -0.27],
        [-0.92, 0, -0.21],
        rest,
      ],
      handRight: [rest, [0.92, 0, 0], [1.52, 0, 0], [1.15, 0, 0], rest],
      armLeft: [
        rest,
        [-1.8, 0, 0.87],
        [-1.57, 0, -0.36],
        [-1.25, 0, -0.23],
        rest,
      ],
      forearmLeft: [rest, [-0.42, 0, 0], [0.69, 0, 0], [0.54, 0, 0], rest],
    }),
    animate(root, "Hit", [0, 0.09, 0.2, 0.4], {
      chest: [rest, [-0.37, 0.19, -0.17], [-0.17, 0.1, -0.12], rest],
      head: [rest, [-0.28, -0.12, 0.28], [0.13, 0.11, 0], rest],
      armLeft: [rest, [0.32, 0, 0.49], [0.18, 0, 0.23], rest],
    }),
    animate(
      root,
      "Death",
      [0, 0.18, 0.43, 0.56, 0.65],
      {
        hips: [
          rest,
          [-0.34, 0, 0.19],
          [-1.48, 0.11, 0],
          [-1.69, 0, 0],
          [-1.56, 0, 0],
        ],
        chest: [rest, [0.27, 0.19, 0], [-0.13, 0, 0], rest, rest],
        head: [
          rest,
          [0.28, 0, 0],
          [-0.16, 0, 0],
          [0.11, 0.41, 0],
          [0, 0.45, 0],
        ],
        armLeft: [
          rest,
          [0.07, 0, 0.18],
          [0, 0, 0.69],
          [0, 0, 0.89],
          [0, 0, 0.82],
        ],
        armRight: [
          rest,
          [0.16, 0, -0.28],
          [0, 0, -0.72],
          [0, 0, -0.98],
          [0, 0, -0.89],
        ],
        forearmRight: [rest, rest, [0.5, 0, 0], [0.68, 0, 0], [0.68, 0, 0]],
        handRight: [rest, rest, [0, 0, -1.2], [0, 0, -1.58], [0, 0, -1.58]],
      },
      [rest, [0, -0.09, 0], [0, -0.37, 0], [0, -0.45, 0], [0, -0.41, 0]],
    ),
  ];
}

export function mantle(
  chest: Object3D,
  shade: string,
  trim: string,
  length = 1.04,
) {
  const folds = (across: number, along: number): Point => {
    const ripple = Math.cos(across * Math.PI * 12);
    return [
      (across - 0.5) * (0.57 + along * 0.49),
      0.54 - along * (length + ripple * 0.042 - 0.32 * (across - 0.5) ** 2),
      -0.15 -
        along * along * 0.32 -
        ripple * 0.048 +
        Math.abs(across - 0.5) * 0.09,
    ];
  };
  new Sculpt(chest)
    .fabric(folds, shade)
    .fabric(
      (across, along) => {
        const point = folds(across, 0.91 + along * 0.039);
        point[2] -= 0.008;
        return point;
      },
      trim,
      2,
    )
    .finish("Mantle");
}

export function pauldron(
  arm: Object3D,
  side: number,
  color: string,
  edge = brass,
) {
  const guard = new Sculpt(arm, metal);
  for (const layer of [0, 1, 2]) {
    const drop = layer * 0.078;
    const radius = 0.217 - layer * 0.022;
    guard
      .loft(
        [
          [-0.053, radius, radius],
          [0.026, radius * 0.94, radius * 0.93],
          [0.118, radius * 0.61, radius * 0.61],
          [0.16, 0.001, 0.001],
        ],
        color,
        [side * drop * 0.35, -drop, 0],
      )
      .loft(
        [
          [-0.06, radius + 0.006, radius + 0.006],
          [-0.032, radius + 0.004, radius + 0.004],
        ],
        edge,
        [side * drop * 0.35, -drop, 0],
      );
  }
  guard
    .shard([0, 0.017, 0.209], [0.055, 0.088, 0.022], edge)
    .orb([0, 0.018, 0.228], [0.026, 0.034, 0.013], ink)
    .finish(`Pauldron${arm.name}`);
}

export function belt(hips: Object3D, width: number, sash: string) {
  new Sculpt(hips)
    .loft(
      [
        [-0.225, width * 1.27, 0.246],
        [-0.08, width, 0.209],
        [0.07, width * 0.93, 0.19],
      ],
      sash,
      rest,
      0.062,
    )
    .loft(
      [
        [-0.044, width + 0.014, 0.228],
        [0.055, width + 0.006, 0.21],
      ],
      leather,
    )
    .shard([0, -0.166, 0.24], [0.148, 0.25, 0.034], sash)
    .shard([0, -0.017, 0.262], [0.099, 0.077, 0.032], brass)
    .shard([0, -0.017, 0.29], [0.053, 0.043, 0.018], bronze)
    .finish("Sash");
}
