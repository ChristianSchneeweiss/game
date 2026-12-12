import { Group, type Object3D } from "three";
import {
  Sculpt,
  animate,
  brass,
  ember,
  frost,
  ink,
  joint,
  luminous,
  type Point,
} from "../miniature-sculpt";
import { ivory, rest, sides } from "./biped";
import { fan } from "./fan";

const breeds = {
  Thundermaw: {
    hide: "#482268",
    scale: "#8f46ba",
    sail: "#743290",
    trim: brass,
    belly: "#deb670",
    glow: luminous("#ffc044"),
  },
  Thunder_Drake: {
    hide: "#1f4383",
    scale: "#407fce",
    sail: "#3d67b2",
    trim: "#9cc4fd",
    belly: "#d0dce5",
    glow: frost,
  },
  Sky_Serpent: {
    hide: "#137664",
    scale: "#34c289",
    sail: "#82ddaf",
    trim: "#efd27a",
    belly: "#f3efbf",
    glow: luminous("#41ffad"),
  },
  Storm_Hatchling: {
    hide: "#bc2b27",
    scale: "#ff6545",
    sail: "#ec752a",
    trim: "#f9be61",
    belly: "#ffe091",
    glow: ember,
  },
  Skybolt_Wyvern: {
    hide: "#434995",
    scale: "#7889e1",
    sail: "#7e5edb",
    trim: "#c4edff",
    belly: "#d2d3ff",
    glow: luminous("#b475ff"),
  },
};
type Breed = keyof typeof breeds;

