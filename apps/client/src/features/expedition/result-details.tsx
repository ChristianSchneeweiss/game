import { Link } from "@tanstack/react-router";
import { ActorPortrait } from "@/components/game-art";
import { ExpeditionTitle } from "./run-ui";
import { PlayAgainTogether } from "@/features/social/play-again-together";
import {
  prepSearch,
  resultCopy,
  type BattleContext,
  type BattleResultData,
  type DungeonRunData,
} from "./run-info";

export function ResultHeading({
  victory,
  context,
}: {
  victory: boolean;
  context?: BattleContext;
}) {
  const copy = resultCopy(victory, context);
  return (
    <ExpeditionTitle
      realm={context?.run.key}
      outcome={victory ? "victory" : "defeat"}
      eyebrow={copy.eyebrow}
      title={victory ? "Victory" : "Defeat"}
    >
      {copy.description}
    </ExpeditionTitle>
  );
}
export function ResultParty({
  data,
  context,
  pending,
}: {
  data: BattleResultData;
  context?: BattleContext;
  pending: boolean;
}) {
  const participants = new Map(
    data.participants.map((entity) => [entity.id, entity]),
  );
  const awards = new Map(
    context?.xpAwards.map((award) => [award.characterId, award.xp]),
  );
  const saved = Boolean(context?.attempt.completedAt);
  return (
    <div className="expedition-result-party">
      {data.teamA.map((hero) => (
        <div
          className="expedition-result-hero"
          data-fallen={hero.dead}
          key={hero.id}
        >
          <ActorPortrait
            actor={{ id: hero.id, team: "TEAM_A" }}
            participants={data.participants}
          />
          <div>
            <strong>{participants.get(hero.id)?.name ?? hero.id}</strong>
            <p>
              {hero.dead
                ? "Fallen"
                : `${Math.ceil(hero.health)} HP · ${Math.ceil(hero.mana)} MP remaining`}
            </p>
          </div>
          <span>
            {saved
              ? `+${awards.get(hero.id) ?? 0} XP`
              : pending
                ? "Saving XP…"
                : ""}
          </span>
        </div>
      ))}
    </div>
  );
}
export function ResultNextStep({
  run,
  saved,
  pending,
  victory,
}: {
  run?: DungeonRunData;
  saved: boolean;
  pending: boolean;
  victory: boolean;
}) {
  if (!run || !saved)
    return (
      <button
        className="rpg-button rpg-button-primary expedition-button"
        disabled
      >
        {pending ? "Saving your expedition…" : "Expedition unavailable"}
      </button>
    );
  if (run.abandonedAt)
    return (
      <Link
        className="rpg-button rpg-button-primary expedition-button"
        to="/dungeons/$id"
        params={{ id: run.id }}
      >
        View ended run & rewards →
      </Link>
    );
  if (run.shared && (run.cleared || !victory))
    return <PlayAgainTogether run={run} />;
  if (run.cleared || !victory)
    return (
      <Link
        className="rpg-button rpg-button-primary expedition-button"
        to="/dungeons/prepare"
        search={prepSearch(
          run.playerTeam.map((hero) => hero.id),
          run.key,
        )}
      >
        Equip & run again →
      </Link>
    );
  return (
    <Link
      className="rpg-button rpg-button-primary expedition-button"
      to="/dungeons/$id"
      params={{ id: run.id }}
    >
      Continue to wave {run.round + 1} →
    </Link>
  );
}
