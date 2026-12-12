import { type Object3D } from "three";
import { Sculpt, type Point } from "../miniature-sculpt";

export function fan(
  parent: Object3D,
  name: string,
  center: Point,
  tips: Point[],
  color: string,
  edge: string,
  width: number,
) {
  const sail = new Sculpt(parent);
  for (const [index, tip] of tips.entries()) {
    const adjacent = tips[index + 1];
    sail.sweep(
      [
        [...center, width * 1.25],
        [
          (center[0] + tip[0]) / 2,
          (center[1] + tip[1]) / 2,
          (center[2] + tip[2]) / 2,
          width * 0.68,
        ],
        [...tip, 0.001],
      ],
      edge,
      1,
      6,
    );
    if (!adjacent) continue;
    sail.fabric(
      (across, along) => {
        const span = (1 - Math.sin(across * Math.PI) * 0.154) * along * 0.943;
        const position = (axis: number) =>
          center[axis] +
          (tip[axis] * (1 - across) + adjacent[axis] * across - center[axis]) *
            span;
        return [
          position(0),
          position(1),
          position(2) - Math.sin(across * Math.PI) * width * along * 3,
        ];
      },
      color,
      3,
    );
  }
  sail.finish(name);
}
