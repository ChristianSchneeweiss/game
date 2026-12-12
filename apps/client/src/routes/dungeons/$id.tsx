import { queryClient, trpc } from "@/utils/trpc";
import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ExpeditionTitle,
  PartyCard,
  WaveTrail,
} from "@/features/expedition/run-ui";
import { runCopy } from "@/features/expedition/run-info";
import { RunDeparture } from "@/features/expedition/run-departure";
import { RoutePlanner } from "@/features/expedition/route-planner";
import { RunRewards } from "@/features/expedition/run-rewards";
import { SharedRunDeparture } from "@/features/social/shared-run-departure";
import { finishAccountAction } from "@/features/social/social-queries";
import { userStore } from "@/utils/user-store";

export const Route = createFileRoute("/dungeons/$id")({
  component: DungeonRun,
});
function DungeonRun() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const userId = userStore((state) => state.user?.id);
  const { data: run } = useSuspenseQuery(
    trpc.dungeon.getRun.queryOptions(
      { id },
      {
        refetchInterval: (query) =>
          query.state.data?.activeBattle
            ? 2000
            : query.state.data?.cleared
              ? false
              : 5000,
      },
    ),
  );
  const fight = useMutation(
    trpc.dungeon.fightDungeon.mutationOptions({
      onSuccess: (battleId) =>
        finishAccountAction(
          userId,
          () =>
            queryClient.invalidateQueries({
              queryKey: trpc.dungeon.getRun.queryKey({ id }),
            }),
          () => navigate({ to: "/battle/$id", params: { id: battleId } }),
        ),
      onError: () => {
        void queryClient.invalidateQueries({
          queryKey: trpc.dungeon.getRun.queryKey({ id }),
        });
      },
    }),
  );
  const copy = runCopy(run);
  const lastBattle = run.battles.filter((battle) => battle.completedAt).at(-1);
  return (
    <main id="main-content" tabIndex={-1} className="expedition">
      <div className="expedition-shell">
        <Link className="expedition-back" to="/dungeons">
          ← All expeditions
        </Link>
        <ExpeditionTitle
          realm={run.key}
          eyebrow={copy.eyebrow}
          title={copy.title}
        >
          {copy.description}
        </ExpeditionTitle>
        {run.route ? (
          <RoutePlanner key={`${run.id}:${run.round}`} run={run} />
        ) : (
          <WaveTrail
            dungeonKey={run.key}
            waves={run.actualEnemies.map((wave) =>
              wave.map((enemy) => enemy.type),
            )}
            completed={run.round}
            active={run.activeBattle}
          />
        )}
        <div className="expedition-layout">
          <section>
            <div className="expedition-section-heading">
              <h2>Your party</h2>
              {lastBattle && (
                <Link
                  className="expedition-text-link"
                  to="/battle/finished/$id"
                  params={{ id: lastBattle.battleId }}
                >
                  Review wave {lastBattle.round + 1} & rewards →
                </Link>
              )}
            </div>
            <div className="expedition-roster">
              {run.playerTeam.map((character) => (
                <PartyCard
                  key={character.id}
                  character={character}
                  party={run.playerTeam}
                />
              ))}
            </div>
          </section>
          {run.shared ? (
            <SharedRunDeparture
              run={run}
              onFight={() =>
                fight.mutate({ id, expectedRevision: run.shared?.revision })
              }
              pending={fight.isPending}
              error={fight.error?.message}
            />
          ) : (
            <RunDeparture
              run={run}
              onFight={() => fight.mutate({ id })}
              pending={fight.isPending}
              error={fight.error?.message}
            />
          )}
        </div>
        <RunRewards rewards={run.loot} />
      </div>
    </main>
  );
}