function dragonHead(head: Object3D, breed: Breed) {
  const { hide, scale, sail, trim, belly, glow } = breeds[breed];
  const young = breed === "Storm_Hatchling",
    boss = breed === "Thundermaw",
    snake = breed === "Sky_Serpent",
    wyvern = breed === "Skybolt_Wyvern";
  const face = new Sculpt(head)
    .orb([0, 0.041, -0.063], [0.335, 0.282, 0.339], hide)
    .loft(
      [
        [-0.109, 0.221, 0.315, 0.16],
        [-0.051, 0.261, 0.336, 0.156],
        [0.093, 0.231, 0.286, 0.114],
        [0.209, 0.162, 0.254, 0],
        [0.267, 0.041, 0.096, -0.086],
      ],
      hide,
    )
    .orb([0, -0.019, 0.353], [0.219, 0.101, 0.148], scale)
    .shard([0, 0.104, 0.248], [0.099, 0.079, 0.211], scale);
  const jaw = joint(head, "jaw", [0, -0.104, 0.012]);
  jaw.rotation.x = boss || wyvern ? 0.31 : 0.073;
  const chin = new Sculpt(jaw)
    .orb([0, -0.059, 0.142], [0.221, 0.107, 0.311], belly)
    .orb([0, 0.008, 0.168], [0.214, 0.047, 0.306], ink);
  const eyes = new Sculpt(head, glow);
  for (const side of sides) {
    const width = young ? 0.11 : 0.077,
      height = young ? 0.106 : 0.041;
    const slant = side * (young ? 0.09 : 0.417);
    face
      .orb(
        [side * 0.211, 0.101, 0.183],
        [width + 0.036, height + 0.031, 0.068],
        ink,
        slant,
      )
      .orb(
        [side * 0.121, 0.021, 0.463],
        [0.039, 0.019, 0.026],
        ink,
        side * 0.37,
      )
      .sweep(
        [
          [side * 0.05, 0.103, 0.299, 0.017],
          [side * 0.183, young ? 0.238 : 0.172, 0.231, 0.054],
          [side * 0.303, 0.259, 0.089, 0.057],
          [side * 0.429, 0.343, -0.191, 0.002],
        ],
        boss ? trim : scale,
      );
    eyes.orb(
      [side * 0.209, 0.101, 0.234],
      [width, height, 0.037],
      young ? "#ffce12" : ivory,
      slant,
    );
    if (young)
      face
        .orb([side * 0.207, 0.104, 0.264], [0.044, 0.083, 0.024], ink)
        .orb([side * 0.182, 0.143, 0.288], [0.023, 0.028, 0.019], ivory);
    const horn = young ? 0.59 : boss ? 1.22 : 1;
    face
      .sweep(
        [
          [side * 0.194, 0.192, -0.057, 0.123],
          [side * 0.319, 0.222 + horn * 0.059, -0.154, 0.105],
          [
            side * (0.239 + 0.172 * horn),
            0.212 + horn * 0.166,
            -0.037 - horn * 0.28,
            0.072,
          ],
          [
            side * (0.247 + 0.18 * horn),
            0.209 + horn * 0.281,
            -0.024 - horn * 0.433,
            0.043,
          ],
          [
            side * (0.201 + 0.155 * horn),
            0.217 + horn * 0.36,
            -0.083 - horn * 0.506,
            0.001,
          ],
        ],
        young || breed === "Thunder_Drake" ? ivory : trim,
      )
      .sweep(
        [
          [side * 0.211, 0.194, -0.077, 0.126],
          [side * 0.29, 0.244, -0.134, 0.119],
          [side * 0.314, 0.282, -0.156, 0.107],
        ],
        boss ? scale : trim,
      );
    if (boss) {
      chin
        .sweep(
          [
            [side * 0.044, -0.083, 0.381, 0.083],
            [side * 0.191, -0.067, 0.291, 0.069],
            [side * 0.239, -0.05, 0.14, 0.091],
            [side * 0.308, 0.079, -0.193, 0.002],
          ],
          brass,
        )
        .sweep(
          [
            [side * 0.178, -0.053, 0.326, 0.046],
            [side * 0.233, 0.071, 0.37, 0.031],
            [side * 0.214, 0.199, 0.401, 0.002],
          ],
          ivory,
        );
    }
    if (snake) {
      face.sweep(
        [
          [side * 0.14, -0.028, 0.387, 0.029],
          [side * 0.381, -0.071, 0.397, 0.02],
          [side * 0.631, -0.209, 0.24, 0.015],
          [side * 0.701, -0.46, -0.092, 0.01],
          [side * 0.672, -0.48, -0.363, 0.001],
        ],
        trim,
      );
    }
    for (let tooth = 0; tooth < (young || snake ? 1 : 4); tooth++) {
      face.shard(
        [side * (0.197 - tooth * 0.016), -0.108, 0.191 + tooth * 0.072],
        [0.028, tooth % 2 ? 0.041 : 0.072, 0.034],
        ivory,
      );
      if (!young && !snake)
        chin.shard(
          [side * (0.195 - tooth * 0.014), 0.038, 0.165 + tooth * 0.071],
          [0.024, 0.044, 0.032],
          ivory,
        );
    }
    if (boss || snake || wyvern)
      fan(
        head,
        `CheekSail${side}`,
        [side * 0.259, 0.027, 0.046],
        [
          [side * 0.494, 0.28, -0.317],
          [side * 0.62, 0.179, -0.453],
          [side * 0.656, -0.043, -0.429],
          [side * 0.502, -0.228, -0.28],
        ],
        sail,
        trim,
        0.028,
      );
    for (let layer = 0; layer < 3; layer++) {
      const drop = 0.084 * layer;
      face.sweep(
        [
          [side * 0.214, 0.06 - drop, 0.162, 0.062],
          [side * 0.315, 0.091 - drop, 0, 0.079],
          [side * (0.493 - drop * 0.4), 0.156 - drop * 1.74, -0.243, 0.001],
        ],
        layer % 2 ? hide : scale,
        0.69,
        5,
      );
    }
  }
  for (let ridge = -1; ridge <= 1; ridge++) {
    const across = 0.113 * ridge;
    face.sweep(
      [
        [across * 0.37, 0.18, 0.154, 0.048],
        [across, 0.267, 0.016, 0.091],
        [across * 1.38, 0.36, -0.164, 0.069],
        [across * 1.68, 0.52 - Math.abs(across), -0.382, 0.002],
      ],
      ridge === 0 ? trim : scale,
      0.61,
    );
  }
  if (boss) eyes.shard([0, 0.288, 0.145], [0.053, 0.099, 0.058], ivory);
  face.finish("DragonMask");
  chin.finish("LowerJaw");
  eyes.finish("StormSight");
}

