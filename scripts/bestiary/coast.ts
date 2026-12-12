import { type Object3D } from "three";
import {
  Sculpt,
  brass,
  bronze,
  ember,
  frost,
  ink,
  joint,
  metal,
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
import { fan } from "./fan";

const coral = "#ff635b",
  pearl = "#ffefc3",
  lapis = "#233b79",
  indigo = "#623879";

function antlers(shell: Sculpt, base: Point, scale: number) {
  const [across, up, forward] = base;
  for (const side of sides) {
    const point = (width: number, height: number, depth: number): Point => [
      across + width * scale * side,
      up + height * scale,
      forward + depth * scale,
    ];
    shell
      .cord(
        [
          base,
          point(0.103, 0.115, 0.03),
          point(0.21, 0.16, 0),
          point(0.27, 0.279, -0.048),
        ],
        0.027 * scale,
        coral,
      )
      .cord(
        [
          point(0.192, 0.16, 0),
          point(0.287, 0.183, -0.014),
          point(0.351, 0.24, 0.014),
        ],
        0.019 * scale,
        coral,
      )
      .cord(
        [
          point(0.083, 0.102, 0.029),
          point(0.119, 0.231, -0.011),
          point(0.094, 0.314, 0.008),
        ],
        0.023 * scale,
        coral,
      );
    for (const tip of [
      point(0.27, 0.279, -0.048),
      point(0.351, 0.24, 0.014),
      point(0.094, 0.314, 0.008),
    ])
      shell.orb(tip, [0.034 * scale, 0.034 * scale, 0.034 * scale], "#ffadaa");
  }
}

export function fishfolk(
  name: "Commander_Kelvaris" | "Fishfolk_Shaman" | "Fishfolk_Scout",
) {
  const lord = name === "Commander_Kelvaris",
    mystic = name === "Fishfolk_Shaman";
  const skin = lord ? "#247e87" : mystic ? "#5857aa" : "#2b8d78";
  const scale = lord ? "#45ad9b" : mystic ? "#9791f1" : "#6bb998";
  const underside = mystic ? "#b5b1e6" : "#b3d4a3";
  const membrane = lord ? lapis : mystic ? "#ae5dca" : "#f57c2c";
  const cloth = lord ? "#172957" : mystic ? "#46235e" : "#254c39";
  const { root, hips, chest, head, limbs } = biped(name, lord ? 0.349 : 0.308);
  head.position.y = 0.702;
  const face = new Sculpt(head)
    .loft(
      [
        [-0.167, 0.165, 0.138, 0.076],
        [-0.064, 0.255, 0.214, 0.041],
        [0.067, 0.286, 0.277, 0.036],
        [0.21, 0.247, 0.249],
        [0.31, 0.144, 0.174, -0.059],
        [0.346, 0.01, 0.021, -0.094],
      ],
      skin,
    )
    .orb([0, -0.115, 0.127], [0.204, 0.118, 0.198], underside)
    .orb([0, -0.059, 0.183], [0.219, 0.05, 0.156], ink)
    .orb([0, -0.012, 0.156], [0.215, 0.063, 0.194], scale)
    .cord(
      [
        [-0.156, -0.11, 0.255],
        [0, -0.099, 0.314],
        [0.156, -0.11, 0.255],
      ],
      0.024,
      underside,
    );
  const eyes = new Sculpt(head, mystic ? frost : ember);
  const crown = new Sculpt(head, metal);
  for (const side of sides) {
    face
      .orb(
        [side * 0.153, 0.096, 0.254],
        [0.105, 0.072, 0.039],
        ink,
        side * 0.34,
      )
      .sweep(
        [
          [side * 0.032, 0.121, 0.317, 0.029],
          [side * 0.148, 0.174, 0.252, 0.043],
          [side * 0.249, 0.239, 0.122, 0.033],
          [side * 0.28, 0.303, -0.039, 0.001],
        ],
        scale,
      )
      .shard([side * 0.106, -0.061, 0.337], [0.016, 0.036, 0.017], ivory)
      .orb([side * 0.056, 0.011, 0.347], [0.015, 0.009, 0.011], ink);
    eyes.orb(
      [side * 0.149, 0.092, 0.292],
      [0.054, 0.029, 0.023],
      ivory,
      side * 0.344,
    );
    for (let gill = 0; gill < 3; gill++) {
      face.sweep(
        [
          [side * 0.224, 0.052 - gill * 0.052, 0.164, 0.039],
          [side * 0.285, 0.058 - gill * 0.06, 0.067, 0.045],
          [side * 0.373, 0.09 - gill * 0.089, -0.127, 0.001],
        ],
        gill % 2 ? skin : scale,
        0.76,
      );
    }
    fan(
      head,
      `GillFan${side}`,
      [side * 0.224, 0.057, 0.04],
      [
        [side * 0.524, 0.392, -0.288],
        [side * 0.597, 0.227, -0.32],
        [side * 0.586, 0.039, -0.321],
        [side * 0.502, -0.102, -0.266],
        [side * 0.402, -0.226, -0.167],
      ],
      membrane,
      lord ? brass : mystic ? "#e8aeae" : skin,
      0.032,
    );
    if (mystic)
      crown
        .orb([side * 0.284, 0.127, 0.127], [0.056, 0.062, 0.051], pearl)
        .cord(
          [
            [side * 0.293, 0.1, 0.127],
            [side * 0.336, 0.003, 0.144],
            [side * 0.293, -0.097, 0.127],
            [side * 0.26, 0.004, 0.129],
            [side * 0.293, 0.1, 0.127],
          ],
          0.012,
          brass,
        );
    if (lord)
      crown
        .cord(
          [
            [0, 0.185, 0.291],
            [side * 0.137, 0.241, 0.239],
            [side * 0.264, 0.213, 0.111],
            [side * 0.287, 0.091, 0.086],
          ],
          0.026,
          brass,
        )
        .sweep(
          [
            [side * 0.19, 0.206, 0.092, 0.056],
            [side * 0.274, 0.354, -0.023, 0.047],
            [side * 0.246, 0.511, -0.186, 0.002],
          ],
          brass,
        );
  }
  if (mystic) antlers(face, [0, 0.207, 0], 1.22);
  else
    fan(
      head,
      "DorsalFin",
      [0, 0.164, 0.021],
      [
        [0, 0.365, 0.206],
        [0, 0.546, -0.11],
        [0, 0.459, -0.397],
        [0, 0.231, -0.551],
        [0, -0.064, -0.46],
      ],
      membrane,
      lord ? brass : scale,
      0.045,
    );
  if (lord || mystic)
    crown
      .shard([0, 0.243, 0.251], [0.079, 0.135, 0.054], brass)
      .shard(
        [0, 0.244, 0.296],
        [0.046, 0.081, 0.031],
        mystic ? pearl : "#45daec",
      )
      .finish("TidalCrown");
  face.finish("Tideborn");
  eyes.finish("Gaze");
  mantle(
    chest,
    cloth,
    lord ? brass : mystic ? indigo : leather,
    lord ? 1.171 : mystic ? 0.94 : 0.622,
  );
  belt(hips, 0.26, cloth);
  const torso = new Sculpt(chest)
    .loft(
      [
        [-0.044, 0.228, 0.157],
        [0.152, 0.226, 0.184],
        [0.381, 0.306, 0.218],
        [0.485, 0.339, 0.189],
        [0.563, 0.211, 0.126],
        [0.661, 0.16, 0.126],
      ],
      lord ? lapis : skin,
    )
    .loft(
      [
        [0.413, 0.311, 0.23],
        [0.496, 0.348, 0.268],
        [0.576, 0.245, 0.207],
      ],
      cloth,
      rest,
      0.045,
    );
  if (lord) {
    for (let row = 0; row < 3; row++)
      torso.cord(
        [
          [-0.263 + row * 0.034, 0.428 - row * 0.104, 0.148],
          [0, 0.234 - row * 0.087, 0.227],
          [0.263 - row * 0.034, 0.428 - row * 0.104, 0.148],
        ],
        0.019,
        brass,
      );
    torso
      .shard([0, 0.337, 0.237], [0.074, 0.134, 0.029], brass)
      .shard([0, 0.334, 0.265], [0.044, 0.076, 0.024], "#15b6b9");
  } else if (mystic) {
    for (let bead = -6; bead <= 6; bead++) {
      const angle = bead * 0.24;
      torso.orb(
        [
          Math.sin(angle) * 0.328,
          0.512 - 0.177 * Math.cos(angle),
          Math.cos(angle) * 0.288,
        ],
        [0.037, 0.037, 0.037],
        bead % 2 ? pearl : brass,
      );
    }
    torso.shard([0, 0.251, 0.284], [0.061, 0.092, 0.039], coral);
  } else {
    torso
      .cord(
        [
          [-0.237, 0.486, 0.214],
          [0, 0.283, 0.234],
          [0.218, 0.053, 0.151],
        ],
        0.061,
        leather,
      )
      .shard([-0.056, 0.338, 0.286], [0.069, 0.069, 0.019], brass);
  }
  torso.finish("TideMantle");
  for (const { side, suffix, thigh, shin, foot, arm, forearm, hand } of limbs) {
    if (lord || (side === 1 && !mystic))
      pauldron(arm, side, lord ? lapis : leather, lord ? brass : bronze);
    new Sculpt(thigh)
      .orb([0, -0.146, 0], [0.139, 0.244, 0.14], cloth)
      .finish(`Trousers${suffix}`);
    new Sculpt(arm)
      .orb([0, -0.137, 0], [0.127, 0.239, 0.127], skin)
      .loft(
        [
          [-0.241, 0.125, 0.125],
          [-0.194, 0.13, 0.13],
        ],
        brass,
      )
      .finish(`Bicep${suffix}`);
    for (const limb of [shin, forearm]) {
      new Sculpt(limb)
        .orb([0, -0.147, 0], [0.108, 0.239, 0.119], skin)
        .loft(
          [
            [-0.291, 0.095, 0.104],
            [-0.179, 0.138, 0.148],
            [-0.043, 0.134, 0.133],
          ],
          lord ? lapis : mystic ? cloth : leather,
        )
        .loft(
          [
            [-0.116, 0.142, 0.148],
            [-0.078, 0.142, 0.144],
          ],
          brass,
        )
        .shard([0, -0.154, 0.142], [0.047, 0.118, 0.022], lord ? brass : scale)
        .finish(`${limb.name}Cuff`);
    }
    fan(
      forearm,
      `ElbowFan${suffix}`,
      [side * 0.099, -0.193, 0],
      [
        [side * 0.21, 0.157, -0.171],
        [side * 0.28, -0.064, -0.086],
        [side * 0.198, -0.201, -0.064],
      ],
      membrane,
      lord ? brass : skin,
      0.024,
    );
    const webbing = new Sculpt(foot).orb(
      [0, -0.024, 0.077],
      [0.142, 0.086, 0.19],
      skin,
    );
    const grip = new Sculpt(hand).orb(rest, [0.093, 0.119, 0.092], skin);
    for (const digit of [-1, 0, 1]) {
      webbing.shard(
        [digit * 0.087, -0.057, 0.192],
        [0.072, 0.049, 0.142 - Math.abs(digit) * 0.053],
        scale,
      );
      grip.orb([0, digit * 0.054, 0.071], [0.082, 0.029, 0.043], scale);
    }
    webbing.finish(`Webbing${suffix}`);
    grip.finish(`Fist${suffix}`);
  }
  const staff = joint(limbs[0].hand, "Tidepiercer", [0, 0, 0.043]);
  staff.rotation.set(0.16, 0, 0.121);
  const spear = new Sculpt(staff, metal)
    .cord(
      [
        [0, -0.58, 0],
        [0, 0, 0],
        [0, 0.836, 0],
      ],
      0.036,
      lord ? lapis : leather,
    )
    .shard([0, -0.556, 0], [0.055, 0.107, 0.052], brass);
  for (const level of [-0.457, -0.144, 0.126, 0.626, 0.714])
    spear.loft(
      [
        [level, 0.052, 0.052],
        [level + 0.039, 0.052, 0.052],
      ],
      brass,
    );
  if (mystic) antlers(spear, [0, 0.704, 0], 0.84);
  else
    spear.shard([0, 0.96, 0], [0.098, 0.271, 0.052], lord ? brass : "#c9e8f4");
  if (lord)
    for (const side of sides)
      spear.sweep(
        [
          [0, 0.677, 0, 0.054],
          [side * 0.146, 0.804, 0, 0.047],
          [side * 0.189, 0.927, 0, 0.036],
          [side * 0.173, 1.123, 0, 0.001],
        ],
        brass,
      );
  spear.finish(mystic ? "CoralCrozier" : "Harpoon");
  new Sculpt(staff, frost)
    .shard(
      [0, mystic ? 0.937 : 0.894, 0.046],
      [mystic ? 0.074 : 0.044, 0.127, 0.031],
      ivory,
    )
    .finish("BrinePearl");
  return { root, clips: bipedClips(root, mystic ? "ritual" : "thrust") };
}
