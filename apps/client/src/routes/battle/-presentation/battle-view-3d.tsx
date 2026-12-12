import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  Gauge,
  PanelsTopLeft,
  Play,
  Pause,
  RotateCcw,
  Shield,
  Skull,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuCheckboxItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Slider } from "@/components/ui/slider";
import { ActorPortrait } from "@/components/game-art";
import { SkillIcon } from "@/components/skill-icon";
import * as Dialog from "@radix-ui/react-dialog";
import type { Entity } from "@loot-game/game/entity-types";
import type { EffectTracking } from "@loot-game/game/bm";
import type { BattleRound } from "@loot-game/game/battle-types";
import type { SpellDescription } from "@loot-game/game/types";
import type { BattleSession } from "../-hooks/use-battle";
import type { usePlayback } from "./use-playback";
import BattleScene from "./battle-scene";
import { entityLabel } from "./entity-label";
import { BattleCommandPanel } from "./battle-command-panel";
import { BattleInspector } from "./battle-inspector";
import { buildActionHistory, cueLabel } from "./action-history";
import "./battle-view.css";
import { encounterFor } from "./encounter-presentation";
import "./forest-battle.css";
import "./encounter-battle.css";
import { SpellGuidanceLegend, TacticalBoard } from "./tactical-board";
import "./battle-workspace.css";
import { BattleAiControls } from "../-components/battle-ai-controls";
import { hasSpellFeedback } from "./spell-appearance";
import { useCombatAudio } from "./use-combat-audio";

type Props = {
  participants: Entity[];
  effects: EffectTracking;
  playback: ReturnType<typeof usePlayback>;
  round?: BattleRound;
  session?: BattleSession;
  onFallback: () => void;
  descriptions?: Map<string, SpellDescription>;
};

