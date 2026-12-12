import { Group } from "three";
import {
  Sculpt,
  animate,
  ember,
  ink,
  joint,
  luminous,
  type Point,
} from "../miniature-sculpt";
import { ivory, rest, sides } from "./biped";

export function spirit(fire: boolean) {
  const root = new Group();
  root.name = fire ? "Lurking_Flame_Wraith" : "Wisp_of_Regret";
  const hips = joint(root, "hips", [0, 1.08, 0]);
  const head = joint(hips, "head", [0, 0.294, 0.123]);
  const train = joint(hips, "train", [0, -0.063, -0.066]);
  const body = fire ? "#852233" : "#095460",
    trim = fire ? "#ff6319" : "#32d3b1";
  const shine = fire ? ember : luminous("#50ffdc");
  const veil = luminous(fire ? "#ff3803" : "#16c7b1", 0.48);
  const cowl = new Sculpt(head);
  const light = new Sculpt(head, shine);
  if (fire) {
    cowl
      .loft(
        [
          [-0.2, 0.173, 0.14, 0.15],
          [-0.012, 0.331, 0.294, 0.091],
          [0.2, 0.36, 0.315],
          [0.344, 0.257, 0.268, -0.089],
          [0.401, 0.006, 0.012, -0.278],
        ],
        "#702036",
      )
      .orb([0, -0.171, 0.313], [0.171, 0.175, 0.073], ink);
    for (const side of sides) {
      light
        .sweep(
          [
            [side * 0.26, 0.039, 0.209, 0.085],
            [side * 0.19, -0.015, 0.375, 0.068],
            [side * 0.185, -0.215, 0.377, 0.044],
            [side * 0.067, -0.387, 0.379, 0.002],
          ],
          ivory,
        )
        .sweep(
          [
            [0, 0.046, 0.393, 0.047],
            [side * 0.124, 0.147, 0.364, 0.042],
            [side * 0.312, 0.203, 0.211, 0.019],
            [side * 0.477, 0.415, 0.128, 0.001],
          ],
          ivory,
        )
        .orb(
          [side * 0.129, 0.044, 0.381],
          [0.071, 0.031, 0.016],
          ivory,
          side * 0.47,
        );
      cowl.orb(
        [side * 0.131, 0.046, 0.324],
        [0.126, 0.072, 0.058],
        ink,
        side * 0.44,
      );
      for (let tooth = 0; tooth < 3; tooth++)
        light.shard(
          [side * (0.032 + tooth * 0.054), -0.053 - tooth * 0.014, 0.397],
          [0.029, 0.045 + tooth * 0.019, 0.026],
          ivory,
        );
    }
    const flames = new Sculpt(head, veil);
    for (let index = 0; index < 11; index++) {
      const across = (index - 5) / 5,
        rise = 1 - Math.abs(across);
      flames.sweep(
        [
          [across * 0.269, 0.087, 0.071, 0.121],
          [across * 0.331, 0.247, 0.007, 0.143],
          [across * 0.372, 0.359 + rise * 0.136, -0.182, 0.112],
          [across * 0.414 - 0.052, 0.377 + rise * 0.264, -0.394, 0.072],
          [
            across * 0.461,
            0.507 + rise * 0.23 + (index % 3) * 0.062,
            -0.573,
            0.002,
          ],
        ],
        index % 2 ? trim : "#ffb100",
      );
    }
    flames.finish("Blaze");
  } else {
    cowl
      .loft(
        [
          [-0.327, 0.428, 0.23, -0.074],
          [-0.106, 0.333, 0.268],
          [0.139, 0.31, 0.302],
          [0.304, 0.245, 0.25, -0.093],
          [0.415, 0.143, 0.169, -0.26],
          [0.429, 0.018, 0.016, -0.531],
        ],
        body,
        rest,
        0.065,
      )
      .orb([0, 0.006, 0.199], [0.263, 0.267, 0.148], "#07172d");
    for (const side of sides) {
      light.orb(
        [side * 0.103, 0.054, 0.336],
        [0.064, 0.033, 0.019],
        "#c4fff2",
        side * 0.53,
      );
      const edge: Point[] = [
        [0, 0.266, 0.239],
        [side * 0.168, 0.189, 0.268],
        [side * 0.263, 0.032, 0.225],
        [side * 0.274, -0.192, 0.199],
        [side * 0.477, -0.313, 0.113],
      ];
      cowl.cord(edge, 0.044, trim);
      light.cord(
        edge.map(([across, up, forward]) => [across, up, forward + 0.039]),
        0.011,
        "#96ffe5",
      );
    }
    cowl.sweep(
      [
        [0, 0.36, -0.137, 0.071],
        [0.063, 0.449, -0.368, 0.091],
        [0.221, 0.431, -0.596, 0.049],
        [0.295, 0.53, -0.686, 0.025],
        [0.192, 0.575, -0.771, 0.001],
      ],
      trim,
    );
  }
  cowl.finish("Apparition");
  light.finish("Gaze");
  new Sculpt(hips)
    .loft(
      [
        [-0.607, 0.076, 0.097, -0.197],
        [-0.259, 0.223, 0.197, -0.068],
        [-0.014, 0.397, 0.291],
        [0.163, 0.293, 0.261],
        [0.244, 0.041, 0.044],
      ],
      body,
      rest,
      0.092,
    )
    .shard([0, -0.054, 0.315], [0.141, 0.228, 0.056], trim)
    .finish("Shroud");
  new Sculpt(hips, shine)
    .shard([0, -0.054, 0.369], [0.081, 0.141, 0.039], ivory)
    .finish("SpiritHeart");
  const tendrils = new Sculpt(train, veil);
  for (let strand = 0; strand < 10; strand++) {
    const angle = (strand * Math.PI) / 5;
    const path: [...Point, number][] = [];
    for (let sample = 0; sample <= 12; sample++) {
      const along = sample / 12;
      const radius =
        0.36 * (1 - along * 0.55) + Math.sin(along * Math.PI * 2) * 0.041;
      const curl = angle + along * (fire ? 4.7 : 3.47);
      path.push([
        radius * Math.sin(curl) + 0.229 * Math.sin(along * 6),
        0.132 - along * (0.981 + (strand % 4) * 0.107),
        radius * Math.cos(curl) - along * along * 0.523,
        0.001 + 0.124 * (1 - along),
      ]);
    }
    tendrils.sweep(path, strand % 3 ? trim : body, 0.46);
  }
  tendrils.finish("SpectralTrain");
  for (const side of sides) {
    const arm = joint(hips, side < 0 ? "right" : "left", [
      side * 0.301,
      0.017,
      0,
    ]);
    const sleeve = new Sculpt(arm);
    sleeve.sweep(
      [
        [0, 0, 0, 0.179],
        [side * 0.17, -0.126, 0, 0.148],
        [side * 0.309, -0.201, 0.136, 0.109],
        [side * 0.354, -0.113, 0.309, 0.135],
      ],
      body,
    );
    for (const finger of [-1, 0, 1]) {
      sleeve.sweep(
        [
          [side * 0.35, -0.126, 0.289, 0.057],
          [side * 0.353 + finger * 0.079, -0.041, 0.381, 0.039],
          [side * 0.379 + finger * 0.098, 0.058, 0.431, 0.021],
          [side * 0.351 + finger * 0.081, 0.119, 0.393, 0.001],
        ],
        trim,
      );
    }
    sleeve.finish(`Hand${side}`);
    const stream = new Sculpt(arm, veil);
    for (let ribbon = 0; ribbon < 3; ribbon++) {
      stream.sweep(
        [
          [0, 0, 0, 0.099],
          [side * 0.218, 0.074 - ribbon * 0.106, -0.071, 0.084],
          [side * 0.446, 0.125 - ribbon * 0.136, -0.147, 0.069],
          [side * 0.574, 0.269 - ribbon * 0.161, -0.247, 0.042],
          [side * 0.707, 0.376 - ribbon * 0.201, -0.397, 0.001],
        ],
        ribbon % 2 ? body : trim,
        0.41,
      );
    }
    stream.finish(`Flare${side}`);
  }
  const drift = (name: string, travel: boolean) =>
    animate(
      root,
      name,
      [0, 0.5, 1, 1.5, 2].map((time) => time * (travel ? 0.48 : 1)),
      {
        hips: [
          rest,
          [0.05, 0.19, -0.05],
          [travel ? 0.29 : 0, 0.07, 0],
          [0.036, -0.14, 0.06],
          rest,
        ],
        head: [
          rest,
          [-0.09, -0.105, 0.088],
          [0.084, 0.028, 0],
          [-0.08, -0.08, -0.09],
          rest,
        ],
        train: [
          rest,
          [0.21, 0.4, 0.18],
          [0.04, 0, 0.04],
          [-0.13, -0.28, -0.17],
          rest,
        ],
        right: [rest, [0, 0, -0.22], rest, [0, 0, 0.09], rest],
        left: [rest, [0, 0, 0.09], rest, [0, 0, -0.18], rest],
      },
      [rest, [0, 0.126, 0.04], [0, 0.05, 0], [0, -0.089, -0.014], rest],
    );
  return {
    root,
    clips: [
      drift("Idle", false),
      drift("Walk", true),
      animate(
        root,
        "Attack",
        [0, 0.24, 0.45, 0.66, 1],
        {
          hips: [
            rest,
            [-0.31, -0.38, 0],
            [0.53, 0.24, 0.09],
            [0.28, 0.32, 0],
            rest,
          ],
          right: [rest, [0, 0.39, -0.15], [0, 1.16, 0], [0, 0.9, 0.4], rest],
          left: [rest, [0, -0.33, 0.15], [0, -1.03, 0], [0, -0.58, -0.4], rest],
        },
        [
          rest,
          [0, 0.128, -0.175],
          [0, -0.103, 0.497],
          [0, -0.146, 0.269],
          rest,
        ],
      ),
      animate(
        root,
        "Cast",
        [0, 0.28, 0.45, 1],
        {
          head: [rest, [-0.33, 0, 0], [0.24, 0, 0], rest],
          train: [rest, [0.11, 1.3, 0], [-0.16, 2.1, 0], rest],
          left: [rest, [0, 0, 1.01], [0, -0.52, 0.4], rest],
          right: [rest, [0, 0, -1.01], [0, 0.52, -0.4], rest],
        },
        [rest, [0, 0.22, 0], [0, 0.146, 0.173], rest],
      ),
      animate(root, "Hit", [0, 0.109, 0.418], {
        hips: [rest, [-0.606, 0.24, 0.19], rest],
        train: [rest, [0.41, 0, 0], rest],
      }),
      animate(
        root,
        "Death",
        [0, 0.183, 0.472, 0.65],
        {
          hips: [rest, [-0.32, 0.6, 0], [0.96, 1.12, 0], [1.359, 1.49, 0]],
          left: [rest, [0, 0, 0.57], [0, -0.61, 0], [0, -0.61, -0.15]],
          right: [rest, [0, 0, -0.57], [0, 0.61, 0], [0, 0.61, 0.15]],
        },
        [rest, [0, 0.11, 0], [0, -0.467, 0], [0, -0.756, 0]],
      ),
    ],
  };
}
