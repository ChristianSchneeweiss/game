import { BufferGeometry, Color, Float32BufferAttribute, Vector3 } from "three";
import { spellColors, type CastEffect } from "./spell-appearance";

type Point = [number, number, number];
type Stroke = (time: number) => Point;
const tau = Math.PI * 2;
const white = "#fffbe3";

class Ribbons {
  private positions: number[] = [];
  private colors: number[] = [];
  private indices: number[] = [];

  stroke(
    steps: number,
    path: Stroke,
    width: number,
    color: string,
    tip = white,
    vertical = false,
  ) {
    const pigment = new Color(color);
    const highlight = new Color(tip);
    const shade = new Color();
    const side = new Vector3();
    let start = path(0);
    for (let index = 0; index <= steps; index++) {
      const progress = index / steps;
      if (index < steps) {
        const next = path((index + 1) / steps);
        if (vertical) side.set(0, 1, 0);
        else {
          const across = next[0] - start[0],
            rise = next[1] - start[1],
            depth = next[2] - start[2];
          side.set(0.7 * depth - rise, across, -0.7 * across);
          if (side.lengthSq() < 1e-10) side.set(1, 0, 0);
          side.normalize();
        }
      }
      const radius = width * (0.012 + Math.sin(Math.PI * progress) ** 0.69);
      const offset = this.positions.length / 3;
      for (const edge of [-1, 0, 1]) {
        this.positions.push(
          start[0] + edge * radius * side.x,
          start[1] + edge * radius * side.y,
          start[2] + edge * radius * side.z,
        );
        shade
          .copy(pigment)
          .lerp(highlight, edge === 0 ? 0.86 : progress * 0.28);
        this.colors.push(shade.r, shade.g, shade.b);
      }
      if (index < steps)
        for (const vertex of [offset, offset + 1])
          this.indices.push(
            vertex,
            vertex + 1,
            vertex + 3,
            vertex + 3,
            vertex + 1,
            vertex + 4,
          );
      if (index < steps) start = path((index + 1) / steps);
    }
  }

  geometry() {
    const geometry = new BufferGeometry();
    geometry.setAttribute(
      "position",
      new Float32BufferAttribute(this.positions, 3),
    );
    geometry.setAttribute("color", new Float32BufferAttribute(this.colors, 3));
    geometry.setIndex(this.indices);
    return geometry;
  }
}

export function meleeSweep(effect: CastEffect, distance: number) {
  const sweep = new Ribbons();
  const color = spellColors[effect];
  const length = Math.min(3.2, distance * 0.43);
  for (const layer of [0, 1, 2]) {
    sweep.stroke(
      24,
      (progress) => {
        const angle = (progress - 0.5) * 2.65;
        const reach = 1.24 - layer * 0.09;
        return [
          reach * Math.sin(angle),
          0.57 * Math.sin(angle) + layer * 0.09,
          reach * Math.cos(angle) - 1.08 - layer * 0.15,
        ];
      },
      layer === 0 ? 0.114 : 0.031,
      color,
      layer === 0 ? white : color,
      true,
    );
  }
  for (const side of [-1, 0, 1]) {
    sweep.stroke(
      12,
      (progress) => [
        side * (0.32 + progress * 0.17),
        side * 0.22 + 0.14 * Math.sin(progress * Math.PI),
        -length * (1 - progress),
      ],
      0.033,
      color,
    );
  }
  return sweep.geometry();
}