function wing(hips: Object3D, breed: Breed, side: number) {
  const { hide, scale, sail, trim } = breeds[breed];
  const name = side < 0 ? "rightWing" : "leftWing";
  const root = joint(hips, name, [side * 0.24, 0.339, -0.049]);
  const wing = joint(root, `${name}Tip`, [side * 0.433, 0.338, -0.133]);
  const wyvern = breed === "Skybolt_Wyvern";
  root.scale.setScalar(breed === "Storm_Hatchling" ? 0.73 : wyvern ? 1.2 : 1);
  const arm = new Sculpt(root)
    .sweep(
      [
        [0, 0, 0, 0.133],
        [side * 0.247, 0.06, -0.131, 0.097],
        [side * 0.431, 0.334, -0.137, 0.081],
      ],
      hide,
    )
    .sweep(
      [
        [side * 0.17, 0.033, -0.051, 0.048],
        [side * 0.338, 0.199, -0.067, 0.052],
        [side * 0.426, 0.352, -0.091, 0.014],
      ],
      scale,
    );
  if (wyvern)
    for (let claw = -1; claw <= 1; claw++)
      arm.sweep(
        [
          [side * 0.231, 0.061, -0.063, 0.037],
          [side * (0.297 + claw * 0.066), -0.086, 0.032, 0.032],
          [side * (0.324 + claw * 0.082), -0.165, 0.096, 0.002],
        ],
        ivory,
      );
  arm.finish(`${name}Joint`);
  fan(
    wing,
    `${name}Sail`,
    rest,
    [
      [side * 0.269, 0.454, -0.205],
      [side * 0.712, 0.526, -0.34],
      [side * 0.964, 0.211, -0.52],
      [side * 1.018, -0.202, -0.591],
      [side * 0.889, -0.566, -0.714],
      [side * 0.477, -0.689, -0.616],
      [side * -0.026, -0.654, -0.453],
      [side * -0.433, -0.41, 0.069],
    ],
    sail,
    breed === "Thundermaw" ? trim : scale,
    0.043,
  );
  new Sculpt(wing)
    .orb(rest, [0.109, 0.117, 0.123], hide)
    .sweep(
      [
        [0, 0, 0, 0.066],
        [-side * 0.011, 0.119, 0.033, 0.052],
        [side * 0.083, 0.266, 0.031, 0.001],
      ],
      trim,
    )
    .sweep(
      [
        [0, 0, 0, 0.089],
        [side * 0.261, 0.437, -0.204, 0.047],
        [side * 0.741, 0.554, -0.341, 0.002],
      ],
      hide,
    )
    .finish(`${name}Hook`);
}

