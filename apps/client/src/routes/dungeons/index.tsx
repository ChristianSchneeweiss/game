import { RpgPage } from "@/components/rpg-ui";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RealmMap } from "@/features/expedition/realm-map";
import {
  dungeonCatalog,
  dungeonName,
} from "@/features/expedition/realm-catalog";
import { SharedPreparations } from "@/features/social/shared-preparations";
import { queryClient, trpc, type trpcClient } from "@/utils/trpc";
import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { ArrowRight, BookOpen, ChevronDown, Trash2 } from "lucide-react";
import { useState } from "react";

type DungeonSummary = Awaited<
  ReturnType<typeof trpcClient.dungeon.allDungeons.query>
>[number];

dayjs.extend(relativeTime);

export const Route = createFileRoute("/dungeons/")({
  component: DungeonAtlas,
});

function DungeonAtlas() {
  const [removing, setRemoving] = useState<DungeonSummary>();
  const [expanded, setExpanded] = useState<string>();
  const { data: dungeons } = useSuspenseQuery(
    trpc.dungeon.allDungeons.queryOptions(undefined, { refetchInterval: 5000 }),
  );
  const { data: characters } = useSuspenseQuery(
    trpc.character.getCharacters.queryOptions(),
  );
  const remove = useMutation(
    trpc.dungeon.removeDungeon.mutationOptions({
      onSuccess: () =>
        queryClient.invalidateQueries({
          queryKey: trpc.dungeon.allDungeons.queryKey(),
        }),
    }),
  );
  const live = dungeons.filter((run) => run.activeBattle);
  const active = dungeons.filter(
    (run) => !run.cleared && !run.activeBattle && !run.abandonedAt,
  );
  const cleared = dungeons.filter((run) => run.cleared);
  const abandoned = dungeons.filter((run) => run.abandonedAt);
  const levels = characters
    .map((hero) => hero.level)
    .sort((first, second) => second - first)
    .slice(0, 3);
  const rosterLevel = levels.length
    ? Math.max(
        1,
        Math.round(
          levels.reduce((sum, level) => sum + level, 0) / levels.length,
        ),
      )
    : 1;
  const matches = dungeonCatalog.filter(
    (realm) =>
      rosterLevel >= realm.recommendedMinLevel &&
      rosterLevel <= realm.recommendedMaxLevel,
  );
  const recommended = matches.length ? matches : dungeonCatalog.slice(-1);
  const groups = [
    { title: "In battle", runs: live },
    { title: "Active dungeons", runs: active },
    { title: "Cleared dungeons", runs: cleared },
    { title: "Abandoned expeditions", runs: abandoned },
  ];

  return (
    <RpgPage className="dungeon-page">
      <Dialog>
        <RealmMap
          recommended={new Set(recommended.map((realm) => realm.key))}
          rosterLevel={rosterLevel}
          active={active.length + live.length}
          resume={live[0] ?? active[0]}
        />
        <DialogContent className="expedition-log" aria-describedby={undefined}>
          <DialogTitle>
            <BookOpen aria-hidden="true" /> Expedition log
          </DialogTitle>
          <div className="log-pages">
            {remove.error && (
              <p className="expedition-error" role="alert">
                {remove.error.message}
              </p>
            )}
            <SharedPreparations />
            {dungeons.length === 0 && (
              <p className="rpg-copy">
                Choose a realm on the map to start your first dungeon. Your
                saved runs and completed encounters will appear here.
              </p>
            )}
            {groups.map(
              ({ title, runs }) =>
                runs.length > 0 && (
                  <section key={title}>
                    <h3>
                      {title} <span>{runs.length}</span>
                    </h3>
                    {runs.map((run) => (
                      <LogEntry
                        key={run.id}
                        run={run}
                        expanded={expanded === run.id}
                        onToggle={() =>
                          setExpanded(expanded === run.id ? undefined : run.id)
                        }
                        onDelete={() => setRemoving(run)}
                        pending={remove.isPending}
                      />
                    ))}
                  </section>
                ),
            )}
          </div>
          <AlertDialog
            open={!!removing}
            onOpenChange={() => setRemoving(undefined)}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete dungeon?</AlertDialogTitle>
                <AlertDialogDescription>
                  This permanently deletes{" "}
                  {removing && dungeonName(removing.key)} and all data for this
                  run.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => removing && remove.mutate({ id: removing.id })}
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </DialogContent>
      </Dialog>
    </RpgPage>
  );
}

function LogEntry({
  run,
  expanded,
  onToggle,
  onDelete,
  pending,
}: {
  run: DungeonSummary;
  expanded: boolean;
  onToggle: () => void;
  onDelete: () => void;
  pending: boolean;
}) {
  const heading = (
    <>
      <span className="realm-scene" data-realm={run.key} aria-hidden="true" />
      <span>
        <strong>{dungeonName(run.key)}</strong>
        {run.cleared ? `${run.round} waves cleared` : `Wave ${run.round + 1}`}
        {run.shared && (run.guest ? " · Guest" : " · Host")} · Started{" "}
        {dayjs(run.createdAt).fromNow()}
      </span>
    </>
  );
  return (
    <article className="log-entry">
      {run.cleared ? (
        <button aria-expanded={expanded} onClick={onToggle}>
          {heading}
          <ChevronDown size={18} aria-hidden="true" />
        </button>
      ) : (
        <Link to="/dungeons/$id" params={{ id: run.id }}>
          {heading}
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      )}
      {!run.shared && (
        <Button
          size="icon"
          variant="ghostRelic"
          aria-label={`Delete dungeon ${dungeonName(run.key)}`}
          onClick={onDelete}
          disabled={pending}
        >
          <Trash2 size={16} aria-hidden="true" />
        </Button>
      )}
      {run.cleared && expanded && (
        <div>
          <span>
            {dayjs(run.createdAt).format("MMM D, YYYY")} ·{" "}
            {run.guest ? "Guest" : "Owned"}
          </span>
          <Link to="/dungeons/$id" params={{ id: run.id }}>
            Open archive →
          </Link>
        </div>
      )}
    </article>
  );
}
