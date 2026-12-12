import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { Group } from "three";
import { arenaPalette } from "../apps/client/src/routes/battle/-presentation/arena-palette";
import { exportGlb } from "./original-model-export";
import {
  Sculpt,
  brass,
  ink,
  joint,
  luminous,
  metal,
  type Point,
} from "./miniature-sculpt";

type Theme = keyof typeof arenaPalette;
const directory = resolve(
  import.meta.dir,
  "../apps/client/public/models/arenas",
);
const tau = Math.PI * 2;
const slate = "#323249",
  ochre = "#865937";

function outcrop(sculpt: Sculpt, theme: Theme, center: Point, scale: number) {
  const [across, up, forward] = center;
  const colors = arenaPalette[theme];
  for (let branch = 0; branch < 7; branch++) {
    const angle = branch * 2.39;
    const reach = scale * (0.223 + 0.026 * branch);
    const rise = scale * (0.32 + 0.129 * (branch % 4));
    const lateral = Math.cos(angle) * reach,
      depth = Math.sin(angle) * reach;
    const color =
      branch % 2
        ? colors.accent
        : theme === "forest"
          ? "#b6d247"
          : theme === "tides"
            ? "#ffab80"
            : colors.stone;
    if (theme === "tides") {
      const tip: Point = [across + lateral, up + rise, forward + depth];
      sculpt
        .cord(
          [
            center,
            [across + lateral * 0.46, up + rise * 0.61, forward + depth * 0.62],
            tip,
          ],
          scale * 0.032,
          color,
        )
        .orb(tip, [scale * 0.047, scale * 0.046, scale * 0.047], color)
        .sweep(
          [
            [
              across + lateral * 0.44,
              up + rise * 0.53,
              forward + depth * 0.6,
              scale * 0.024,
            ],
            [
              across + lateral * 0.74,
              up + rise * 0.63,
              forward + depth * 0.82,
              scale * 0.027,
            ],
            [
              across + lateral * 0.79,
              up + rise * 0.79,
              forward + depth * 0.97,
              scale * 0.008,
            ],
          ],
          color,
        );
    } else if (theme === "forest") {
      sculpt.sweep(
        [
          [...center, 0.012],
          [
            across + lateral * 0.54,
            up + rise * 0.83,
            forward + depth * 0.39,
            scale * 0.123,
          ],
          [
            across + lateral * 0.82,
            up + rise,
            forward + depth * 0.71,
            scale * 0.079,
          ],
          [
            across + lateral * 1.164,
            up + rise * 0.93,
            forward + depth * 1.1,
            0.002,
          ],
        ],
        color,
        0.45,
        5,
      );
    } else {
      sculpt.sweep(
        [
          [...center, scale * 0.098],
          [
            across + lateral * 0.32,
            up + rise * 0.267,
            forward + depth * 0.31,
            scale * 0.143,
          ],
          [
            across + lateral * 0.69,
            up + rise * 0.748,
            forward + depth * 0.66,
            scale * 0.093,
          ],
          [across + lateral, up + rise, forward + depth, 0.002],
        ],
        branch % 3 ? slate : color,
        0.87,
        5,
      );
    }
  }
}

