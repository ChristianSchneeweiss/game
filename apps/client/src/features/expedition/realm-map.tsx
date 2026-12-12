import { Link } from "@tanstack/react-router";
import { DialogTrigger } from "@/components/ui/dialog";
import type { DungeonKey } from "@loot-game/game/dungeons/dungeon-keys";
import { ArrowRight, BookOpen, Compass } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { dungeonCatalog, dungeonName } from "./realm-catalog";
import "./expedition.css";
import "./realm-map.css";

export function RealmMap({
  recommended,
  rosterLevel,
  active,
  resume,
}: {
  recommended: Set<DungeonKey>;
  rosterLevel: number;
  active: number;
  resume?: { id: string; key: string };
}) {
  const [picked, setPicked] = useState<DungeonKey>();
  const selected =
    dungeonCatalog.find((realm) =>
      picked ? realm.key === picked : recommended.has(realm.key),
    ) ?? dungeonCatalog[0]!;
  const recommendedHere = recommended.has(selected.key);
  return (
    <section className="realm-map" aria-label="Expedition map">
      <header>
        <h1>
          <Compass aria-hidden="true" />
          Dungeons
        </h1>
        <div className="realm-history">
          {resume && (
            <Link to="/dungeons/$id" params={{ id: resume.id }}>
              Resume {dungeonName(resume.key)}{" "}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          )}
          <DialogTrigger>
            <BookOpen size={17} aria-hidden="true" /> Expedition log{" "}
            {active > 0 && <span>{active}</span>}
          </DialogTrigger>
        </div>
      </header>
      <div className="realm-landmarks">
        {dungeonCatalog.map((realm) => (
          <button
            type="button"
            key={realm.key}
            className="realm-pin"
            style={
              {
                left: `${realm.position[0]}%`,
                top: `${realm.position[1]}%`,
                "--rune": realm.color,
              } as CSSProperties
            }
            aria-pressed={realm.key === selected.key}
            onClick={() => setPicked(realm.key)}
          >
            <span className="realm-rune">
              <realm.icon aria-hidden="true" />
            </span>
            <span className="realm-name">{realm.title}</span>
            <span className="realm-level">
              Lv. {realm.recommendedMinLevel}–{realm.recommendedMaxLevel}
            </span>
          </button>
        ))}
      </div>
      <footer>
        <span
          className="realm-scene"
          data-realm={selected.key}
          aria-hidden="true"
        />
        <div aria-live="polite" aria-atomic="true">
          <small>
            Level {selected.recommendedMinLevel}–{selected.recommendedMaxLevel}
            {recommendedHere && <span>Recommended</span>}
          </small>
          <h2>{selected.title}</h2>
          <p>{selected.flavor}</p>
        </div>
        <div className="realm-journey">
          <Link
            className="rpg-button rpg-button-primary"
            to="/dungeons/prepare"
            search={{ key: selected.key, party: undefined }}
          >
            Prepare expedition <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <span>Roster level {rosterLevel}</span>
        </div>
      </footer>
    </section>
  );
}
