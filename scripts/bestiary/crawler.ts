import { Group } from "three";
import {
  Sculpt,
  animate,
  ink,
  joint,
  luminous,
  type Point,
} from "../miniature-sculpt";
import { ivory, rest, sides } from "./biped";

export function crawler() {
  const root = new Group();
  root.name = "Crypt_Crawler";
  const hips = joint(root, "hips", [0, 0.51, 0]);
  const head = joint(hips, "head", [0, 0.028, 0.379]);
  const abdomen = joint(hips, "abdomen", [0, 0.084, -0.309]);
  const shell = "#452560",
    velvet = "#291d46",
    lavender = "#a05eb6",
    blood = "#cc1949";
  new Sculpt(abdomen)
    .orb([0, 0.102, -0.214], [0.465, 0.426, 0.572], velvet)
    .orb([0, 0.204, -0.26], [0.429, 0.371, 0.529], shell)
    .shard([0, 0.58, -0.266], [0.198, 0.041, 0.322], blood)
    .shard([0, 0.601, -0.266], [0.087, 0.029, 0.136], ink)
    .finish("Carapace");
  new Sculpt(hips).orb(rest, [0.366, 0.271, 0.547], velvet).finish("Thorax");
  const mask = new Sculpt(head).orb(rest, [0.389, 0.321, 0.362], shell);
  const eyes = new Sculpt(head, luminous("#ff1235", 1.82));
  const gait: Record<string, Point[]> = {},
    curl: Record<string, Point[]> = {};
  for (const side of sides) {
    for (const [across, up, forward, radius] of [
      [0.106, 0.049, 0.344, 0.079],
      [0.245, 0.079, 0.276, 0.054],
      [0.162, 0.18, 0.272, 0.044],
      [0.313, 0.15, 0.154, 0.027],
    ] as const) {
      mask.orb(
        [across * side, up, forward],
        [radius * 1.35, radius * 1.36, radius],
        ink,
      );
      eyes
        .orb(
          [across * side, up, forward + radius * 0.48],
          [radius, radius, radius * 0.94],
          blood,
        )
        .orb(
          [
            across * side - radius * 0.25,
            up + radius * 0.36,
            forward + radius * 1.32,
          ],
          [radius * 0.28, radius * 0.29, radius * 0.18],
          ivory,
        );
    }
    mask
      .sweep(
        [
          [side * 0.043, 0.16, 0.273, 0.025],
          [side * 0.155, 0.264, 0.167, 0.062],
          [side * 0.354, 0.38, 0.01, 0.001],
        ],
        lavender,
      )
      .sweep(
        [
          [side * 0.285, -0.118, 0.138, 0.107],
          [side * 0.376, -0.174, 0.331, 0.083],
          [side * 0.336, -0.289, 0.457, 0.037],
          [side * 0.265, -0.244, 0.536, 0.002],
        ],
        shell,
      );
    const fang = joint(head, side < 0 ? "rightFang" : "leftFang", [
      side * 0.153,
      -0.127,
      0.311,
    ]);
    new Sculpt(fang)
      .orb(rest, [0.123, 0.132, 0.111], velvet)
      .sweep(
        [
          [0, 0, 0.063, 0.085],
          [side * 0.039, -0.068, 0.142, 0.073],
          [side * 0.02, -0.208, 0.182, 0.039],
          [-side * 0.077, -0.286, 0.161, 0.001],
        ],
        ivory,
      )
      .finish(`${fang.name}Ivory`);
    const spines = new Sculpt(abdomen);
    for (let ridge = 0; ridge < 4; ridge++) {
      const depth = 0.034 - ridge * 0.179;
      spines.sweep(
        [
          [side * 0.059, 0.471, depth, 0.031],
          [side * 0.275, 0.467, depth - 0.037, 0.051],
          [side * 0.414, 0.321, depth - 0.049, 0.043],
          [side * 0.503, 0.282, depth - 0.123, 0.002],
        ],
        ridge % 2 ? "#723884" : lavender,
      );
    }
    spines.finish(`Bristles${side}`);
    for (let index = 0; index < 4; index++) {
      const label = `leg${side < 0 ? "Right" : "Left"}${index}`;
      const depth = 0.286 - index * 0.18;
      const leg = joint(hips, label, [side * 0.246, 0, depth]);
      const span = side * (0.714 - Math.abs(depth) * 0.79);
      const reach = depth * 1.47;
      const level = 0.574 - Math.abs(depth) * 0.57;
      const knee = joint(leg, `${label}Knee`, [span, level, reach]);
      new Sculpt(leg)
        .sweep(
          [
            [0, 0, 0, 0.098],
            [span * 0.283, level * 0.26, reach * 0.29, 0.123],
            [span * 0.85, level * 0.904, reach * 0.84, 0.076],
            [span, level, reach, 0.079],
          ],
          velvet,
        )
        .sweep(
          [
            [span * 0.46, level * 0.62, reach * 0.51, 0.044],
            [span * 0.87, level * 0.976, reach * 0.86, 0.066],
            [span * 1.184, level * 1.33, reach * 1.18, 0.001],
          ],
          lavender,
        )
        .finish(`${label}Femur`);
      new Sculpt(knee)
        .orb(rest, [0.107, 0.117, 0.109], shell)
        .sweep(
          [
            [0, 0, 0, 0.079],
            [side * 0.198, -level * 0.537, depth * 0.58, 0.096],
            [side * 0.29, -level - 0.084, depth * 0.79, 0.051],
            [side * 0.269, -level - 0.517, depth * 0.94, 0.002],
          ],
          velvet,
        )
        .sweep(
          [
            [side * 0.151, -level * 0.347, depth * 0.43, 0.096],
            [side * 0.198, -level * 0.537, depth * 0.58, 0.103],
            [side * 0.245, -level * 0.824, depth * 0.697, 0.069],
          ],
          shell,
        )
        .finish(`${label}Tibia`);
      const direction = side * (index % 2 ? 1 : -1);
      const front: Point = [0, 0.229 * side, 0],
        back: Point = [0, -0.229 * side, 0];
      const lift: Point = [0, 0, side * 0.28];
      gait[label] =
        direction > 0
          ? [front, lift, back, rest, front]
          : [back, rest, front, lift, back];
      gait[knee.name] =
        direction > 0
          ? [rest, [0, 0, -side * 0.26], rest, rest, rest]
          : [rest, rest, rest, [0, 0, -side * 0.26], rest];
      curl[label] = [
        rest,
        [0, 0, side * 0.36],
        [0, -reach * 0.95, -side * 0.79],
        [0, -reach, -side * 0.93],
      ];
      curl[knee.name] = [
        rest,
        rest,
        [0, 0, -side * 1.56],
        [0, 0, -side * 1.84],
      ];
    }
  }
  mask.finish("Visor");
  eyes.finish("RubyEyes");
  return {
    root,
    clips: [
      animate(root, "Idle", [0, 0.51, 1.15, 1.68, 2.1], {
        head: [
          rest,
          [-0.11, 0.16, 0.06],
          [0.07, 0.076, 0],
          [-0.02, -0.16, 0.06],
          rest,
        ],
        abdomen: [rest, [0.126, 0, 0.038], rest, [0.08, -0.051, -0.038], rest],
        leftFang: [rest, [0, 0, 0.177], rest, [0, 0, 0.133], rest],
        rightFang: [rest, [0, 0, -0.18], rest, [0, 0, -0.133], rest],
      }),
      animate(root, "Walk", [0, 0.118, 0.236, 0.354, 0.472], gait),
      animate(
        root,
        "Attack",
        [0, 0.25, 0.45, 0.58, 1],
        {
          hips: [rest, [-0.48, 0, 0], [0.15, 0, 0], [0.264, 0, 0], rest],
          head: [rest, [-0.21, 0, 0], [0.49, 0, 0], [0.32, 0, 0], rest],
          rightFang: [rest, [-0.5, 0, -0.59], [0.14, 0, 0.28], rest, rest],
          leftFang: [rest, [-0.5, 0, 0.59], [0.14, 0, -0.28], rest, rest],
        },
        [rest, [0, 0.18, -0.29], [0, 0.24, 0.52], [0, 0.028, 0.48], rest],
      ),
      animate(root, "Cast", [0, 0.27, 0.45, 1], {
        abdomen: [rest, [0.59, 0, 0], [-0.25, 0, 0], rest],
        head: [rest, [0.23, 0, 0], [-0.36, 0, 0], rest],
        legLeft0: [rest, [0, 0, 0.61], [0, -0.76, 0.29], rest],
        legRight0: [rest, [0, 0, -0.61], [0, 0.76, -0.29], rest],
      }),
      animate(root, "Hit", [0, 0.115, 0.363], {
        hips: [rest, [-0.09, 0.07, -0.133], rest],
        head: [rest, [-0.28, 0.36, 0], rest],
      }),
      animate(
        root,
        "Death",
        [0, 0.19, 0.49, 0.65],
        { ...curl, hips: [rest, [-0.26, 0, 0.29], [-0.05, 0, 0.074], rest] },
        [rest, [0, 0.18, 0], [0, -0.21, 0], [0, -0.24, 0]],
      ),
    ],
  };
}