function flight(root: Group, snake: boolean, walking: boolean) {
  const pace = walking ? 0.65 : 1.28;
  const poses: Record<string, Point[]> = {
    hips: [
      rest,
      [0.094, -0.09, 0.073],
      [walking ? 0.246 : 0.038, 0, 0],
      [0.062, 0.09, -0.073],
      rest,
    ],
    head: [
      rest,
      [-0.056, 0.127, 0.093],
      [0.081, 0.068, 0],
      [-0.087, -0.149, 0.046],
      rest,
    ],
    jaw: [rest, [0.066, 0, 0], [0.144, 0, 0], [0.054, 0, 0], rest],
    tail: [
      rest,
      [0.206, 0.433, 0.09],
      [0.027, 0.07, 0],
      [-0.119, -0.296, -0.086],
      rest,
    ],
    tip: [
      rest,
      [-0.097, 0.451, 0.219],
      [0.133, 0, 0.231],
      [0.094, -0.43, 0],
      rest,
    ],
  };
  if (!snake)
    for (const side of sides) {
      const name = side < 0 ? "rightWing" : "leftWing";
      poses[name] = [
        rest,
        [0.021, 0, -0.496 * side],
        [0.13, 0, -0.138 * side],
        [0, 0, 0.356 * side],
        rest,
      ];
      poses[`${name}Tip`] = [
        rest,
        [0, 0, 0.096 * side],
        [0, 0, -0.252 * side],
        [0, 0, -0.133 * side],
        rest,
      ];
    }
  return animate(
    root,
    walking ? "Walk" : "Idle",
    [0, 0.25, 0.5, 0.75, 1].map((time) => time * pace),
    poses,
    [rest, [0, 0.111, 0.041], [0, 0.074, 0.063], [0, -0.067, 0.02], rest],
  );
}

