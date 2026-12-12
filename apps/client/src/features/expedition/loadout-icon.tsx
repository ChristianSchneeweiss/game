import {
  bindDrag,
  bindDragPreview,
  createAutoScroll,
  dragThreshold,
  type DragPreview,
} from "@ui-sdk/core";
import { GripHorizontal } from "lucide-react";
import {
  useLayoutEffect,
  useRef,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import "./loadout-drag.css";

export function LoadoutIcon({
  children,
  name,
  target,
  onEquip,
}: {
  children: ReactNode;
  name: string;
  target: RefObject<HTMLElement | null>;
  onEquip?: () => void;
}) {
  const cancel = useRef<(() => void) | null>(null);
  const enabled = Boolean(onEquip);
  useLayoutEffect(() => () => cancel.current?.(), [enabled, target]);

  function startDrag(event: PointerEvent<HTMLSpanElement>) {
    const slot = target.current;
    if (!slot || !onEquip || !event.isPrimary || event.button !== 0) return;
    cancel.current?.();
    const handle = event.currentTarget;
    const down = event.nativeEvent;
    let preview: DragPreview | undefined;
    let point = down;
    const overSlot = () =>
      slot.contains(document.elementFromPoint(point.clientX, point.clientY));
    const highlight = () => {
      const over = overSlot();
      slot.dataset.dropState = over ? "over" : "ready";
      if (over) scroll.stop();
    };
    const scroll = createAutoScroll({ onScroll: highlight });
    const clear = () => {
      scroll.stop();
      preview?.remove();
      delete handle.dataset.dragging;
      delete slot.dataset.dropState;
      cancel.current = null;
    };
    const stop = bindDrag(handle, down, {
      threshold: dragThreshold,
      cancelOnEscape: true,
      onStart() {
        preview = bindDragPreview(handle, {
          x: down.clientX,
          y: down.clientY,
        });
        handle.dataset.dragging = "";
        slot.dataset.dropState = "ready";
      },
      onMove(sample) {
        point = sample.event;
        preview?.move(sample.x, sample.y);
        scroll.update(sample.x, sample.y);
        highlight();
      },
      onEnd(up, canceled) {
        point = up;
        const equip =
          preview && !canceled && slot === target.current && overSlot();
        clear();
        if (equip) onEquip();
      },
    });
    cancel.current = () => {
      stop();
      clear();
    };
  }

  if (!enabled) return children;
  return (
    <span
      className="loadout-handle"
      title={`Drag ${name} to equip`}
      aria-hidden="true"
      onPointerDown={startDrag}
      onDragStart={(event) => event.preventDefault()}
    >
      {children}
      <GripHorizontal size={16} />
    </span>
  );
}
