import { queryClient, trpc } from "@/utils/trpc";
import { DungeonKeySchema } from "@loot-game/game/dungeons/dungeon-keys";
import {
  useIsMutating,
  useMutation,
  useSuspenseQueries,
} from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ExpeditionTitle,
  PartyCard,
  WaveTrail,
} from "@/features/expedition/run-ui";
import { nature, prepSearch } from "@/features/expedition/run-info";
import { dungeonCatalog } from "@/features/expedition/realm-catalog";
import { PartyReadiness } from "@/features/expedition/party-readiness";
import { PreparationBuild } from "@/features/social/preparation-build";
import { CreateSharedPreparation } from "@/features/social/preparation-actions";

export const Route = createFileRoute("/dungeons/prepare")({
  validateSearch: (search: Record<string, unknown>) => ({
    key: DungeonKeySchema.catch("trial-of-the-nature").parse(search.key),
    party: Array.isArray(search.party)
      ? search.party.filter((id): id is string => typeof id === "string")
      : undefined,
  }),
  component: PrepareRun,
});
function PrepareRun() {
  const search = Route.useSearch();
  const realm = dungeonCatalog.find((entry) => entry.key === search.key);
  const navigate = useNavigate();
  const [{ data: characters }, { data: config }] = useSuspenseQueries({
    queries: [
      trpc.character.getCharacters.queryOptions(),
      trpc.dungeon.getConfig.queryOptions({ key: search.key }),
    ],
  });
  const equipping = useIsMutating({
    mutationKey: trpc.character.equipSpell.mutationKey(),
  });
  const unequipping = useIsMutating({
    mutationKey: trpc.character.unequipSpell.mutationKey(),
  });
  const equippingGear = useIsMutating({
    mutationKey: trpc.character.equipEquipment.mutationKey(),
  });
  const unequippingGear = useIsMutating({
    mutationKey: trpc.character.unequipEquipment.mutationKey(),
  });
  const updatingBuild =
    equipping + unequipping + equippingGear + unequippingGear > 0;
  const partyIds =
    search.party ??
    characters
      .toSorted((a, b) => b.level - a.level)
      .slice(0, config.maxPartySize)
      .map((c) => c.id);
  const selectedIds = new Set(partyIds);
  const party = characters.filter((character) => selectedIds.has(character.id));
  const enter = useMutation(
    trpc.dungeon.enterDungeon.mutationOptions({
      onSuccess: async (run) => {
        await queryClient.invalidateQueries({
          queryKey: trpc.dungeon.allDungeons.queryKey(),
        });
        await navigate({ to: "/dungeons/$id", params: { id: run.id } });
      },
    }),
  );
  function toggle(id: string) {
    const next = partyIds.includes(id)
      ? partyIds.filter((value) => value !== id)
      : partyIds.length < config.maxPartySize
        ? [...partyIds, id]
        : [...partyIds.slice(0, -1), id];
    void navigate({
      to: "/dungeons/prepare",
      search: prepSearch(next, search.key),
      replace: true,
    });
  }
  return (
    <main id="main-content" tabIndex={-1} className="expedition">
      <div className="expedition-shell">
        <Link className="expedition-back" to="/dungeons">
          ← All expeditions
        </Link>
        <ExpeditionTitle
          realm={search.key}
          eyebrow={`${config.availableEnemies.length} waves${realm ? ` · Suggested level ${realm.recommendedMinLevel}–${realm.recommendedMaxLevel}` : ""}`}
          title={config.name}
        >
          {realm?.flavor ?? config.description}
        </ExpeditionTitle>
        <WaveTrail dungeonKey={search.key} waves={config.availableEnemies} />
        <div className="expedition-layout">
          <section>
            <div className="expedition-section-heading">
              <h2>Choose your party</h2>
              <span
                className="expedition-slot-status"
                data-empty={party.length < config.maxPartySize}
              >
                {party.length}/{config.maxPartySize} in party
              </span>
            </div>
            {characters.length === 0 ? (
              <p>
                <Link
                  className="rpg-button rpg-button-primary"
                  to="/characters"
                >
                  Create your first adventurer →
                </Link>
              </p>
            ) : (
              <div className="expedition-roster">
                {characters
                  .toSorted((a, b) => b.level - a.level)
                  .map((character) => (
                    <PartyCard
                      key={character.id}
                      character={character}
                      party={characters}
                      selected={selectedIds.has(character.id)}
                      onSelect={() => toggle(character.id)}
                    >
                      {selectedIds.has(character.id) && (
                        <PreparationBuild character={character} party={party} />
                      )}
                    </PartyCard>
                  ))}
              </div>
            )}
          </section>
          <aside className="expedition-prep-side">
            <div className="expedition-departure">
              <h2>
                {party.length
                  ? party.map((hero) => hero.name).join(" & ")
                  : "No party selected"}
              </h2>
              <p>
                Start at full health and mana. Both carry over between waves.
              </p>
              <PartyReadiness
                party={party}
                maxPartySize={config.maxPartySize}
              />
              <button
                className="rpg-button rpg-button-primary expedition-button"
                disabled={
                  party.length === 0 || enter.isPending || updatingBuild
                }
                onClick={() =>
                  enter.mutate({
                    key: search.key,
                    branching: true,
                    characters: party.map((c) => c.id),
                  })
                }
              >
                {enter.isPending ? "Preparing your run…" : "Enter dungeon →"}
              </button>
              {enter.error && (
                <p className="expedition-error" role="alert">
                  {enter.error.message}
                </p>
              )}
              <CreateSharedPreparation dungeonKey={search.key} />
            </div>
            <p className="expedition-muted">
              Each run reveals new paths to shrines, treasure and elite
              encounters.{" "}
              {search.key === nature.key &&
                "Seek out the Elder Treant for an Iron Cuirass and the Oakwarden for its staff and Nature’s Embrace."}
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}