export default function BattleView3D({
  participants,
  playback,
  round,
  session,
  onFallback,
  descriptions,
}: Props) {
  useEffect(() => {
    performance.mark("battle-controls-ready");
  }, []);
  const [inspectedId, setInspectedId] = useState<string>();
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [graphicsFailed, setGraphicsFailed] = useState(false);
  const sound = useCombatAudio(playback);
  const SoundIcon = sound.enabled ? Volume2 : VolumeX;
  const field = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!session?.pending || !field.current) return;
    const bounds = field.current.getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > window.innerHeight)
      field.current.scrollIntoView({ block: "center", behavior: "instant" });
  }, [session?.pending]);
  const actingId = playback.cue?.casterId ?? round?.orderQueue[0];
  const presenting = !playback.caughtUp;
  const order = presenting
    ? actingId
      ? [actingId]
      : []
    : (round?.orderQueue ?? []);
  const turnLabel = presenting
    ? playback.playing
      ? "Resolving"
      : "Next action"
    : "Acting";
  const inspected =
    participants.find((p) => p.id === inspectedId) ??
    participants.find((p) => p.id === actingId) ??
    participants[0];
  const history = useMemo(
    () =>
      buildActionHistory(playback.frames, participants, playback.conditions),
    [playback.frames, participants, playback.conditions],
  );
  const legal = session?.canChoose ? (session.validTargets ?? []) : [];
  const selected = session?.chosenTargets ?? [];
  const legalIds = new Set(legal);
  const selectedIds = new Set(selected);
  const names = (ids: string[]) =>
    ids
      .map((id) => {
        const entity = participants.find((e) => e.id === id);
        return entity ? entityLabel(entity, participants) : "Unknown entity";
      })
      .join(", ");
  const inspect = (id: string) => {
    setInspectedId(id);
    if (session) setInspectorOpen(true);
  };
  const target = (id: string) => {
    if (session?.tactical && session.activeSpell) {
      session.tactical.selectActor(id);
      return;
    }
    if (!session || !legalIds.has(id)) {
      inspect(id);
      return;
    }
    if (session.automaticTargets) return;
    session.setChosenTargets(
      selectedIds.has(id)
        ? selected.filter((t) => t !== id)
        : [...selected, id],
    );
  };
  const encounter = encounterFor(participants);
  const cue = playback.cue;
  const cast = cue && hasSpellFeedback(cue);
  const recipients = cue?.targetIds.filter((id) => id !== cue.casterId) ?? [];
  const targetText =
    recipients.length > 2 ? `${recipients.length} targets` : names(recipients);
  const actorText = cue?.casterId ? names([cue.casterId]) : "";
  const status = !session
    ? "Recorded battle · read only"
    : !playback.caughtUp
      ? "Presenting resolved actions…"
      : session.winner
        ? session.winner === "TEAM_A"
          ? "Victory"
          : "Defeat"
        : session.battleState?.ai?.choosing
          ? "Commander is choosing an action…"
          : session.pending
            ? "Awaiting the server…"
            : session.canChoose
              ? "Your turn · prepare an action"
              : "Watching · waiting for the active owner";
  const inspector = (
    <BattleInspector
      entity={inspected}
      name={
        inspected ? entityLabel(inspected, participants) : "The battlefield"
      }
      stats={inspected ? playback.stats.get(inspected.id) : undefined}
      conditions={playback.conditions}
      session={session}
      descriptions={descriptions}
      history={history}
      shownCursor={playback.shownCursor}
    />
  );
  return (
    <Dialog.Root open={inspectorOpen} onOpenChange={setInspectorOpen}>
      <section
        className={session ? "battle-3d battle-live-workspace" : "battle-3d"}
        data-mode={session ? "live" : "replay"}
        data-encounter={encounter.id}
        aria-label={session ? "Live 3D battle" : "Recorded 3D battle"}
        onClickCapture={sound.prepare}
        onKeyDownCapture={sound.prepare}
      >
        <header className="battle-stage-heading">
          <div>
            {!session && <span className="battle-eyebrow">Battle replay</span>}
            <h1>
              {encounter.title}
              <span>
                {playback.grid
                  ? `${playback.grid.battlefield.width} × ${playback.grid.battlefield.height} battlefield`
                  : encounter.location}
              </span>
            </h1>
          </div>
          <div className="battle-visual-controls">
            {session && <BattleAiControls session={session} />}
            {session && (
              <Dialog.Trigger asChild>
                <button>Inspect</button>
              </Dialog.Trigger>
            )}
            <button
              type="button"
              className="battle-sound"
              aria-label={
                sound.unavailable ? "Battle sound unavailable" : "Battle sound"
              }
              title={
                sound.unavailable
                  ? "Battle sound unavailable"
                  : sound.enabled
                    ? "Mute battle sound"
                    : "Enable battle sound"
              }
              aria-pressed={sound.enabled}
              disabled={sound.unavailable}
              onClick={sound.toggle}
            >
              <SoundIcon size={17} aria-hidden="true" />
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label={`Playback settings, ${playback.speed}× speed`}
              >
                <Gauge size={17} aria-hidden="true" /> {playback.speed}×
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Playback speed</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={String(playback.speed)}
                  onValueChange={(value) => playback.setSpeed(Number(value))}
                >
                  {[1, 2, 4].map((speed) => (
                    <DropdownMenuRadioItem value={String(speed)} key={speed}>
                      {speed}×
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
                <DropdownMenuSeparator />
                <DropdownMenuCheckboxItem
                  checked={playback.reducedMotion}
                  onCheckedChange={playback.setReducedMotion}
                >
                  Reduced motion
                </DropdownMenuCheckboxItem>
              </DropdownMenuContent>
            </DropdownMenu>
            {!playback.caughtUp && (
              <button onClick={playback.skip}>Skip visuals</button>
            )}
            <button onClick={onFallback}>
              <PanelsTopLeft size={16} aria-hidden="true" /> Cards
            </button>
          </div>
        </header>
        <div className="battle-turn-order" aria-label="Turn order">
          <span className="battle-eyebrow">
            Round{" "}
            {((presenting
              ? playback.frames[playback.shownCursor].event?.round
              : round?.round) ??
              playback.frames[playback.shownCursor].event?.round ??
              0) + 1}
          </span>
          {order.map((id, index) => {
            const actor = participants.find(
              (participant) => participant.id === id,
            );
            return (
              <button
                key={`${id}:${index}`}
                onClick={() => inspect(id)}
                className={index === 0 ? "is-active" : ""}
                aria-label={`Inspect ${names([id])} ${index === 0 ? turnLabel : `turn ${index + 1}`}`}
              >
                {actor && (
                  <span className="battle-turn-portrait" data-team={actor.team}>
                    <ActorPortrait actor={actor} participants={participants} />
                  </span>
                )}
                {names([id])} {index === 0 && <small>{turnLabel}</small>}
              </button>
            );
          })}
          {!round && !actingId && !playback.playing && (
            <span>Seek or play the recorded events below.</span>
          )}
        </div>
        <div className="battle-composition">
          <div className="battle-field-column">
            <div ref={field} className="battle-viewport">
              {graphicsFailed ? (
                <div className="battle-graphics-error" role="alert">
                  <h2>Graphics unavailable</h2>
                  <p>
                    {session
                      ? "Your battle session is still connected."
                      : "The recording and playback controls are still available."}
                  </p>
                  <button onClick={onFallback}>Continue with Cards</button>
                </div>
              ) : (
                <BattleScene
                  grid={playback.grid}
                  tactical={presenting ? undefined : session?.tactical}
                  participants={participants}
                  stats={playback.stats}
                  conditions={playback.conditions}
                  durationMs={playback.durationMs}
                  activeId={actingId}
                  selected={selected}
                  legal={legal}
                  inspected={inspected?.id}
                  onPick={target}
                  cue={playback.cue}
                  resolvedEvent={
                    playback.frames[playback.cursor + 1]?.event?.event
                  }
                  cueKey={playback.cueKey}
                  impact={playback.impact}
                  contact={playback.contact}
                  motionScale={playback.reducedMotion ? 0 : 1 / playback.speed}
                  phaseProgress={playback.phaseProgress}
                  cueProgress={playback.cueProgress}
                  speed={playback.playing ? playback.speed : 0}
                  reducedMotion={playback.reducedMotion}
                  onFailure={() => setGraphicsFailed(true)}
                />
              )}
              <div className="battle-event-caption" aria-live="polite">
                {cast ? (
                  <div className="battle-cast-banner">
                    <SkillIcon type={cue.skillType} size={34} eager />
                    <div>
                      <strong>{cueLabel(cue, playback.conditions)}</strong>
                      <div>
                        {actorText}
                        {targetText && ` → ${targetText}`}
                      </div>
                    </div>
                  </div>
                ) : session?.canChoose && session.tactical?.spellGuidance ? (
                  <SpellGuidanceLegend tactical={session.tactical} />
                ) : (
                  <span>
                    {cue
                      ? [
                          actorText,
                          cueLabel(cue, playback.conditions),
                          targetText,
                        ]
                          .filter(Boolean)
                          .join(" · ")
                      : status}
                  </span>
                )}
              </div>
            </div>
            <div
              className="battle-entity-controls"
              aria-label="Inspect entities and select targets"
            >
              {participants.map((entity) => {
                const name = entityLabel(entity, participants);
                const stats = playback.stats.get(entity.id);
                const dead = stats?.flags.dead;
                const ally = (stats?.team ?? entity.team) === "TEAM_A";
                const health = `${stats?.health ?? entity.health} HP${dead ? " · Fallen" : ""}`;
                const Marker = dead ? X : ally ? Shield : Skull;
                return (
                  <div
                    key={entity.id}
                    className={selectedIds.has(entity.id) ? "is-selected" : ""}
                  >
                    <button
                      className="battle-inspect-button"
                      aria-label={`Inspect ${name} ${health}`}
                      aria-description={ally ? "Party" : "Enemy"}
                      aria-pressed={inspected?.id === entity.id}
                      onClick={() => inspect(entity.id)}
                    >
                      <span aria-hidden="true">
                        <Marker size={12} />
                      </span>
                      <strong>{name}</strong> <small>{health}</small>
                    </button>
                    {session &&
                      (legalIds.has(entity.id) ||
                        selectedIds.has(entity.id)) && (
                        <button
                          aria-label={`Target ${name}`}
                          aria-pressed={selectedIds.has(entity.id)}
                          disabled={
                            !legalIds.has(entity.id) ||
                            dead ||
                            session.automaticTargets
                          }
                          onClick={() => target(entity.id)}
                        >
                          {selectedIds.has(entity.id) ? "Selected" : "Target"}
                        </button>
                      )}
                  </div>
                );
              })}
            </div>
            {!session && (
              <div className="battle-replay-controls">
                <button onClick={() => playback.setPlaying(!playback.playing)}>
                  {playback.playing ? (
                    <Pause size={15} aria-hidden="true" />
                  ) : (
                    <Play size={15} aria-hidden="true" />
                  )}
                  {playback.playing ? "Pause" : "Play"}
                </button>
                <button
                  onClick={() => {
                    playback.seek(0);
                    playback.setPlaying(false);
                  }}
                >
                  <RotateCcw size={15} aria-hidden="true" /> Restart
                </button>
                <label>
                  Event {playback.cursor} / {playback.frames.length - 1}
                  <Slider
                    aria-label="Replay event"
                    min={0}
                    max={playback.frames.length - 1}
                    value={playback.cursor}
                    onChange={(e) => {
                      playback.setPlaying(false);
                      playback.seek(Number(e.target.value));
                    }}
                  />
                </label>
                <p className="sr-only">
                  Recorded battle. Playback is read-only.
                </p>
              </div>
            )}
            {playback.grid && (
              <details className="tactical-accessible-controls">
                <summary>Tile controls and threat preview</summary>
                <TacticalBoard
                  grid={playback.grid}
                  participants={participants}
                  stats={playback.stats}
                  session={session}
                  footprint={playback.cue?.tiles}
                />
              </details>
            )}
          </div>
          {session ? (
            <BattleCommandPanel
              compact
              session={session}
              stats={playback.stats}
              status={status}
              targetNames={names(selected)}
            />
          ) : (
            inspector
          )}
        </div>
      </section>
      {session && (
        <Dialog.Portal>
          <Dialog.Overlay className="battle-inspector-backdrop" />
          <Dialog.Content
            className="battle-3d battle-inspector-dialog"
            data-encounter={encounter.id}
            aria-describedby={undefined}
          >
            <div className="battle-inspector-dialog-heading">
              <Dialog.Title>Entity inspector</Dialog.Title>
              <Dialog.Close aria-label="Close inspector">Close ×</Dialog.Close>
            </div>
            {inspector}
          </Dialog.Content>
        </Dialog.Portal>
      )}
    </Dialog.Root>
  );
}