export function spellFlight(source: Point, target: Point, effect: CastEffect) {
  const electric = effect === "storm" || effect === "lightning";
  const bloom =
    effect === "leaves" || effect === "restore" || effect === "verdant";
  const trail = new Ribbons();
  const color = spellColors[effect];
  const distance = Math.hypot(source[0] - target[0], source[2] - target[2]);
  const bend = Math.min(distance * 0.24, bloom ? 1.39 : 0.85);
  const path: Stroke = (progress) => {
    const arc = Math.sin(progress * Math.PI);
    const kink = electric
      ? Math.sin(progress * 79) * Math.cos(progress * 27) * arc
      : 0;
    return [
      source[0] + (target[0] - source[0]) * progress + kink * 0.27,
      1.48 - 0.31 * progress + arc * (electric ? 0.23 : bend) + kink * 0.38,
      source[2] + (target[2] - source[2]) * progress + kink * 0.32,
    ];
  };
  const steps = electric ? 36 : 48;
  trail.stroke(steps, path, electric ? 0.069 : 0.093, color);
  for (const side of [-1, 1])
    trail.stroke(
      steps,
      (progress) => {
        const point = path(progress);
        const turn = progress * tau * (bloom ? 1.3 : 2.4);
        const radius =
          side * Math.sin(progress * Math.PI) * (electric ? 0.29 : 0.179);
        return [
          point[0] + radius * Math.sin(turn),
          point[1] + radius * Math.cos(turn),
          point[2] - radius * Math.sin(turn),
        ];
      },
      0.028,
      color,
      color,
    );
  const geometry = trail.geometry();
  const indices = geometry.index!.array.slice();
  const indicesPerStep = indices.length / steps;
  const indicesPerStrip = indicesPerStep / 3;
  for (let step = 0; step < steps; step++)
    for (let strip = 0; strip < 3; strip++) {
      const start = (strip * steps + step) * indicesPerStrip;
      geometry.index!.array.set(
        indices.subarray(start, start + indicesPerStrip),
        step * indicesPerStep + strip * indicesPerStrip,
      );
    }
  return { geometry, path, steps, electric, indicesPerStep };
}

