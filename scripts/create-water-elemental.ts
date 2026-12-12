import * as THREE from "three";
import { writeOriginalModel } from "./original-model-export";
import { Sculpt, frost, type Point } from "./miniature-sculpt";

// Original geometry with transform animation; no textures or external services.
const root = new THREE.Group();
root.name = "Water_Elemental";
const body = new THREE.Group();
body.name = "Current";
root.add(body);
const water = new THREE.MeshStandardMaterial({
  color: 0x209cbe,
  roughness: 0.22,
  metalness: 0.12,
  flatShading: true,
});
const deep = new THREE.MeshStandardMaterial({
  color: 0x165593,
  roughness: 0.3,
  flatShading: true,
});
const foam = new THREE.MeshStandardMaterial({
  color: 0xc0f7ee,
  roughness: 0.4,
  emissive: 0x164a51,
  flatShading: true,
});
const dark = new THREE.MeshStandardMaterial({
  color: 0x07364c,
  roughness: 0.3,
});
const core = new THREE.MeshStandardMaterial({
  color: 0xc4ffee,
  emissive: 0x65eace,
  emissiveIntensity: 0.7,
  roughness: 0.3,
});
function mesh(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  name: string,
  x: number,
  y: number,
  z: number,
  scale?: [number, number, number],
) {
  const result = new THREE.Mesh(geometry, material);
  result.name = name;
  result.position.set(x, y, z);
  if (scale) result.scale.set(...scale);
  parent.add(result);
  return result;
}
const cone = (top: number, bottom: number, height: number) =>
  new THREE.CylinderGeometry(top, bottom, height, 8);
