import { lazy, Suspense, useState } from "react";
import { Play, X } from "lucide-react";
import type { LibraryEntry } from "@loot-game/game/library/types";
import { EquipmentPreviewBoundary } from "@/features/expedition/equipment-preview-boundary";
import "./cast-demo.css";

const SpellPreview = lazy(() => import("./spell-preview"));
export type CastSample = Pick<LibraryEntry, "type" | "targeting" | "name">;

export function CastDemo({ entry }: { entry: CastSample }) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? X : Play;
  return (
    <div className="library-cast-demo">
      <button
        type="button"
        aria-expanded={visible}
        onClick={() => setVisible(!visible)}
      >
        <Icon size={16} aria-hidden="true" />
        {visible ? "Close preview" : "Preview cast"}
      </button>
      {visible && (
        <EquipmentPreviewBoundary>
          <Suspense fallback={<p role="status">Loading preview…</p>}>
            <SpellPreview entry={entry} />
          </Suspense>
        </EquipmentPreviewBoundary>
      )}
    </div>
  );
}