export function sky(breed: Breed) {
  const { hide, scale, trim, belly, sail } = breeds[breed];
  const young = breed === "Storm_Hatchling",
    boss = breed === "Thundermaw",
    snake = breed === "Sky_Serpent",
    wyvern = breed === "Skybolt_Wyvern";
  const root = new Group();
  root.name = breed;
  const hips = joint(root, "hips", [0, 0.907, 0]);
  const body = new Sculpt(hips);
  const head = joint(hips, "head", [
    0,
    young ? 0.602 : snake ? 1.098 : 0.836,
    young ? 0.345 : 0.441,
  ]);
  head.scale.setScalar(young ? 1.25 : boss ? 1.12 : snake ? 0.81 : 1);
  if (snake) {
    body
      .sweep(
        [
          [0, -0.206, -0.193, 0.196],
          [-0.126, -0.076, -0.084, 0.251],
          [-0.204, 0.201, 0.127, 0.26],
          [-0.132, 0.53, 0.167, 0.217],
          [0, 0.801, 0.186, 0.197],
          [0, 1.083, 0.374, 0.162],
        ],
        hide,
        1,
        16,
      )
      .sweep(
        [
          [-0.039, -0.221, -0.004, 0.097],
          [-0.138, -0.049, 0.122, 0.14],
          [-0.216, 0.2, 0.339, 0.15],
          [-0.137, 0.49, 0.346, 0.153],
          [0, 0.751, 0.332, 0.128],
          [0, 0.967, 0.473, 0.102],
        ],
        belly,
        0.46,
        12,
      );
    for (let ridge = 0; ridge < 7; ridge++) {
      const up = 0.024 + ridge * 0.136,
        across = -0.192 + Math.max(0, up - 0.263) * 0.32;
      body.sweep(
        [
          [across, up, -0.06, 0.07],
          [across, up + 0.082, -0.209, 0.041],
          [across, up + 0.195, -0.303, 0.001],
        ],
        trim,
      );
      for (const side of sides)
        body.sweep(
          [
            [across + side * 0.111, up, 0.28, 0.037],
            [across + side * 0.193, up + 0.056, 0.21, 0.053],
            [across + side * 0.282, up + 0.139, 0.023, 0.001],
          ],
          ridge % 2 ? scale : trim,
        );
    }
    for (const side of sides)
      fan(
        hips,
        `Collar${side}`,
        [side * 0.106, 0.79, 0.117],
        [
          [side * 0.531, 0.971, -0.129],
          [side * 0.642, 0.719, -0.243],
          [side * 0.564, 0.528, -0.192],
          [side * 0.336, 0.393, -0.092],
        ],
        sail,
        trim,
        0.028,
      );
  } else {
    body.orb([0, 0.071, 0], [0.366, 0.502, 0.373], hide).sweep(
      [
        [0, 0.109, 0, 0.324],
        [0, 0.444, 0.167, 0.286],
        [0, 0.618, 0.233, 0.216],
        [0, 0.788, 0.365, 0.181],
      ],
      hide,
      1,
      16,
    );
    for (let plate = 0; plate < 7; plate++) {
      const reach =
        0.232 + Math.sin((plate + 1) * 0.363) * 0.158 + plate * 0.018;
      const width = 0.137 + Math.sin((plate + 1) * 0.456) * 0.119;
      body.orb(
        [0, -0.252 + plate * 0.133, reach - 0.058],
        [width, 0.135, 0.106],
        plate % 2 ? belly : trim,
      );
    }
    for (const side of sides) {
      wing(hips, breed, side);
      const leg = new Sculpt(hips);
      leg
        .orb(
          [side * 0.317, -0.188, 0],
          [0.161, 0.247, 0.158],
          hide,
          -side * 0.23,
        )
        .sweep(
          [
            [side * 0.337, -0.286, 0.028, 0.139],
            [side * 0.383, -0.413, -0.127, 0.091],
            [side * 0.402, -0.531, 0.021, 0.073],
          ],
          scale,
        )
        .orb([side * 0.409, -0.547, 0.054], [0.133, 0.083, 0.151], hide);
      if (!wyvern) {
        leg.sweep(
          [
            [side * 0.238, 0.414, 0.124, 0.136],
            [side * 0.428, 0.293, 0.137, 0.112],
            [side * 0.449, 0.131, 0.348, 0.093],
            [side * 0.376, 0.128, 0.472, 0.069],
          ],
          hide,
        );
        for (let ridge = 0; ridge < 3; ridge++)
          leg.shard(
            [
              side * (0.296 + ridge * 0.074),
              0.471 - ridge * 0.071,
              0.155 + ridge * 0.023,
            ],
            [0.134, 0.161, 0.138],
            ridge % 2 ? scale : boss ? trim : scale,
            -side * 0.53,
          );
      }
      for (const digit of [-1, 0, 1]) {
        leg.sweep(
          [
            [side * 0.404 + digit * 0.071, -0.526, 0.128, 0.043],
            [side * 0.404 + digit * 0.086, -0.566, 0.19, 0.029],
            [side * 0.404 + digit * 0.093, -0.639, 0.23, 0.002],
          ],
          ivory,
        );
        if (!wyvern)
          leg.sweep(
            [
              [side * 0.371 + digit * 0.061, 0.138, 0.444, 0.041],
              [side * 0.37 + digit * 0.069, 0.067, 0.533, 0.031],
              [side * 0.36 + digit * 0.073, -0.014, 0.513, 0.001],
            ],
            ivory,
          );
      }
      leg.finish(`Talons${side}`);
    }
  }
  body.finish("BreastScales");
  dragonHead(head, breed);
  const tail = joint(hips, "tail", [0, -0.186, -0.168]);
  const tip = joint(tail, "tip", [0.481, -0.276, -0.624]);
  new Sculpt(tail)
    .orb(rest, [0.202, 0.21, 0.201], hide)
    .orb([0.481, -0.276, -0.624], [0.122, 0.124, 0.121], hide)
    .sweep(
      [
        [0, 0, 0, 0.195],
        [0.017, -0.144, -0.204, 0.204],
        [0.139, -0.263, -0.453, 0.177],
        [0.288, -0.29, -0.577, 0.147],
        [0.481, -0.276, -0.624, 0.117],
      ],
      hide,
      1,
      12,
    )
    .shard([0.021, 0.024, -0.443], [0.068, 0.169, 0.137], trim)
    .shard([0.136, -0.069, -0.582], [0.071, 0.144, 0.132], trim)
    .shard([0.306, -0.142, -0.664], [0.074, 0.117, 0.118], trim)
    .finish("Spine");
  const fin = new Sculpt(tip);
  if (snake) {
    fin.sweep(
      [
        [-0.036, 0, 0, 0.12],
        [0.236, -0.025, 0.131, 0.116],
        [0.33, -0.074, 0.469, 0.097],
        [0.219, -0.198, 0.851, 0.091],
        [-0.146, -0.292, 1.197, 0.082],
        [-0.533, -0.229, 1.267, 0.063],
        [-0.792, -0.097, 1.154, 0.029],
      ],
      scale,
    );
    fan(
      tip,
      "TailFan",
      [-0.707, -0.163, 1.19],
      [
        [-0.771, 0.191, 1.123],
        [-1.056, 0.241, 1.153],
        [-1.238, 0.031, 1.211],
        [-1.108, -0.219, 1.249],
      ],
      sail,
      trim,
      0.027,
    );
    tip.rotation.y = -0.09;
  } else {
    fin
      .sweep(
        [
          [-0.03, 0, 0, 0.123],
          [0.193, 0.03, 0.029, 0.102],
          [0.427, 0.199, 0.145, 0.069],
          [0.456, 0.424, 0.187, 0.019],
        ],
        hide,
      )
      .shard([0.461, 0.411, 0.171], [0.098, 0.207, 0.102], trim, -0.24);
  }
  fin.finish("TailBlade");
  const spread: Record<string, Point[]> = snake
    ? {}
    : {
        rightWing: [rest, [0, 0, -0.391], [0, 0, 0.51], rest],
        leftWing: [rest, [0, 0, 0.391], [0, 0, -0.51], rest],
      };
  return {
    root,
    clips: [
      flight(root, snake, false),
      flight(root, snake, true),
      animate(
        root,
        "Attack",
        [0, 0.23, 0.45, 0.61, 1],
        {
          hips: [
            rest,
            [-0.36, -0.19, 0],
            [0.398, 0.093, 0],
            [0.462, 0, 0],
            rest,
          ],
          head: [
            rest,
            [-0.257, 0.09, 0],
            [0.12, 0, 0],
            [0.173, -0.21, 0],
            rest,
          ],
          jaw: [rest, [0.681, 0, 0], [-0.043, 0, 0], rest, rest],
          tail: [
            rest,
            [0.298, 0.479, 0],
            [-0.436, -0.18, 0],
            [-0.156, -0.39, 0],
            rest,
          ],
        },
        [rest, [0, 0.16, -0.18], [0, 0.042, 0.467], [0, -0.068, 0.319], rest],
      ),
      animate(
        root,
        "Cast",
        [0, 0.264, 0.45, 1],
        {
          ...spread,
          hips: [rest, [-0.214, 0, 0], [0.173, 0, 0], rest],
          head: [rest, [-0.539, 0, 0], [-0.029, 0, 0], rest],
          jaw: [rest, [0.142, 0, 0], [0.726, 0, 0], rest],
        },
        [rest, [0, 0.219, -0.088], [0, 0.119, 0.296], rest],
      ),
      animate(root, "Hit", [0, 0.107, 0.369], {
        hips: [rest, [-0.25, 0.26, -0.17], rest],
        head: [rest, [-0.396, 0.181, 0.19], rest],
      }),
      animate(
        root,
        "Death",
        [0, 0.206, 0.496, 0.65],
        {
          ...spread,
          hips: [rest, [-0.14, 0.26, 0.14], [0.907, 0, 0], [0.864, 0, 0]],
          head: [
            rest,
            [-0.137, 0, 0],
            [0.089, 0.41, 0.329],
            [-0.154, 0.446, 0.403],
          ],
          tail: [rest, [0, 0.237, 0], [-1.11, 0, 0], [-1.263, 0, 0]],
        },
        [rest, [0, 0.072, 0], [0, -0.47, 0], [0, -0.481, 0]],
      ),
    ],
  };
}