const profile = [
  [0.13, 0],
  [0.2, 0.13],
  [0.31, 0.3],
  [0.48, 0.55],
  [0.58, 0.78],
  [0.57, 0.97],
  [0.4, 1.05],
].map(([radius, height]) => new THREE.Vector2(radius!, height!));
const currentGeometry = new THREE.LatheGeometry(profile, 28).toNonIndexed();
currentGeometry.computeVertexNormals();
mesh(body, currentGeometry, water, "Rising_current", 0, 0.18, 0);
mesh(
  body,
  new THREE.IcosahedronGeometry(0.48, 1),
  water,
  "Crest_head",
  0,
  1.68,
  0,
  [0.8, 1, 0.82],
);
mesh(
  body,
  new THREE.ConeGeometry(0.22, 0.65, 6),
  water,
  "Swept_crest",
  0.13,
  2.07,
  -0.09,
).rotation.z = -0.28;
mesh(
  body,
  new THREE.IcosahedronGeometry(0.17, 1),
  core,
  "Heart_of_the_tide",
  0,
  1.1,
  0.51,
  [0.8, 1, 0.6],
);
const crest = new Sculpt(body);
const glints = new Sculpt(body, frost);
for (const side of [-1, 1]) {
  const arm = new THREE.Group();
  arm.name = side < 0 ? "Arm_Left" : "Arm_Right";
  arm.position.set(side * 0.54, 1.28, 0);
  body.add(arm);
  const foamClaws = new Sculpt(arm);
  for (let digit = 0; digit < 4; digit++) {
    const across = side * (0.09 + digit * 0.093);
    foamClaws
      .shard(
        [across, -0.66 + digit * 0.016, 0.22],
        [0.073, 0.224, 0.078],
        "#8df2f9",
        side * 0.28,
      )
      .shard(
        [across, -0.792 + digit * 0.016, 0.22],
        [0.039, 0.102, 0.046],
        "#c4fff9",
        side * 0.28,
      );
  }
  foamClaws
    .cord(
      [
        [side * 0.032, 0.17, 0.092],
        [side * 0.242, 0.29, 0],
        [side * 0.39, 0.35, -0.1],
        [side * 0.431, 0.56, -0.147],
      ],
      0.061,
      "#4fdde9",
    )
    .orb([side * 0.458, 0.601, -0.15], [0.054, 0.091, 0.057], "#9afffc")
    .finish(`${arm.name}_Surge`);
  crest
    .shard(
      [side * 0.174, 1.842, 0.32],
      [0.222, 0.089, 0.104],
      "#106885",
      side * 0.45,
    )
    .shard(
      [side * 0.241, 1.517, 0.255],
      [0.126, 0.244, 0.097],
      "#226bb1",
      -0.51 * side,
    )
    .cord(
      [
        [0, 0.885, 0.598],
        [side * 0.287, 1.112, 0.453],
        [side * 0.392, 1.32, 0.288],
        [side * 0.569, 1.41, 0.11],
      ],
      0.05,
      "#81ebe9",
    );
  for (let tier = 0; tier < 3; tier++) {
    const position: Point = [
      side * (0.121 + tier * 0.113),
      2.07 - tier * 0.107,
      0.129 - tier * 0.112,
    ];
    crest.shard(
      position,
      [0.118, 0.36, 0.158],
      "#53cfdf",
      -side * (tier * 0.217 + 0.12),
    );
    glints.shard(
      [position[0], position[1], position[2] + 0.125],
      [0.059, 0.203, 0.051],
      "#cbffff",
      -side * (tier * 0.217 + 0.12),
    );
  }
  glints.shard(
    [side * 0.153, 1.74, 0.382],
    [0.072, 0.024, 0.018],
    "#e5ffff",
    0.176 * side,
  );
  mesh(
    arm,
    new THREE.IcosahedronGeometry(0.26, 1),
    water,
    `${arm.name}_shoulder`,
    side * 0.03,
    0,
    0,
  );
  mesh(
    arm,
    cone(0.16, 0.24, 0.52),
    water,
    `${arm.name}_forearm`,
    side * 0.13,
    -0.26,
    0.06,
  ).rotation.z = side * 0.3;
  mesh(
    arm,
    new THREE.IcosahedronGeometry(0.25, 1),
    deep,
    `${arm.name}_fist`,
    side * 0.22,
    -0.48,
    0.1,
    [1, 1.2, 1],
  );
  mesh(
    body,
    new THREE.BoxGeometry(0.16, 0.065, 0.065),
    dark,
    `Eye_${side}`,
    side * 0.16,
    1.73,
    0.346,
  ).rotation.z = side * 0.14;
  mesh(
    body,
    new THREE.ConeGeometry(0.1, 0.31, 5),
    foam,
    `Fin_${side}`,
    side * 0.34,
    1.8,
    -0.08,
  ).rotation.z = -side * 0.62;
}
crest.finish("CrownOfWaves");
glints.finish("SeaGlass");
const vortex = new Sculpt(body);
for (let strand = 0; strand < 6; strand++) {
  const jet = (height: number): Point => {
    const angle = height * 6.5 + (strand * Math.PI) / 3;
    const radius = 0.178 + height * 0.46;
    return [Math.sin(angle) * radius, 0.173 + height, Math.cos(angle) * radius];
  };
  vortex.cord(
    Array.from({ length: 19 }, (_, index) => jet(index / 18)),
    0.042,
    strand % 2 ? "#4be3e7" : "#1377b5",
  );
  vortex.orb(jet(1.02), [0.064, 0.098, 0.068], "#9dfff6");
}
vortex.finish("Riptide");
for (let level = 0; level < 3; level++) {
  const swirl = mesh(
    body,
    new THREE.TorusGeometry(0.23 + level * 0.14, 0.046, 4, 14, Math.PI * 1.63),
    foam,
    `Foam_ring_${level}`,
    0,
    0.25 + level * 0.3,
    0,
  );
  swirl.rotation.set(Math.PI / 2, level * 0.12, level * 1.9);
}
for (let index = 0; index < 5; index++) {
  const angle = (index / 5) * Math.PI * 2;
  mesh(
    body,
    new THREE.IcosahedronGeometry(0.065, 0),
    foam,
    `Spray_${index}`,
    Math.cos(angle) * 0.78,
    0.6 + index * 0.2,
    Math.sin(angle) * 0.48,
    [0.65, 1.4, 0.65],
  );
}
function rotations(
  name: string,
  values: [number, number, number][],
  times: number[],
) {
  return new THREE.QuaternionKeyframeTrack(
    `${name}.quaternion`,
    times,
    values.flatMap((euler) =>
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...euler)).toArray(),
    ),
  );
}
const times = [0, 0.35, 0.7, 1.2];
const animations = [
  new THREE.AnimationClip("Walk", 1, [
    rotations(
      "Riptide",
      [0, 1, 2, 3, 4].map((phase) => [0, (phase * Math.PI) / 2, 0]),
      [0, 0.25, 0.5, 0.75, 1],
    ),
    rotations(
      "Current",
      [
        [0.09, 0, 0],
        [0.16, 0, 0.06],
        [0.09, 0, 0],
        [0.16, 0, -0.06],
        [0.09, 0, 0],
      ],
      [0, 0.25, 0.5, 0.75, 1],
    ),
    new THREE.VectorKeyframeTrack(
      "Current.position",
      [0, 0.5, 1],
      [0, 0, 0, 0, 0.1, 0, 0, 0, 0],
    ),
  ]),
  new THREE.AnimationClip("Idle", 2.4, [
    rotations(
      "Riptide",
      [0, 1, 2, 3, 4].map((phase) => [0, (Math.PI * phase) / 2, 0]),
      [0, 0.6, 1.2, 1.8, 2.4],
    ),
    new THREE.VectorKeyframeTrack(
      "Current.position",
      [0, 1.2, 2.4],
      [0, 0, 0, 0, 0.08, 0, 0, 0, 0],
    ),
    rotations(
      "Arm_Left",
      [
        [0, 0, 0],
        [0.1, 0, 0.09],
        [0, 0, 0],
      ],
      [0, 1.2, 2.4],
    ),
    rotations(
      "Arm_Right",
      [
        [0, 0, 0],
        [-0.1, 0, -0.09],
        [0, 0, 0],
      ],
      [0, 1.2, 2.4],
    ),
  ]),
  new THREE.AnimationClip("Attack", 1.2, [
    rotations(
      "Arm_Right",
      [
        [0, 0, 0],
        [-1.5, 0, -0.25],
        [-0.8, 0, 0.15],
        [0, 0, 0],
      ],
      times,
    ),
    rotations(
      "Current",
      [
        [0, 0, 0],
        [0.12, -0.25, 0],
        [-0.1, 0.2, 0],
        [0, 0, 0],
      ],
      times,
    ),
  ]),
  new THREE.AnimationClip("Cast", 1.2, [
    rotations(
      "Arm_Right",
      [
        [0, 0, 0],
        [0, 0, -1.7],
        [0, 0, -1.5],
        [0, 0, 0],
      ],
      times,
    ),
    rotations(
      "Arm_Left",
      [
        [0, 0, 0],
        [0, 0, 1.7],
        [0, 0, 1.5],
        [0, 0, 0],
      ],
      times,
    ),
  ]),
  new THREE.AnimationClip("Hit", 0.5, [
    rotations(
      "Current",
      [
        [0, 0, 0],
        [-0.2, 0, 0.14],
        [0, 0, 0],
      ],
      [0, 0.16, 0.5],
    ),
  ]),
  new THREE.AnimationClip("Death", 1.2, [
    new THREE.VectorKeyframeTrack(
      "Current.scale",
      [0, 0.4, 1.2],
      [1, 1, 1, 1.1, 0.65, 1.1, 1.35, 0.045, 1.35],
    ),
    new THREE.VectorKeyframeTrack(
      "Current.position",
      [0, 1.2],
      [0, 0, 0, 0, -0.06, 0],
    ),
  ]),
];
await writeOriginalModel("Water_Elemental.glb", root, animations);
