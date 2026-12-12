import { SignInButton, SignedIn, SignedOut } from "@clerk/clerk-react";
import {
  Link,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { Button } from "./ui/button";
import { queryClient } from "@/utils/trpc";

export function PageError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <main id="main-content" tabIndex={-1} className="game-recovery">
      <section aria-labelledby="page-error-title">
        <h1 id="page-error-title">We couldn't open this page.</h1>
        <SignedOut>
          <p>Sign in to return to your party and expeditions.</p>
          <SignInButton mode="modal">
            <Button>Sign in</Button>
          </SignInButton>
        </SignedOut>
        <SignedIn>
          <p>
            This page may be unavailable, or it may belong to another party.
          </p>
          <Button
            onClick={() => {
              void queryClient.resetQueries();
              reset();
              void router.invalidate();
            }}
          >
            Try again
          </Button>
        </SignedIn>
        <Link className="rpg-link" to="/dungeons">
          Return to expeditions →
        </Link>
        <Link className="rpg-link" to="/characters">
          Create or manage characters →
        </Link>
      </section>
    </main>
  );
}

export function PageNotFound() {
  return (
    <main id="main-content" tabIndex={-1} className="game-recovery">
      <section>
        <h1>This path doesn't exist.</h1>
        <p>Choose another path on the dungeon map.</p>
        <Link className="rpg-button rpg-button-primary" to="/dungeons">
          All expeditions →
        </Link>
      </section>
    </main>
  );
}
