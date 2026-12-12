import { Link } from "@tanstack/react-router";
import { EnemyPortrait } from "@/components/game-art";
import { prepSearch, runPhase, type DungeonRunData } from "./run-info";

type Props = {
  run: DungeonRunData;
  onFight: () => void;
  pending: boolean;
  error?: string;
};
export function RunDeparture({ run, onFight, pending, error }: Props) {
  const phase = runPhase(run);
  const ended =
    phase === "cleared" || phase === "fallen" || phase === "abandoned";
  const enemies = run.actualEnemies[run.round] ?? [];
  return (
    <aside className="expedition-departure">
      <h2>{ended ? "The next chapter" : "Opponents"}</h2>
      {!ended && (
        <ul className="expedition-enemies">
          {enemies.map((enemy) => (
            <li key={enemy.id}>
              <EnemyPortrait type={enemy.type} />
              <div>
                <strong>{enemy.name}</strong>
                <span>
                  {enemy.health} HP · {enemy.mana} MP
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
      <RunAction run={run} onFight={onFight} pending={pending} />
      {error && (
        <p role="alert" className="expedition-error">
          {error}
        </p>
      )}
      <p className="expedition-muted">
        {ended
          ? "Collected spells and equipment are ready to equip during preparation."
          : "Health and mana carry into the next wave. Progress is saved after each battle."}
      </p>
    </aside>
  );
}
function RunAction({ run, onFight, pending }: Omit<Props, "error">) {
  const phase = runPhase(run);
  if (phase === "battle" && run.activeBattleId)
    return (
      <Link
        className="rpg-button rpg-button-primary expedition-button"
        to="/battle/$id"
        params={{ id: run.activeBattleId }}
      >
        Resume battle →
      </Link>
    );
  if (phase === "cleared" || phase === "fallen" || phase === "abandoned")
    return (
      <Link
        className="rpg-button rpg-button-primary expedition-button"
        to="/dungeons/prepare"
        search={prepSearch(
          run.playerTeam.map((hero) => hero.id),
          run.key,
        )}
      >
        Adjust build & start again →
      </Link>
    );
  return (
    <button
      className="rpg-button rpg-button-primary expedition-button"
      disabled={pending || phase !== "ready"}
      onClick={onFight}
    >
      {pending
        ? "Entering the clearing…"
        : phase === "choice"
          ? "Choose a path above"
          : `Fight wave ${run.round + 1} →`}
    </button>
  );
}
