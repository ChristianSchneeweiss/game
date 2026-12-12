import { useEffect, useMemo } from "react";
import { CanvasTexture, SRGBColorSpace, Vector2 } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { TILE_SIZE } from "./tactical-presentation";

function engravedStone() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const paint = canvas.getContext("2d")!;
  paint.fillStyle = "#bcbcbc";
  paint.fillRect(0, 0, 256, 256);
  let seed = 1342;
  const noise = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (const grain of [61, 29, 11, 5, 2]) {
    for (let fleck = 0; fleck < 140000 / (grain * grain); fleck++) {
      paint.fillStyle = noise() > 0.5 ? "#ffffff13" : "#1c283010";
      paint.beginPath();
      paint.ellipse(
        noise() * 256,
        noise() * 256,
        grain,
        grain * 0.52,
        -0.5,
        0,
        Math.PI * 2,
      );
      paint.fill();
    }
  }
  paint.translate(128, 128);
  for (let side = 0; side < 4; side++) {
    paint.rotate(Math.PI / 2);
    const edge = paint.createLinearGradient(0, -128, 0, -79);
    edge.addColorStop(0, "#070d1680");
    edge.addColorStop(1, "#070d1600");
    paint.fillStyle = edge;
    paint.fillRect(-128, -128, 256, 49);
    paint.lineWidth = 3;
    paint.strokeStyle = "#f6efdbc4";
    paint.stroke(
      new Path2D(
        "M-107 -61 L-107 -90 L-90 -107 L-61 -107 M-108 -108 L-98 -108 L-108 -98 Z",
      ),
    );
    paint.strokeStyle = "#1018227a";
    paint.lineWidth = 1.6;
    paint.stroke(
      new Path2D("M-109 -60 L-109 -91 L-91 -109 L-60 -109 L60 -109"),
    );
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function useArenaStone() {
  const stone = useMemo(
    () => ({
      geometry: new RoundedBoxGeometry(
        TILE_SIZE - 0.045,
        0.23,
        TILE_SIZE - 0.045,
        1,
        0.085,
      ),
      map: engravedStone(),
    }),
    [],
  );
  useEffect(
    () => () => {
      stone.geometry.dispose();
      stone.map.dispose();
    },
    [stone],
  );
  return stone;
}

const pillar = [
  [0.4, -0.51],
  [0.42, 0.05],
  [0.31, 0.13],
  [0.27, 0.15],
  [0.21, 0.57],
  [0.34, 0.61],
  [0.39, 0.75],
  [0.01, 0.75],
].map(([radius, elevation]) => new Vector2(radius, elevation));

export function ArenaBeacon({ color }: { color: string }) {
  return (
    <>
      <mesh castShadow>
        <latheGeometry args={[pillar, 8]} />
        <meshStandardMaterial color="#364050" flatShading />
      </mesh>
      <mesh position={[0, 0.13, 0]}>
        <cylinderGeometry args={[0.32, 0.39, 0.09, 8]} />
        <meshStandardMaterial color="#d99945" metalness={0.37} />
      </mesh>
      <mesh position={[0, 0.74, 0]}>
        <cylinderGeometry args={[0.43, 0.35, 0.11, 8]} />
        <meshStandardMaterial color="#efba61" metalness={0.37} />
      </mesh>
      <mesh position={[0, 1.14, 0]} scale={[1, 1.9, 1]}>
        <octahedronGeometry args={[0.21]} />
        <meshStandardMaterial
          color="#fff4cc"
          emissive={color}
          emissiveIntensity={1.5}
        />
      </mesh>
      <mesh position={[0, 1.14, 0]} scale={[1, 1.9, 1]}>
        <octahedronGeometry args={[0.32]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.25}
          depthWrite={false}
        />
      </mesh>
    </>
  );
}

export function BrokenPillar() {
  return (
    <group rotation={[0, Math.PI / 8, 0]}>
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.86, 1.03, 0.25, 8]} />
        <meshStandardMaterial color="#4d5960" flatShading />
      </mesh>
      <mesh position={[0, 0.36, 0]}>
        <cylinderGeometry args={[0.75, 0.84, 0.12, 8]} />
        <meshStandardMaterial color="#c3985d" />
      </mesh>
      <mesh position={[0, 0.56, 0]} castShadow>
        <cylinderGeometry args={[0.63, 0.71, 0.39, 8]} />
        <meshStandardMaterial color="#5e6f79" flatShading />
      </mesh>
      <mesh position={[0, 0.763, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 8]}>
        <ringGeometry args={[0.31, 0.39, 4]} />
        <meshBasicMaterial color="#ebb467" />
      </mesh>
    </group>
  );
}