function arena(theme: Theme) {
  const colors = arenaPalette[theme];
  const root = new Group();
  root.name = theme;
  const glow = luminous(colors.light, 1.55);
  const shrine = joint(root, "Shrine", [0, 0, 0]);
  const base = new Sculpt(shrine);
  const trim = new Sculpt(shrine, metal);
  const flame = new Sculpt(shrine, glow);
  base
    .loft(
      [
        [-0.583, 0.374, 0.374],
        [-0.188, 0.557, 0.557],
        [0.146, 0.557, 0.557],
        [0.244, 0.448, 0.448],
        [0.312, 0.443, 0.443],
        [0.673, 0.317, 0.317],
        [0.826, 0.512, 0.512],
        [0.91, 0.509, 0.509],
        [0.993, 0.342, 0.342],
        [0.958, 0.001, 0.001],
      ],
      slate,
      [0, 0, 0],
      0.081,
    )
    .loft(
      [
        [0.267, 0.438, 0.438],
        [0.326, 0.443, 0.443],
        [0.678, 0.341, 0.341],
      ],
      colors.alternate,
      [0, 0, 0],
      0.036,
    );
  for (const [level, width] of [
    [-0.123, 0.578],
    [0.217, 0.497],
    [0.691, 0.391],
    [0.861, 0.554],
  ]) {
    trim.loft(
      [
        [level - 0.046, width, width],
        [level, width + 0.024, width + 0.024],
        [level + 0.046, width, width],
      ],
      colors.trim,
    );
  }
  for (let pillar = 0; pillar < 8; pillar++) {
    const angle = (pillar * tau) / 8;
    const across = Math.sin(angle),
      forward = Math.cos(angle);
    trim.sweep(
      [
        [across * 0.443, 0.26, forward * 0.443, 0.06],
        [across * 0.391, 0.447, forward * 0.391, 0.043],
        [across * 0.351, 0.674, forward * 0.351, 0.079],
      ],
      colors.trim,
      1,
      5,
    );
    if (pillar % 2 === 0) {
      trim.sweep(
        [
          [across * 0.338, 0.926, forward * 0.338, 0.063],
          [across * 0.431, 1.065, forward * 0.431, 0.051],
          [across * 0.393, 1.264, forward * 0.393, 0.001],
        ],
        colors.trim,
      );
      flame.shard(
        [across * 0.46, 0.486, forward * 0.46],
        [0.069, 0.114, 0.066],
        colors.light,
      );
    }
  }
  if (theme === "ashen" || theme === "crypt") {
    for (let index = 0; index < 9; index++) {
      const angle = (index * tau) / 9;
      const across = Math.sin(angle),
        forward = Math.cos(angle);
      flame.sweep(
        [
          [0, 0.926, 0, 0.139],
          [across * 0.218, 1.12, forward * 0.218, 0.151],
          [across * 0.144, 1.394, forward * 0.177, 0.089],
          [
            across * 0.217 - 0.113,
            1.512 + (index % 4) * 0.087,
            forward * 0.113,
            0.001,
          ],
        ],
        index % 2 ? colors.accent : colors.light,
      );
    }
  } else {
    flame.shard([0, 1.47, 0], [0.237, 0.476, 0.237], colors.light);
    const halo: Point[] = [];
    for (let point = 0; point <= 24; point++) {
      const angle = (point * tau) / 24;
      halo.push([
        Math.cos(angle) * 0.46,
        1.409 + Math.sin(angle) * 0.444,
        -0.165,
      ]);
    }
    trim.cord(halo, 0.029, colors.trim);
    for (const side of [-1, 1])
      trim.shard([side * 0.463, 1.41, -0.166], [0.082, 0.162, 0.079], brass);
  }
  for (const side of [-1, 1])
    outcrop(base, theme, [side * 0.413, 0.036, 0.207], 0.682);
  base.finish("Sanctuary");
  trim.finish("Crown");
  flame.finish("Votive");

  const obstacle = joint(root, "Obstacle", [0, 0, 0]);
  const ruin = new Sculpt(obstacle);
  ruin
    .loft(
      [
        [0, 0.916, 0.794],
        [0.168, 0.949, 0.851],
        [0.26, 0.797, 0.756],
        [0.269, 0.01, 0.01],
      ],
      slate,
    )
    .loft(
      [
        [0.17, 0.899, 0.801],
        [0.219, 0.889, 0.781],
      ],
      colors.trim,
    )
    .loft(
      [
        [0.25, 0.581, 0.587],
        [0.386, 0.617, 0.621],
        [0.49, 0.568, 0.556],
        [0.841, 0.491, 0.47],
        [0.87, 0.003, 0.003],
      ],
      colors.stone,
      [0, 0, 0],
      0.081,
    )
    .loft(
      [
        [0.444, 0.618, 0.594],
        [0.508, 0.604, 0.594],
      ],
      ochre,
    );
  for (let ridge = 0; ridge < 8; ridge++) {
    const angle = (ridge * tau) / 8;
    const across = Math.cos(angle),
      forward = Math.sin(angle);
    ruin.sweep(
      [
        [across * 0.488, 0.346, forward * 0.488, 0.096],
        [across * 0.519, 0.622, forward * 0.519, 0.099],
        [across * 0.431, 0.775 + (ridge % 3) * 0.093, forward * 0.433, 0.083],
        [across * 0.377, 0.87 + (ridge % 3) * 0.109, forward * 0.381, 0.002],
      ],
      ridge % 3 ? colors.alternate : slate,
      0.94,
      5,
    );
    ruin.shard(
      [across * 0.778, 0.243, forward * 0.698],
      [0.19, 0.162, 0.184],
      ridge % 2 ? colors.alternate : slate,
    );
  }
  for (const side of [-1, 1])
    outcrop(ruin, theme, [side * 0.566, 0.257, 0.324], 0.74);
  ruin
    .cord(
      [
        [-0.071, 0.875, -0.389],
        [0.058, 0.874, -0.19],
        [-0.117, 0.874, 0.075],
        [0.024, 0.873, 0.335],
      ],
      0.024,
      ink,
    )
    .finish("Fragments");
  new Sculpt(obstacle, glow)
    .shard([0, 0.643, 0.599], [0.092, 0.142, 0.057], colors.light)
    .finish("WardStone");

  const crest = joint(root, "Crest", [0, 0, 0]);
  const face = new Sculpt(crest);
  const light = new Sculpt(crest, glow);
  for (const side of [-1, 1]) {
    face
      .sweep(
        [
          [0, 0.041, 0, 0.082],
          [side * 0.767, 0.043, 0, 0.061],
          [side * 1.279, 0.038, 0, 0.006],
        ],
        colors.trim,
      )
      .sweep(
        [
          [side * 0.102, -0.265, 0, 0.039],
          [side * 0.427, -0.114, 0, 0.063],
          [side * 0.982, -0.062, 0, 0.001],
        ],
        colors.trim,
      )
      .shard([side * 0.67, 0.031, 0.062], [0.079, 0.139, 0.051], colors.trim);
    light.shard(
      [side * 0.41, 0.039, 0.062],
      [0.042, 0.074, 0.041],
      colors.light,
    );
  }
  face
    .shard([0, 0, 0], [0.328, 0.511, 0.143], colors.trim)
    .shard([0, 0, 0.086], [0.252, 0.384, 0.109], ink)
    .shard([0, 0, 0.163], [0.174, 0.268, 0.071], colors.trim)
    .finish("Filigree");
  light
    .shard([0, 0, 0.239], [0.086, 0.173, 0.043], colors.light)
    .finish("Inlay");
  return root;
}

await mkdir(directory, { recursive: true });
for (const theme of Object.keys(arenaPalette) as Theme[]) {
  const bytes = await exportGlb(arena(theme), []);
  await writeFile(resolve(directory, `${theme}.glb`), bytes);
  console.log(`Created ${theme}.glb (${bytes.length} bytes)`);
}
