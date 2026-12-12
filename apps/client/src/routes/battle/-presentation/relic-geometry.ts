import {
  CatmullRomCurve3,
  CylinderGeometry,
  ExtrudeGeometry,
  Shape,
  TubeGeometry,
  Vector3,
} from "three";

export function filigree(path: [number, number, number][], radius: number) {
  const curve = new CatmullRomCurve3(
    path.map((point) => new Vector3(...point)),
  );
  return new TubeGeometry(curve, path.length * 3, radius, 6);
}

export function robePanel(top: number, bottom: number, length: number) {
  const fabric = new CylinderGeometry(top, bottom, length, 48, 4, true);
  const positions = fabric.getAttribute("position");
  for (let index = 0; index < positions.count; index++) {
    const across = positions.getX(index),
      forward = positions.getZ(index),
      height = positions.getY(index);
    const fold = Math.cos(12 * Math.atan2(across, forward));
    const flare = 1 + fold * 0.046;
    positions.setXYZ(
      index,
      across * flare,
      height + fold * 0.011,
      forward * flare * 0.84,
    );
  }
  fabric.computeVertexNormals();
  return fabric;
}

export function relicBlade(name: string) {
  const edge = new Shape();
  edge.moveTo(-0.066, 0.154);
  if (name === "ashen-falchion") {
    edge.quadraticCurveTo(-0.117, 0.554, -0.295, 0.929);
    edge.quadraticCurveTo(-0.116, 0.87, -0.051, 0.681);
    edge.lineTo(-0.013, 0.732);
    edge.quadraticCurveTo(0.047, 0.528, 0.067, 0.154);
  } else if (name === "stormfang-blade") {
    edge.lineTo(-0.136, 0.489);
    edge.lineTo(-0.06, 0.436);
    edge.lineTo(-0.14, 0.751);
    edge.lineTo(-0.046, 0.684);
    edge.lineTo(0.056, 1.076);
    edge.lineTo(0.105, 0.543);
    edge.lineTo(0.036, 0.597);
    edge.lineTo(0.091, 0.26);
    edge.lineTo(0.069, 0.154);
  } else {
    const breadth = name === "sunforged-greatsword" ? 0.126 : 0.091;
    edge.lineTo(-breadth, 0.286);
    edge.lineTo(-breadth * 0.72, 0.763);
    edge.lineTo(-breadth, 0.809);
    edge.lineTo(0, 1.104);
    edge.lineTo(breadth, 0.809);
    edge.lineTo(breadth * 0.72, 0.763);
    edge.lineTo(breadth, 0.286);
    edge.lineTo(0.066, 0.154);
  }
  edge.closePath();
  return new ExtrudeGeometry(edge, {
    depth: 0.028,
    bevelThickness: 0.014,
    bevelSize: 0.008,
    bevelSegments: 1,
    curveSegments: 8,
  }).translate(0, 0, -0.014);
}