export function spellImpact(effect: CastEffect) {
  const batch = new Ribbons();
  const color = spellColors[effect];
  const around = (
    count: number,
    draw: (angle: number, index: number) => void,
  ) => {
    for (let index = 0; index < count; index++)
      draw((tau * index) / count, index);
  };
  const polar = (angle: number, radius: number, height: number): Point => [
    radius * Math.cos(angle),
    height,
    radius * Math.sin(angle),
  ];
  const spiral = (
    count: number,
    turns: number,
    height: number,
    width: number,
  ) => {
    around(count, (angle, index) => {
      batch.stroke(
        40,
        (progress) =>
          polar(
            angle + turns * tau * progress,
            0.84 + 0.12 * Math.sin(progress * Math.PI),
            0.07 + progress * height + index * 0.066,
          ),
        width,
        color,
        white,
        true,
      );
    });
  };
  switch (effect) {
    case "fire":
    case "brand":
    case "chains":
      around(effect === "fire" ? 11 : 7, (angle, index) => {
        const rise = (effect === "fire" ? 1.25 : 0.72) + (index % 3) * 0.251;
        const flame: Stroke = (progress) =>
          polar(
            angle + 0.32 * progress + Math.sin(progress * 6) * 0.12,
            0.87 - 0.28 * progress + 0.11 * Math.sin(progress * 8),
            progress * rise,
          );
        batch.stroke(18, flame, 0.201, "#ff3505", "#ffc12d");
        batch.stroke(
          12,
          (progress) => flame(progress * 0.67),
          0.072,
          "#ff9514",
        );
      });
      if (effect === "brand")
        batch.stroke(
          8,
          (progress) => [
            0.63 * Math.cos(tau * progress),
            0.89 + 0.797 * Math.sin(tau * progress),
            0.69,
          ],
          0.081,
          color,
        );
      if (effect === "chains")
        around(19, (angle, index) => {
          batch.stroke(
            16,
            (progress) =>
              polar(
                angle + Math.cos(progress * tau) * 0.24,
                0.953 + Math.sin(progress * tau) * (index % 2 ? 0.041 : 0.135),
                0.771 +
                  0.324 * Math.sin(angle * 2) +
                  0.137 * Math.sin(progress * tau),
              ),
            0.052,
            "#b64928",
            "#ffdd8f",
          );
        });
      break;
    case "storm":
    case "lightning":
      around(effect === "storm" ? 5 : 3, (angle, index) => {
        const bolt: Stroke = (progress) =>
          polar(
            angle + 0.21 * Math.sin(progress * 37),
            0.82 + 0.194 * Math.cos(progress * 31 + angle),
            progress * (1.71 + 0.244 * index),
          );
        batch.stroke(12, bolt, 0.099, color);
        batch.stroke(12, bolt, 0.036, white);
      });
      if (effect === "storm") spiral(2, 0.92, 1.363, 0.049);
      break;
    case "roots":
    case "bark":
    case "stone":
    case "splinters":
      around(9, (angle, index) => {
        const rock = effect === "stone" || effect === "splinters";
        const width =
          effect === "stone" ? 0.259 : effect === "bark" ? 0.177 : 0.083;
        const rise = (effect === "bark" ? 1.239 : 0.55) + (index % 3) * 0.219;
        const vine: Stroke = (progress) =>
          polar(
            angle + (rock ? 0 : Math.sin(progress * 5.7) * 0.264),
            0.854 +
              (rock ? progress * 0.312 : 0.135 * Math.sin(progress * 4.17)),
            progress * rise,
          );
        batch.stroke(
          rock ? 3 : 14,
          vine,
          width,
          rock ? "#695246" : "#6c371e",
          rock ? color : "#c38d44",
        );
        if (!rock) {
          const [across, up, forward] = vine(0.844);
          batch.stroke(
            6,
            (progress) => [
              across + 0.293 * Math.cos(angle) * progress,
              up + progress * 0.209,
              forward + 0.343 * Math.sin(angle) * progress,
            ],
            0.097,
            "#3ea626",
            color,
          );
        }
      });
      break;
    case "leaves":
    case "verdant":
    case "restore":
    case "venom":
      spiral(2, 0.84, 1.26, 0.048);
      around(12, (angle, index) => {
        const height = 0.25 + (index % 4) * 0.398;
        batch.stroke(
          8,
          (progress) =>
            polar(
              angle + progress * 0.29,
              0.917 + 0.094 * Math.sin(progress * 3.14),
              height + progress * 0.32,
            ),
          effect === "venom" ? 0.123 : 0.078,
          color,
        );
      });
      if (effect === "restore" || effect === "leaves")
        around(3, (angle) => {
          const [across, up, forward] = polar(angle + 0.43, 0.81, 1.475);
          batch.stroke(
            4,
            (progress) => [across, up + progress * 0.496 - 0.248, forward],
            0.072,
            color,
          );
          batch.stroke(
            4,
            (progress) => [across + progress * 0.459 - 0.229, up, forward],
            0.072,
            color,
          );
        });
      break;
    case "water":
    case "torrent":
    case "soul":
    case "drain":
    case "arcane":
    case "wind":
    case "roar":
      spiral(
        effect === "torrent" ? 4 : 3,
        effect === "wind" ? 1.2 : 0.74,
        effect === "roar" ? 0.53 : 1.55,
        effect === "water" || effect === "torrent" ? 0.148 : 0.073,
      );
      if (effect === "arcane" || effect === "soul")
        around(5, (angle) => {
          batch.stroke(
            8,
            (progress) => polar(angle, 0.956, progress * 1.52),
            0.086,
            color,
          );
        });
      break;
    case "shield":
    case "bash":
      around(6, (angle) => {
        batch.stroke(
          8,
          (progress) =>
            polar(
              angle + 0.369 * Math.cos(tau * progress),
              0.918,
              0.851 + 0.667 * Math.sin(tau * progress),
            ),
          0.061,
          color,
        );
        batch.stroke(
          4,
          (progress) => polar(angle, 0.941, 0.404 + progress * 0.832),
          0.127,
          color,
        );
      });
      break;
    case "slash":
    case "blades":
    case "pierce":
    case "tide-spear":
    case "stun":
    case "rupture":
    case "verdict":
      if (effect === "stun") spiral(2, 0.694, 0.542, 0.053);
      if (effect === "blades") spiral(3, 0.85, 1.44, 0.104);
      if (effect === "verdict")
        batch.stroke(6, (progress) => [0, progress * 2.5, 0.69], 0.164, color);
      for (const side of effect === "slash" ||
      effect === "pierce" ||
      effect === "tide-spear"
        ? [1]
        : [-1, 1]) {
        batch.stroke(
          18,
          (progress) => [
            side * (progress * 2.184 - 1.092),
            0.255 + progress * 1.527,
            0.167 + Math.sin(progress * Math.PI) * 0.73,
          ],
          0.129,
          color,
        );
      }
      break;
  }
  return batch.geometry();
}
