import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Character } from "@loot-game/game/base-entity";
import {
  Miniature,
  useMiniatureAssets,
} from "@/routes/battle/-presentation/miniature";
import { miniatureFor } from "@/routes/battle/-presentation/visual-manifest";
import { appearanceFor } from "@/routes/battle/-presentation/miniature-appearance";
import { MiniatureBase } from "@/routes/battle/-presentation/miniature-base";
import "./equipment.css";

function PreviewCamera() {
  const { camera, gl, size, invalidate } = useThree();
  const [lost, setLost] = useState(false);
  useLayoutEffect(() => {
    if (!size.width || !size.height) return;
    camera.lookAt(0, 1.02, 0);
    camera.zoom = Math.min(1, size.width / (size.height * 0.88));
    camera.updateProjectionMatrix();
  }, [camera, size]);
  useLayoutEffect(() => invalidate());
  useEffect(() => {
    const fail = () => setLost(true);
    gl.domElement.addEventListener("webglcontextlost", fail);
    return () => gl.domElement.removeEventListener("webglcontextlost", fail);
  }, [gl]);
  if (lost) throw new Error("Preview context lost");
  return null;
}

type PreviewProps =
  | { character: Character; party: Character[] }
  | { enemy: string };

export default function MiniaturePreview(props: PreviewProps) {
  const enemy = "enemy" in props;
  const actor = enemy
    ? { team: "TEAM_B", type: props.enemy, id: props.enemy }
    : props.character;
  const definition = miniatureFor(actor);
  const assets = useMiniatureAssets([definition.url]);
  const result = assets.get(definition.url);
  const [angle, setAngle] = useState(0);
  const drag = useRef<{ start: number; angle: number } | null>(null);
  const [motion] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)"),
  );
  const [reducedMotion, setReducedMotion] = useState(motion.matches);
  const [attacking, setAttacking] = useState(false);
  useEffect(() => {
    const update = () => setReducedMotion(motion.matches);
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, [motion]);
  useEffect(() => {
    setAttacking(false);
    setAngle(0);
  }, [actor.id]);
  useEffect(() => {
    if (!attacking) return;
    const timer = setTimeout(() => setAttacking(false), 1050);
    return () => clearTimeout(timer);
  }, [attacking]);
  if (result?.error)
    return (
      <p className="expedition-preview-fallback" role="status">
        The model could not load. Details are still available below.
      </p>
    );
  return (
    <div
      className="expedition-gear-canvas"
      onPointerDown={(event) => {
        if (
          !(event.target instanceof HTMLCanvasElement) ||
          !event.isPrimary ||
          event.button !== 0
        )
          return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { start: event.clientX, angle };
      }}
      onPointerMove={(event) => {
        if (
          !drag.current ||
          !event.currentTarget.hasPointerCapture(event.pointerId)
        )
          return;
        setAngle(
          drag.current.angle + (event.clientX - drag.current.start) * 0.017,
        );
      }}
      onLostPointerCapture={() => {
        drag.current = null;
      }}
    >
      <Canvas
        shadows
        frameloop={reducedMotion && !attacking ? "demand" : "always"}
        dpr={[1, 1.5]}
        camera={{ position: [1.68, 1.91, 5.2], fov: 30, near: 0.1, far: 20 }}
        fallback={
          <p className="expedition-preview-fallback">
            WebGL is unavailable. Details are still available below.
          </p>
        }
      >
        <PreviewCamera />
        <hemisphereLight args={["#ebf5ff", "#776693", 1.85]} />
        <directionalLight
          position={[-1.8, 6, 3.2]}
          color="#ffe4bd"
          intensity={3.25}
          castShadow
          shadow-mapSize={[512, 512]}
        />
        <directionalLight position={[2, 2, -3]} color="#68eaff" intensity={5} />
        <pointLight position={[2, 1.3, 2]} color="#92dfff" intensity={5} />
        <group rotation={[0, angle, 0]}>
          {result?.asset && (
            <Miniature
              asset={result.asset}
              appearance={appearanceFor(actor, enemy ? [] : props.party)}
              definition={definition}
              action={attacking ? "attack" : "idle"}
              cueKey={actor.id}
              reducedMotion={reducedMotion && !attacking}
              deathSettled={false}
              speed={1}
              durationMs={1000}
            />
          )}
        </group>
        {enemy ? (
          <MiniatureBase display color="#ffb071" />
        ) : (
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[8, 8]} />
            <shadowMaterial transparent opacity={0.55} />
          </mesh>
        )}
      </Canvas>
      <div className="expedition-preview-controls">
        <button
          type="button"
          onClick={() => setAngle((value) => value - Math.PI / 4)}
          aria-label={enemy ? "Rotate enemy left" : "Rotate character left"}
        >
          ↶
        </button>
        {!result?.asset ? (
          <span role="status">Loading model…</span>
        ) : enemy ? (
          <button
            type="button"
            className="preview-motion"
            disabled={attacking}
            onClick={() => setAttacking(true)}
          >
            Play attack
          </button>
        ) : (
          <span>Drag to rotate</span>
        )}
        <button
          type="button"
          onClick={() => setAngle((value) => value + Math.PI / 4)}
          aria-label={enemy ? "Rotate enemy right" : "Rotate character right"}
        >
          ↷
        </button>
      </div>
    </div>
  );
}
