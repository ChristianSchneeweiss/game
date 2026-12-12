import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Entity } from "@loot-game/game/entity-types";
import type { TimelineEventFull } from "@loot-game/game/timeline-events";
import type { EffectTracking } from "@loot-game/game/bm";
import type { InBetweenCharacterData } from "@loot-game/game/dungeons/types";
import { buildTimeline, historyChange } from "./timeline";
import { impactFraction } from "./visual-manifest";
import {
  afterBookkeeping,
  cueDuration,
  isBookkeeping,
  playbackPhase,
} from "./presentation-timing";
import { buildConditionDetails } from "./battle-effects";
import { combatImpact } from "./combat-impact";

export function usePlayback(
  participants: Entity[],
  events: TimelineEventFull[],
  effects: EffectTracking,
  reset: number,
  replay = false,
  starts?: InBetweenCharacterData[],
) {
  const frames = useMemo(
    () => buildTimeline(participants, events, starts, effects),
    [participants, events, starts, effects],
  );
  const conditions = useMemo(
    () => buildConditionDetails(participants, events, effects),
    [participants, events, effects],
  );
  const [position, setPosition] = useState({ cursor: 0, impact: false });
  const [historyRevision, setHistoryRevision] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [playing, setPlaying] = useState(!replay);
  const [reducedMotion, setReducedMotion] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const previous = useRef({ events, reset });

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReducedMotion(media.matches);
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);

  useEffect(() => {
    const change = historyChange(previous.current.events, events);
    if (
      previous.current.reset !== reset ||
      change === "replace" ||
      (!replay && events.length - position.cursor > 40)
    ) {
      setHistoryRevision((revision) => revision + 1);
      setPosition({ cursor: replay ? 0 : events.length, impact: false });
    }
    previous.current = { events, reset };
  }, [events, reset, replay, position.cursor]);

  useEffect(() => {
    if (replay) return;
    const catchUp = () => {
      if (document.visibilityState === "visible")
        setPosition({ cursor: events.length, impact: false });
    };
    document.addEventListener("visibilitychange", catchUp);
    return () => document.removeEventListener("visibilitychange", catchUp);
  }, [replay, events.length]);

  const cursor = Math.min(position.cursor, events.length);
  const next = frames[cursor + 1];
  const contact = useMemo(
    () =>
      position.impact && next ? combatImpact(frames[cursor], next) : undefined,
    [position.impact, frames, cursor, next],
  );
  const hasNext = !!next;
  const bookkeeping = isBookkeeping(next);
  const duration = cueDuration(next?.cue);
  const settledCursor = afterBookkeeping(
    frames,
    bookkeeping ? cursor : cursor + 1,
  );
  const phase = useMemo(playbackPhase, [
    reset,
    historyRevision,
    cursor,
    position.impact,
  ]);
  useEffect(() => {
    if (!playing || !hasNext) return;
    const delay =
      ((bookkeeping ? 0 : reducedMotion ? 80 : duration) *
        (position.impact ? 1 - impactFraction : impactFraction)) /
      speed;
    const timer = window.setTimeout(
      () =>
        setPosition((p) =>
          p.impact || bookkeeping
            ? { cursor: settledCursor, impact: false }
            : { ...p, impact: true },
        ),
      phase.start(delay),
    );
    return () => {
      phase.pause();
      clearTimeout(timer);
    };
  }, [
    phase,
    playing,
    hasNext,
    bookkeeping,
    duration,
    settledCursor,
    position.impact,
    speed,
    reducedMotion,
  ]);

  const seek = useCallback(
    (value: number) => {
      setHistoryRevision((revision) => revision + 1);
      setPosition({
        cursor: Math.max(0, Math.min(events.length, value)),
        impact: false,
      });
    },
    [events.length],
  );
  const skip = useCallback(() => seek(events.length), [seek, events.length]);
  return {
    frames,
    conditions,
    stats: frames[cursor + (position.impact && next ? 1 : 0)].stats,
    grid: frames[cursor + (position.impact && next ? 1 : 0)].grid,
    shownCursor: cursor + (position.impact && next ? 1 : 0),
    cursor,
    caughtUp: cursor === events.length,
    cue: bookkeeping ? undefined : next?.cue,
    durationMs: duration || 1000,
    cueKey: `${reset}:${historyRevision}:${cursor}`,
    historyRevision,
    impact: position.impact,
    contact,
    phaseProgress: phase.progress,
    cueProgress: () =>
      position.impact
        ? impactFraction + (1 - impactFraction) * phase.progress()
        : impactFraction * phase.progress(),
    speed,
    setSpeed,
    reducedMotion,
    setReducedMotion,
    playing,
    setPlaying,
    skip,
    seek,
  };
}
