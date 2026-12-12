import { useState } from "react";
import { SignInButton } from "@clerk/clerk-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronRight, Plus, Search, Sparkles } from "lucide-react";
import { ActorPortrait } from "@/components/game-art";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Feedback } from "@/components/ui/status";
import { queryClient, trpc } from "@/utils/trpc";
import { userStore } from "@/utils/user-store";
import { HeroShowcase } from "./-components/hero-showcase";
import "./characters.css";
import "./hall.css";

export const Route = createFileRoute("/characters/")({
  validateSearch: (search): { hero?: string } => ({
    hero: typeof search.hero === "string" ? search.hero : undefined,
  }),
  component: CharactersComponent,
});

function CharactersComponent() {
  const user = userStore((state) => state.user);
  const { hero } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [search, setSearch] = useState("");
  const {
    data: characters = [],
    isLoading,
    refetch,
  } = useQuery(
    trpc.character.getCharacters.queryOptions(undefined, {
      enabled: !!user,
      staleTime: 60_000,
      throwOnError: true,
    }),
  );
  const select = (id: string) =>
    navigate({ search: { hero: id }, replace: true, resetScroll: false });
  const creation = useMutation(
    trpc.character.createCharacter.mutationOptions({
      onMutate: () => new Set(characters.map(({ id }) => id)),
      onSuccess: async (_result, _variables, previous) => {
        setSearch("");
        const updated = await refetch();
        const created = updated.data?.find(({ id }) => !previous?.has(id));
        if (created) await select(created.id);
      },
    }),
  );
  const visible = characters.filter((character) =>
    character.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const selected = visible.find(({ id }) => id === hero) ?? visible[0];
  const create = user ? (
    <Button
      variant={characters.length ? "ghost" : "relic"}
      pending={creation.isPending}
      onClick={() => creation.mutate()}
    >
      <Plus aria-hidden="true" />
      {creation.isPending ? "Creating…" : "Create character"}
    </Button>
  ) : (
    <SignInButton mode="modal">
      <Button>Sign in</Button>
    </SignInButton>
  );
  const error = creation.error && (
    <Feedback error>{creation.error.message}</Feedback>
  );
  return (
    <main id="main-content" tabIndex={-1} className="hero-hall">
      {isLoading || !characters.length ? (
        <div className="hall-arrival">
          {isLoading ? (
            <p role="status">Loading characters…</p>
          ) : (
            <>
              <h1>Your roster is empty</h1>
              <p>
                {user
                  ? "Create your first adventurer to choose their spells and gear."
                  : "Sign in to meet your adventurers."}
              </p>
              {create}
              {error}
            </>
          )}
        </div>
      ) : (
        <>
          <section aria-label="Party roster" className="hall-roster">
            <h1>Characters</h1>
            {characters.length > 4 && (
              <label className="hall-filter">
                <Search size={16} aria-hidden="true" />
                <Input
                  type="search"
                  aria-label="Search characters"
                  placeholder="Find a character…"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </label>
            )}
            <div className="hall-choices">
              {visible.map((character) => (
                <button
                  type="button"
                  key={character.id}
                  aria-pressed={character.id === selected?.id}
                  onClick={() => void select(character.id)}
                  onFocus={() =>
                    void queryClient.prefetchQuery(
                      trpc.character.getCharacter.queryOptions(
                        { id: character.id },
                        { staleTime: 60_000 },
                      ),
                    )
                  }
                >
                  <span className="hall-face">
                    <ActorPortrait actor={character} />
                  </span>
                  <span>
                    <strong>{character.name}</strong>
                    <small>
                      Level {character.level}
                      {character.statPointsAvailable > 0 && (
                        <span
                          title={`${character.statPointsAvailable} points available`}
                        >
                          <Sparkles size={13} aria-hidden="true" />
                          <span className="sr-only">
                            {" "}
                            {character.statPointsAvailable} points available
                          </span>
                        </span>
                      )}
                    </small>
                  </span>
                  {character.id === selected?.id && (
                    <ChevronRight
                      className="hall-pointer"
                      size={18}
                      aria-hidden="true"
                    />
                  )}
                </button>
              ))}
            </div>
            {!selected && (
              <div role="status">
                <p>No characters found</p>
                <Button variant="outline" onClick={() => setSearch("")}>
                  Clear search
                </Button>
              </div>
            )}
            {create}
            {error}
          </section>
          {selected && <HeroShowcase character={selected} />}
        </>
      )}
    </main>
  );
}
