import * as THREE from "three";
import { writeOriginalModel } from "./original-model-export";
import { Sculpt } from "./miniature-sculpt";

// Original low-poly stone body; limbs are rigid pieces joined by animated pivots.
const root = new THREE.Group();
root.name = "Moss_Golem";
const body = new THREE.Group();
body.name = "Stone_Body";
root.add(body);
const stone = new THREE.MeshStandardMaterial({
  color: 0x677477,
  roughness: 1,
  flatShading: true,
});
const darkStone = new THREE.MeshStandardMaterial({
  color: 0x353c44,
  roughness: 1,
  flatShading: true,
});
const moss = new THREE.MeshStandardMaterial({
  color: 0x4c7620,
  roughness: 1,
  flatShading: true,
});
const mossLight = new THREE.MeshStandardMaterial({
  color: 0x849846,
  roughness: 1,
  flatShading: true,
});
const crevice = new THREE.MeshStandardMaterial({
  color: 0x202e26,
  roughness: 1,
});
const glow = new THREE.MeshStandardMaterial({
  color: 0xdef3a0,
  emissive: 0x8ca653,
  emissiveIntensity: 1.8,
  roughness: 0.5,
});
function rock(
  parent: THREE.Object3D,
  name: string,
  size: number,
  position: [number, number, number],
  scale: [number, number, number],
  material: THREE.Material = stone,
) {
  const geometry = new THREE.DodecahedronGeometry(size, 0);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = name;
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  parent.add(mesh);
  return mesh;
}
rock(body, "Chest", 0.69, [0, 1.18, 0], [1.05, 0.95, 0.67]);
rock(body, "Waist", 0.42, [0, 0.73, 0], [1, 0.7, 0.7], darkStone);
rock(body, "Head", 0.38, [0, 1.93, 0.01], [1, 1, 0.85]);
const ridge = new Sculpt(body);
const lichen = new Sculpt(body);
for (const side of [-1, 1]) {
  const leg = new THREE.Group();
  leg.name = side < 0 ? "Stride_Left" : "Stride_Right";
  body.add(leg);
  rock(
    leg,
    `Leg_${side}`,
    0.3,
    [side * 0.29, 0.42, 0],
    [0.8, 1.2, 0.8],
    darkStone,
  );
  rock(leg, `Foot_${side}`, 0.3, [side * 0.32, 0.18, 0.12], [1.1, 0.64, 1.3]);
  const arm = new THREE.Group();
  arm.name = side < 0 ? "Arm_Left" : "Arm_Right";
  arm.position.set(side * 0.68, 1.39, 0);
  body.add(arm);
  rock(arm, `${arm.name}_shoulder`, 0.36, [0, 0, 0], [1, 1, 1]);
  rock(
    arm,
    `${arm.name}_upper`,
    0.27,
    [side * 0.08, -0.29, 0],
    [0.86, 1.2, 0.9],
    darkStone,
  );
  rock(
    arm,
    `${arm.name}_fist`,
    0.35,
    [side * 0.15, -0.63, 0.04],
    [1.06, 1.18, 1],
  );
  for (let i = 0; i < 4; i++)
    rock(
      arm,
      `${arm.name}_moss_${i}`,
      0.15,
      [side * (-0.16 + i * 0.09), 0.22 + (i % 2) * 0.06, (i % 2) * 0.16 - 0.09],
      [1, 0.48, 1],
      i % 2 ? moss : mossLight,
    );
  const hand = new Sculpt(arm);
  for (const digit of [-1, 0, 1]) {
    const across = side * (0.154 + digit * 0.147);
    hand
      .loft(
        [
          [-1.056, 0.044, 0.076],
          [-0.967, 0.074, 0.106],
          [-0.762, 0.079, 0.112],
          [-0.698, 0.053, 0.081],
        ],
        "#4d585d",
        [across, 0, 0.226],
      )
      .shard([across, -0.75, 0.296], [0.102, 0.112, 0.071], "#a3a682")
      .shard([across, -0.777, 0.353], [0.044, 0.072, 0.022], "#cde565");
  }
  hand
    .shard(
      [-0.108 * side, -0.778, 0.181],
      [0.146, 0.227, 0.12],
      "#586365",
      0.473 * side,
    )
    .cord(
      [
        [0, 0.192, 0.126],
        [side * 0.147, 0.347, 0],
        [side * 0.196, 0.573, -0.063],
        [side * 0.37, 0.668, 0.031],
      ],
      0.048,
      "#63401d",
    )
    .cord(
      [
        [side * 0.16, 0.388, 0],
        [side * 0.315, 0.443, 0.07],
        [side * 0.398, 0.576, 0],
      ],
      0.029,
      "#744d26",
    );
  for (let stem = 0; stem < 7; stem++) {
    const angle = stem * 0.92;
    hand
      .orb(
        [
          side * (0.28 + 0.132 * Math.cos(angle)),
          0.614 + Math.sin(angle) * 0.107,
          0.057 * (stem % 3),
        ],
        [0.063, 0.148, 0.028],
        stem % 2 ? "#a3c346" : "#59912a",
        -side * angle,
      )
      .shard(
        [Math.sin(angle) * 0.238, 0.16, 0.235],
        [0.084, 0.202, 0.089],
        stem % 2 ? "#659238" : "#80952b",
        Math.cos(angle),
      );
  }
  hand.finish(`${arm.name}_Gauntlet`);
  const eye = new THREE.Mesh(new THREE.OctahedronGeometry(0.11), glow);
  eye.name = `Eye_${side}`;
  eye.scale.set(1, 0.4, 0.37);
  eye.rotation.z = side * 0.31;
  eye.position.set(side * 0.137, 1.966, 0.318);
  body.add(eye);
  ridge
    .shard(
      [side * 0.168, 2.042, 0.322],
      [0.206, 0.069, 0.08],
      "#87908a",
      side * 0.34,
    )
    .shard(
      [side * 0.187, 1.83, 0.235],
      [0.104, 0.189, 0.081],
      "#505d61",
      -side * 0.22,
    )
    .shard(
      [side * 0.367, 1.413, 0.319],
      [0.299, 0.223, 0.147],
      "#85918c",
      side * 0.56,
    )
    .cord(
      [
        [0, 0.894, 0.394],
        [side * 0.249, 1.205, 0.45],
        [side * 0.137, 1.403, 0.452],
        [0, 1.53, 0.396],
      ],
      0.041,
      "#3b474b",
    )
    .cord(
      [
        [0, 0.913, 0.431],
        [side * 0.243, 1.21, 0.481],
        [0, 1.511, 0.433],
      ],
      0.014,
      "#d5f466",
    );
  for (let trail = 0; trail < 3; trail++) {
    const across = side * (0.316 + trail * 0.091);
    lichen.cord(
      [
        [across, 1.66, 0.266],
        [across * 1.05, 1.47, 0.432],
        [across * 1.12, 1.29, 0.421],
        [across, 0.977 + trail * 0.092, 0.349],
      ],
      0.025,
      "#355727",
    );
    for (let leaf = 0; leaf < 5; leaf++) {
      lichen.orb(
        [across * 1.085, 1.535 - leaf * 0.104, 0.438],
        [0.044, 0.088, 0.022],
        leaf % 2 ? "#8ead36" : "#5c8825",
        side * (leaf % 2 ? 0.7 : -0.58),
      );
    }
  }
}
ridge
  .shard([0, 1.887, 0.326], [0.092, 0.134, 0.09], "#747d78")
  .shard([0, 1.756, 0.256], [0.186, 0.119, 0.104], "#526064")
  .shard([0, 1.229, 0.434], [0.18, 0.264, 0.041], "#283936")
  .finish("CarvedStone");
