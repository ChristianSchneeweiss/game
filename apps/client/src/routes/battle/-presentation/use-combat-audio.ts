import { useEffect, useRef, useState } from "react";
import { combatSounds, soundRegions } from "./combat-sounds";
import type { usePlayback } from "./use-playback";

const preference = "shards.battle.sound";

function soundEnabled() {
  try {
    return localStorage.getItem(preference) !== "off";
  } catch {
    return true;
  }
}

export function useCombatAudio(playback: ReturnType<typeof usePlayback>) {
  const [enabled, setEnabled] = useState(soundEnabled);
  const [unavailable, setUnavailable] = useState(
    typeof window.AudioContext === "undefined",
  );
  const context = useRef<AudioContext | null>(null);
  const bank = useRef<Promise<AudioBuffer> | null>(null);
  const active = useRef(new Set<AudioBufferSourceNode>());
  const last = useRef("");

  function prepare() {
    if (unavailable) return;
    try {
      const audio = (context.current ??= new AudioContext());
      if (audio.state === "suspended") void audio.resume().catch(() => {});
      if (!bank.current) {
        bank.current = fetch("/audio/combat.wav")
          .then((response) => {
            if (!response.ok) throw new Error("Battle sound unavailable");
            return response.arrayBuffer();
          })
          .then((bytes) => audio.decodeAudioData(bytes));
        bank.current.catch(() => {
          if (context.current === audio) setUnavailable(true);
        });
      }
    } catch {
      setUnavailable(true);
    }
  }

  function stop() {
    for (const source of active.current) source.stop();
    active.current.clear();
  }

  useEffect(() => {
    const hide = () => {
      if (document.hidden) stop();
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      stop();
      void context.current?.close().catch(() => {});
      context.current = null;
      bank.current = null;
    };
  }, []);

  const {
    cue,
    cueKey,
    contact,
    speed,
    playing,
    reducedMotion,
    historyRevision,
    phaseProgress,
  } = playback;
  useEffect(() => {
    stop();
  }, [enabled, playing, historyRevision]);

  useEffect(() => {
    const audio = context.current;
    const key = `${cueKey}:${contact ? "impact" : "start"}`;
    if (
      !enabled ||
      !playing ||
      !cue ||
      !audio ||
      !bank.current ||
      last.current === key
    )
      return;
    const quick = reducedMotion || speed === 4;
    const sounds = combatSounds(cue, contact, quick);
    let cancelled = false;
    bank.current
      .then((buffer) => {
        if (
          cancelled ||
          document.hidden ||
          audio.state !== "running" ||
          phaseProgress() > 0.65
        )
          return;
        last.current = key;
        for (const name of sounds) {
          const region = soundRegions.get(name)!;
          const source = audio.createBufferSource();
          const gain = audio.createGain();
          source.buffer = buffer;
          source.playbackRate.value =
            speed === 1 ? 1 : speed === 2 ? 1.12 : 1.25;
          gain.gain.value = (quick ? 0.13 : 0.34) / Math.sqrt(sounds.length);
          source.connect(gain).connect(audio.destination);
          source.onended = () => {
            active.current.delete(source);
            source.disconnect();
            gain.disconnect();
          };
          active.current.add(source);
          source.start(0, region.start, region.duration);
        }
      })
      .catch(() => {
        if (!cancelled) setUnavailable(true);
      });
    return () => {
      cancelled = true;
    };
  }, [
    cue,
    cueKey,
    contact,
    enabled,
    playing,
    speed,
    reducedMotion,
    phaseProgress,
  ]);

  return {
    enabled: enabled && !unavailable,
    unavailable,
    prepare: enabled ? prepare : undefined,
    toggle() {
      if (!enabled) prepare();
      setEnabled(!enabled);
      try {
        localStorage.setItem(preference, enabled ? "off" : "on");
      } catch {
        return;
      }
    },
  };
}
