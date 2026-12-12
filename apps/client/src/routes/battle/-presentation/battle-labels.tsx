import type { Entity } from "@loot-game/game/entity-types";
import type { Stats } from "./timeline";
import type { ConditionDetail } from "./battle-effects";
import { ConditionIcons } from "./condition-icons";
import { entityLabel } from "./entity-label";
import { miniatureFor } from "./visual-manifest";
import type { CombatImpact } from "./combat-impact";

type LabelProps = {
  participants: Entity[];
  stats: Map<string, Stats>;
  conditions: Map<string, ConditionDetail>;
  labels: Map<string, HTMLDivElement>;
  selected: string[];
  legal: string[];
  activeId?: string;
  contact?: CombatImpact;
};

/** DOM labels remain separate from WebGL actors and are positioned by the camera. */
export function BattleLabels(props: LabelProps) {
  return (
    <div className="battle-label-layer">
      {props.participants.map((entity) => {
        const stats = props.stats.get(entity.id);
        const reaction = props.contact?.targets.get(entity.id);
        const health = stats?.health ?? 0;
        const percent = (value: number) =>
          `${Math.min(1, Math.max(0, value / Math.max(1, entity.maxHealth))) * 100}%`;
        const label = entityLabel(entity, props.participants);
        const marker = stats?.flags.dead
          ? "✕ Fallen"
          : props.selected.includes(entity.id)
            ? "◎ Selected"
            : props.activeId === entity.id
              ? "◆ Acting"
              : props.legal.includes(entity.id)
                ? "◇ Legal target"
                : (stats?.team ?? entity.team) === "TEAM_A"
                  ? "I Party"
                  : "II Enemy";
        return (
          <div
            className="battle-actor-label"
            key={entity.id}
            ref={(node) => {
              if (node) props.labels.set(entity.id, node);
              else props.labels.delete(entity.id);
            }}
            data-entity-label={entity.id}
            data-team={stats?.team ?? entity.team}
            data-model={miniatureFor(entity).id}
            data-contact={
              reaction ? (reaction.change > 0 ? "heal" : "damage") : undefined
            }
            data-state={
              stats?.flags.dead
                ? "fallen"
                : props.selected.includes(entity.id)
                  ? "selected"
                  : props.activeId === entity.id
                    ? "acting"
                    : "idle"
            }
          >
            <span>{marker}</span>
            <strong title={label}>
              <span>{entity.name}</span>
              {label.slice(entity.name.length)}
            </strong>
            <div className="battle-actor-health">
              <i style={{ width: percent(health) }} />
              {reaction && reaction.change < 0 && (
                <span
                  className="battle-health-loss"
                  style={{ width: percent(-reaction.change) }}
                />
              )}
            </div>
            <small>
              {stats?.health ?? 0} / {entity.maxHealth} HP
            </small>
            <ConditionIcons
              ids={stats?.activeEffects ?? []}
              details={props.conditions}
              entityName={label}
            />
            {props.contact && stats?.zeroDamage && (
              <b className="battle-float">
                0<span>damage</span>
              </b>
            )}
            {reaction && (
              <b
                className="battle-float"
                data-critical={reaction.critical || undefined}
              >
                {reaction.critical && <span>Critical</span>}
                {reaction.change > 0 ? "+" : "−"}
                {Math.abs(reaction.change)}
                {reaction.fallen && <span>Fallen</span>}
              </b>
            )}
          </div>
        );
      })}
    </div>
  );
}
