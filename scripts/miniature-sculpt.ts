import {
  AnimationClip,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  Euler,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  OctahedronGeometry,
  Quaternion,
  QuaternionKeyframeTrack,
  SphereGeometry,
  TubeGeometry,
  Uint8BufferAttribute,
  Vector3,
  VectorKeyframeTrack,
} from "three";
import {
  mergeGeometries,
  mergeVertices,
} from "three/addons/utils/BufferGeometryUtils.js";

export type Point = [number, number, number];
type Ring = [height: number, width: number, depth: number, forward?: number];
type Surface = (across: number, along: number) => Point;
const cloth = new MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.91,
  side: DoubleSide,
});
const enamel = new MeshStandardMaterial({
  vertexColors: true,
  metalness: 0.48,
  roughness: 0.36,
});
const glow = new MeshStandardMaterial({
  vertexColors: true,
  emissive: "#56e9ff",
  emissiveIntensity: 1.35,
});
const fire = new MeshStandardMaterial({
  vertexColors: true,
  emissive: "#ff7216",
  emissiveIntensity: 1.7,
});
export const brass = "#edb856";
export const bronze = "#985121";
export const ink = "#131624";
export const steel = "#425673";
export const metal = enamel;
export const frost = glow;
export const ember = fire;

export function luminous(color: string, intensity = 1.25) {
  return new MeshStandardMaterial({
    vertexColors: true,
    emissive: color,
    emissiveIntensity: intensity,
    side: DoubleSide,
  });
}

export function joint(parent: Object3D, name: string, position: Point) {
  const node = new Group();
  node.name = name;
  node.position.set(...position);
  parent.add(node);
  return node;
}

