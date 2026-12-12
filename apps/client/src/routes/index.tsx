import { destinations, SanctumCrest } from "@/components/header-frame";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { trpc } from "@/utils/trpc";
import { parseLibrarySearch } from "@/features/library/library-search";
import {
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
} from "@clerk/clerk-react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  CornerDownLeft,
  LogIn,
  Swords,
  UserPlus,
} from "lucide-react";
import { useEffect, useRef } from "react";
import "@/styles/home.css";

export const Route = createFileRoute("/")({ component: HomePage });

function BattleLinks() {
  const battles = useQuery(
    trpc.activeBattles.queryOptions(undefined, { refetchInterval: 60_000 }),
  );
  if (battles.isPending)
    return <p role="status">Looking for active battles…</p>;
  if (battles.isError)
    return (
      <button onClick={() => void battles.refetch()}>
        <Swords /> Retry loading battles
      </button>
    );
  if (!battles.data.length) return null;
  if (battles.data.length === 1)
    return (
      <Link to="/battle/$id" params={{ id: battles.data[0].battleId }}>
        <Swords aria-hidden="true" />
        Live battle
      </Link>
    );
  return (
    <Dialog>
      <DialogTrigger>
        <Swords aria-hidden="true" />
        Live battles
      </DialogTrigger>
      <DialogContent aria-describedby={undefined}>
        <DialogTitle>Live battles</DialogTitle>
        {battles.data.map(({ battleId }) => (
          <Link
            className="rpg-button rpg-button-outline"
            key={battleId}
            to="/battle/$id"
            params={{ id: battleId }}
          >
            <Swords aria-hidden="true" />
            Battle {battleId.slice(0, 8)}
          </Link>
        ))}
      </DialogContent>
    </Dialog>
  );
}

function HomePage() {
  const menu = useRef<HTMLElement>(null);
  useEffect(() => {
    function moveFocus(event: KeyboardEvent) {
      const target = document.activeElement;
      if (
        !menu.current ||
        (target !== document.body && !menu.current.contains(target))
      )
        return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
        return;
      const entries = Array.from(
        menu.current.querySelectorAll<HTMLElement>("a, button"),
      );
      if (!entries.length) return;
      const current = entries.findIndex((entry) => entry === target);
      if (event.key === "Enter" && current < 0) {
        event.preventDefault();
        entries[0].click();
      }
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      event.preventDefault();
      const index =
        event.key === "ArrowDown"
          ? current + 1
          : (current <= 0 ? entries.length : current) - 1;
      entries[index % entries.length].focus();
    }
    window.addEventListener("keydown", moveFocus);
    return () => window.removeEventListener("keydown", moveFocus);
  }, []);

  return (
    <main id="main-content" tabIndex={-1} className="title-scene">
      <SignedIn>
        <div className="camp-scene" aria-hidden="true" />
      </SignedIn>
      <div className="title-sparks" aria-hidden="true">
        {Array.from({ length: 28 }, (_, index) => (
          <i
            key={index}
            style={{
              left: `${(index * 37) % 100}%`,
              bottom: `${(index * 11) % 29}%`,
              animationDelay: `${-index * 0.83}s`,
              animationDuration: `${7 + (index % 6)}s`,
            }}
          />
        ))}
      </div>
      <div className="title-content">
        <h1 aria-label="Shards of Affinity">
          <SanctumCrest />
          <span>Shards</span>
          <em>of</em>
          <strong>Affinity</strong>
        </h1>
        <nav className="title-menu" aria-label="Play" ref={menu}>
          <SignedIn>
            <BattleLinks />
            {destinations.map(({ to, icon: Icon, label }) => (
              <Link key={to} to={to}>
                <Icon aria-hidden="true" />
                {label}
              </Link>
            ))}
          </SignedIn>
          <SignedOut>
            <SignUpButton mode="modal">
              <button>
                <UserPlus aria-hidden="true" />
                Create account
              </button>
            </SignUpButton>
            <SignInButton mode="modal">
              <button>
                <LogIn aria-hidden="true" />
                Sign in
              </button>
            </SignInButton>
            <Link to="/library" search={parseLibrarySearch({})}>
              <BookOpen aria-hidden="true" />
              Library
            </Link>
          </SignedOut>
        </nav>
      </div>
      <div className="title-keys" aria-hidden="true">
        <kbd>
          <ArrowUp />
        </kbd>
        <kbd>
          <ArrowDown />
        </kbd>{" "}
        Navigate
        <kbd>
          <CornerDownLeft />
        </kbd>{" "}
        Select
      </div>
    </main>
  );
}
