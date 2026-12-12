import { useEffect, useMemo } from "react";
import { CanvasTexture } from "three";

const tau = Math.PI * 2;
function lightMap(glow: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = glow ? 128 : 384;
  const paint = canvas.getContext("2d")!;
  const radius = canvas.width / 2;
  paint.translate(radius, radius);
  const gradient = paint.createRadialGradient(0, 0, 0, 0, 0, radius);
  if (glow) {
    gradient.addColorStop(0, "#ffffff");
    gradient.addColorStop(0.13, "#ffffffbd");
    gradient.addColorStop(0.35, "#ffffff57");
    gradient.addColorStop(0.69, "#ffffff12");
    gradient.addColorStop(1, "#ffffff00");
  } else {
    gradient.addColorStop(0, "#ffffff00");
    gradient.addColorStop(0.63, "#ffffff15");
    gradient.addColorStop(0.76, "#ffffff54");
    gradient.addColorStop(1, "#ffffff00");
  }
  paint.fillStyle = gradient;
  paint.fillRect(-radius, -radius, canvas.width, canvas.height);
  if (!glow) {
    paint.strokeStyle = "#fff";
    paint.fillStyle = "#fff";
    paint.lineJoin = "round";
    paint.shadowColor = "#ffffffdc";
    paint.shadowBlur = 6;
    for (const [size, weight] of [
      [105, 3],
      [126, 2],
      [145, 6],
      [155, 2],
    ]) {
      paint.lineWidth = weight;
      paint.beginPath();
      paint.arc(0, 0, size, 0, tau);
      paint.stroke();
    }
    for (let index = 0; index < 8; index++) {
      paint.rotate(tau / 8);
      paint.lineWidth = 4;
      paint.stroke(
        new Path2D(
          "M0 -179 L14 -146 L0 -115 L-14 -146 Z M-51 -117 L0 -82 L51 -117",
        ),
      );
      paint.fill(new Path2D("M0 -162 L6 -146 L0 -129 L-6 -146 Z"));
      for (let notch = 1; notch < 6; notch++) {
        paint.save();
        paint.rotate((tau * notch) / 48);
        paint.fillRect(-2, -141, 4, notch % 2 ? 7 : 13);
        paint.restore();
      }
    }
  }
  return new CanvasTexture(canvas);
}

export function useArcaneLight() {
  const maps = useMemo(
    () => ({ seal: lightMap(false), halo: lightMap(true) }),
    [],
  );
  useEffect(
    () => () => {
      maps.seal.dispose();
      maps.halo.dispose();
    },
    [maps],
  );
  return maps;
}
