import { Vector2 } from "three";

const profile = [
  [0.002, -0.149],
  [0.852, -0.149],
  [0.911, -0.112],
  [0.911, -0.083],
  [0.851, -0.05],
  [0.834, -0.015],
  [0.79, 0],
  [0.001, 0],
].map(([radius, height]) => new Vector2(radius, height));

export function MiniatureBase({
  color,
  selected = false,
  legal = false,
  display = false,
}: {
  color: string;
  selected?: boolean;
  legal?: boolean;
  display?: boolean;
}) {
  return (
    <>
      <mesh receiveShadow>
        <latheGeometry args={[profile, 40]} />
        <meshStandardMaterial color="#273546" roughness={0.78} />
      </mesh>
      <mesh position={[0, -0.085, 0]}>
        <cylinderGeometry args={[0.91, 0.915, 0.027, 40]} />
        <meshStandardMaterial
          color={display ? "#d39745" : "#997046"}
          metalness={0.44}
          roughness={0.41}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.009, 0]}>
        <ringGeometry
          args={[
            selected ? 0.838 : 0.777,
            selected ? 1 : 0.846,
            legal ? 6 : 48,
          ]}
        />
        <meshBasicMaterial color={color} />
      </mesh>
      {display && (
        <>
          <mesh
            rotation={[-Math.PI / 2, 0, Math.PI / 8]}
            position={[0, 0.006, 0]}
          >
            <ringGeometry args={[0.719, 0.739, 8]} />
            <meshStandardMaterial color="#e5b866" roughness={0.5} />
          </mesh>
          {Array.from({ length: 8 }, (_, index) => (
            <group key={index} rotation={[0, (index * Math.PI) / 4, 0]}>
              <mesh position={[0, -0.06, 0.894]} scale={[0.079, 0.072, 0.039]}>
                <octahedronGeometry />
                <meshStandardMaterial color="#efb961" metalness={0.36} />
              </mesh>
              <mesh position={[0, -0.062, 0.923]} scale={[0.035, 0.039, 0.024]}>
                <octahedronGeometry />
                <meshBasicMaterial color={color} />
              </mesh>
            </group>
          ))}
        </>
      )}
    </>
  );
}