function surface(across: number, along: number, point: Surface) {
  const positions: number[] = [];
  const indices: number[] = [];
  for (let row = 0; row <= along; row++) {
    for (let col = 0; col <= across; col++) {
      const index = positions.length / 3;
      positions.push(...point(col / across, row / along));
      if (row === along || col === across) continue;
      const below = index + across + 1;
      indices.push(index, index + 1, below, below, index + 1, below + 1);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  const welded = mergeVertices(geometry);
  welded.computeVertexNormals();
  return welded;
}

export class Sculpt {
  private readonly pieces: BufferGeometry[] = [];
  constructor(
    private readonly parent: Object3D,
    private readonly material = cloth,
  ) {}

  private add(geometry: BufferGeometry, color: string) {
    geometry.deleteAttribute("uv");
    const positions = geometry.getAttribute("position");
    const colors = new Uint8BufferAttribute(
      new Uint8Array(positions.count * 3),
      3,
      true,
    );
    const pigment = new Color(color);
    geometry.computeBoundingBox();
    const { min, max } = geometry.boundingBox!;
    for (let index = 0; index < positions.count; index++) {
      const rise = (positions.getY(index) - min.y) / (max.y - min.y || 1);
      const light = 0.66 + rise * 0.34;
      colors.setXYZ(
        index,
        pigment.r * light,
        pigment.g * light,
        pigment.b * light,
      );
    }
    geometry.setAttribute("color", colors);
    this.pieces.push(geometry.index ? geometry : mergeVertices(geometry));
    return this;
  }

  loft(rings: Ring[], color: string, offset: Point = [0, 0, 0], pleats = 0) {
    return this.add(
      surface(pleats ? 32 : 16, rings.length - 1, (around, along) => {
        const [height, width, depth, forward = 0] =
          rings[Math.round(along * (rings.length - 1))];
        const angle = around * Math.PI * 2;
        const fold = 1 + pleats * Math.cos(angle * 8);
        return [
          Math.sin(angle) * width * fold + offset[0],
          height + offset[1],
          Math.cos(angle) * depth * fold + forward + offset[2],
        ];
      }),
      color,
    );
  }

  orb(position: Point, size: Point, color: string, tilt = 0) {
    return this.add(
      new SphereGeometry(1, 12, 8)
        .scale(...size)
        .rotateZ(tilt)
        .translate(...position),
      color,
    );
  }

  shard(position: Point, size: Point, color: string, tilt = 0) {
    return this.add(
      new OctahedronGeometry(1)
        .scale(...size)
        .rotateZ(tilt)
        .translate(...position),
      color,
    );
  }

  cord(points: Point[], width: number, color: string) {
    const curve = new CatmullRomCurve3(
      points.map((point) => new Vector3(...point)),
    );
    return this.add(
      new TubeGeometry(curve, points.length * 2, width, 5),
      color,
    );
  }

  sweep(knots: [...Point, number][], color: string, thickness = 1, facets = 8) {
    const path = knots.map(
      ([across, up, forward]) => new Vector3(across, up, forward),
    );
    const axis = new Vector3(1, 0, 0);
    const frames = path.map((center, index) => {
      const direction = path[Math.min(index + 1, path.length - 1)]
        .clone()
        .sub(path[Math.max(0, index - 1)])
        .normalize();
      if (Math.abs(axis.dot(direction)) > 0.99) axis.set(0, 1, 0);
      axis.addScaledVector(direction, -axis.dot(direction)).normalize();
      const radius = knots[index][3];
      return {
        center,
        width: axis.clone().multiplyScalar(radius),
        depth: direction.cross(axis).multiplyScalar(radius * thickness),
      };
    });
    return this.add(
      surface(facets, frames.length - 1, (around, along) => {
        const frame = frames[Math.round(along * (frames.length - 1))];
        const angle = around * Math.PI * 2;
        return frame.center
          .clone()
          .addScaledVector(frame.width, Math.cos(angle))
          .addScaledVector(frame.depth, Math.sin(angle))
          .toArray();
      }),
      color,
    );
  }

  fabric(point: Surface, color: string, rows = 8) {
    return this.add(surface(28, rows, point), color);
  }

  finish(name: string) {
    const mesh = new Mesh(mergeGeometries(this.pieces)!, this.material);
    mesh.name = name;
    this.parent.add(mesh);
    return mesh;
  }
}

export function animate(
  root: Object3D,
  name: string,
  times: number[],
  poses: Record<string, Point[]>,
  shift?: Point[],
) {
  const tracks = Object.entries(poses).map(([part, keys]) => {
    const node = root.getObjectByName(part);
    if (!node || keys.length !== times.length)
      throw new Error(`Invalid ${name} track for ${part}`);
    return new QuaternionKeyframeTrack(
      `${part}.quaternion`,
      times,
      keys.flatMap((angles) =>
        node.quaternion
          .clone()
          .multiply(new Quaternion().setFromEuler(new Euler(...angles)))
          .toArray(),
      ),
    );
  });
  if (!shift) return new AnimationClip(name, -1, tracks);
  const origin = root.getObjectByName("hips")!.position;
  const translation = new VectorKeyframeTrack(
    "hips.position",
    times,
    shift.flatMap((point) => new Vector3(...point).add(origin).toArray()),
  );
  return new AnimationClip(name, -1, [...tracks, translation]);
}

export function stride(root: Object3D) {
  const centered: Point = [0, 0, 0];
  const lift: Point = [0, 0.045, 0];
  const bend: Point = [0.97, 0, 0];
  const forward: Point = [-0.54, 0, 0];
  const back: Point = [0.51, 0, 0];
  return animate(
    root,
    "Walk",
    [0, 0.18, 0.36, 0.54, 0.72],
    {
      chest: [
        [0.12, 0.24, 0],
        [0.18, 0, 0.04],
        [0.12, -0.24, 0],
        [0.18, 0, -0.04],
        [0.12, 0.24, 0],
      ],
      thighRight: [forward, centered, back, forward, forward],
      thighLeft: [back, forward, forward, centered, back],
      shinRight: [centered, centered, centered, bend, centered],
      shinLeft: [centered, bend, centered, centered, centered],
      armLeft: [forward, centered, back, centered, forward],
      armRight: [back, centered, forward, centered, back],
    },
    [centered, lift, centered, lift, centered],
  );
}