lichen.finish("Ivy");
for (let i = 0; i < 5; i++)
  rock(
    body,
    `Crown_moss_${i}`,
    0.14,
    [(i - 2) * 0.09, 2.22 + (i % 2) * 0.04, (i % 2) * 0.13 - 0.04],
    [1, 0.55, 1],
    i % 2 ? moss : mossLight,
  );
const face = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.04), crevice);
face.name = "Brow_shadow";
face.position.set(0, 1.97, 0.279);
body.add(face);
const rune = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), glow);
rune.name = "Forest_rune";
rune.position.set(0, 1.23, 0.455);
rune.scale.set(0.8, 1.4, 0.45);
body.add(rune);
function rotations(
  name: string,
  values: [number, number, number][],
  times: number[],
) {
  return new THREE.QuaternionKeyframeTrack(
    `${name}.quaternion`,
    times,
    values.flatMap((angles) =>
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...angles)).toArray(),
    ),
  );
}
const times = [0, 0.4, 0.7, 1.3];
const steps = [0, 0.26, 0.52, 0.78, 1.04];
const animations = [
  new THREE.AnimationClip("Walk", 1.04, [
    new THREE.VectorKeyframeTrack(
      "Stride_Left.position",
      steps,
      [0, 0, -0.17, 0, 0.157, 0, 0, 0, 0.17, 0, 0, 0, 0, 0, -0.17],
    ),
    new THREE.VectorKeyframeTrack(
      "Stride_Right.position",
      steps,
      [0, 0, 0.17, 0, 0, 0, 0, 0, -0.17, 0, 0.157, 0, 0, 0, 0.17],
    ),
    rotations(
      "Arm_Left",
      [
        [-0.37, 0, 0],
        [0, 0, 0],
        [0.37, 0, 0],
        [0, 0, 0],
        [-0.37, 0, 0],
      ],
      steps,
    ),
    rotations(
      "Arm_Right",
      [
        [0.37, 0, 0],
        [0, 0, 0],
        [-0.37, 0, 0],
        [0, 0, 0],
        [0.37, 0, 0],
      ],
      steps,
    ),
  ]),
  new THREE.AnimationClip("Idle", 3, [
    rotations(
      "Stone_Body",
      [
        [0, 0, 0],
        [0, 0.035, 0],
        [0, 0, 0],
      ],
      [0, 1.5, 3],
    ),
    rotations(
      "Arm_Left",
      [
        [0, 0, 0],
        [0.04, 0, 0.03],
        [0, 0, 0],
      ],
      [0, 1.5, 3],
    ),
  ]),
  new THREE.AnimationClip("Attack", 1.3, [
    rotations(
      "Arm_Right",
      [
        [0, 0, 0],
        [-2.25, 0, -0.15],
        [-0.4, 0, 0.05],
        [0, 0, 0],
      ],
      times,
    ),
    rotations(
      "Stone_Body",
      [
        [0, 0, 0],
        [-0.12, -0.1, 0],
        [0.17, 0.12, 0],
        [0, 0, 0],
      ],
      times,
    ),
  ]),
  new THREE.AnimationClip("Cast", 1.3, [
    rotations(
      "Arm_Left",
      [
        [0, 0, 0],
        [-1.2, 0, 0.6],
        [-1.2, 0, 0.6],
        [0, 0, 0],
      ],
      times,
    ),
    rotations(
      "Arm_Right",
      [
        [0, 0, 0],
        [-1.2, 0, -0.6],
        [-1.2, 0, -0.6],
        [0, 0, 0],
      ],
      times,
    ),
  ]),
  new THREE.AnimationClip("Hit", 0.6, [
    rotations(
      "Stone_Body",
      [
        [0, 0, 0],
        [-0.14, 0, 0.06],
        [0, 0, 0],
      ],
      [0, 0.15, 0.6],
    ),
  ]),
  new THREE.AnimationClip("Death", 1.5, [
    rotations(
      "Stone_Body",
      [
        [0, 0, 0],
        [-0.2, 0, 0.07],
        [-Math.PI / 2, 0, 0],
      ],
      [0, 0.45, 1.5],
    ),
    new THREE.VectorKeyframeTrack(
      "Stone_Body.position",
      [0, 0.45, 1.5],
      [0, 0, 0, 0, 0, 0, 0, 0.4, 0],
    ),
  ]),
];
await writeOriginalModel("Moss_Golem.glb", root, animations);
