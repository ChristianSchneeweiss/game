import { useId, type ReactNode } from "react";
import { SkillIcon } from "./skill-icon";

export function SpellAction({
  name,
  type,
  selected,
  disabled,
  onSelect,
  metadata,
  inspection,
}: {
  name: string;
  type: string;
  selected: boolean;
  disabled: boolean;
  onSelect: () => void;
  metadata: ReactNode;
  inspection: ReactNode;
}) {
  const detailsId = useId();
  return (
    <div className="spell-action" data-selected={selected}>
      <div className="spell-action-trigger">
        <SkillIcon type={type} size={40} eager />
        <span className="spell-action-copy">
          <button
            type="button"
            className="spell-action-select"
            title={name}
            aria-label={`Prepare ${name}`}
            aria-describedby={detailsId}
            aria-pressed={selected}
            disabled={disabled}
            onClick={onSelect}
          >
            {name}
          </button>
          <span id={detailsId} className="spell-action-meta">
            {metadata}
          </span>
        </span>
      </div>
      {inspection}
    </div>
  );
}
