import { useEffect, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  Compass,
  Map,
  Maximize,
  Menu,
  Minimize,
  Shield,
  Sparkles,
  Backpack,
  Users,
} from "lucide-react";
import { useSidebar } from "./ui/sidebar";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "./ui/sheet";
import "./header.css";

export const destinations = [
  { to: "/dungeons", label: "Dungeons", icon: Map },
  { to: "/characters", label: "Characters", icon: Shield },
  { to: "/spells", label: "Spells", icon: Sparkles },
  { to: "/items", label: "Items", icon: Backpack },
  { to: "/library", label: "Library", icon: BookOpen },
  { to: "/friends", label: "Friends", icon: Users },
] as const;

export function SanctumCrest() {
  return (
    <svg
      className="sanctum-crest"
      viewBox="0 0 100 104"
      fill="none"
      aria-hidden="true"
    >
      <g stroke="currentColor">
        <circle cx="50" cy="51" r="32" opacity=".65" />
        <path d="M50 2 76 51 50 102 24 51Z M2 51H28M72 51H98 M50 0V104" />
        <path
          d="m43 9-9 22-18 6 6 13-6 14 18 7 9 22M57 9l9 22 18 6-6 13 6 14-18 7-9 22"
          opacity=".75"
        />
        <path d="m16 18 14 12m54-12L70 30M16 84l14-12m54 12L70 72" />
        <path fill="currentColor" d="m10 46 3 5-3 5-3-5ZM90 46l3 5-3 5-3-5Z" />
      </g>
      <path
        d="M50 13 68 51 50 91 32 51Z"
        fill="#144d58"
        stroke="#fff1bc"
        strokeWidth="1.8"
      />
      <path d="m50 16-1 44-15-9Z" fill="#91ffed" />
      <path d="m50 16 16 35-17 9Z" fill="#2fbcbd" />
      <path d="m49 60 17-9-16 36Z" fill="#64ebe8" />
      <path d="m34 51 15-10 17 10-17 9Z" fill="#d2fffc" opacity=".78" />
    </svg>
  );
}

function Navigation({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Main navigation" className="game-navigation">
      {[
        { to: "/", label: "Home", icon: Compass } as const,
        ...destinations,
      ].map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          activeOptions={{ exact: to === "/" }}
          activeProps={{ className: "is-active", "aria-current": "page" }}
          onClick={onNavigate}
          aria-label={label}
          title={label}
        >
          <Icon aria-hidden="true" />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}

function FullscreenButton() {
  const [active, setActive] = useState(Boolean(document.fullscreenElement));
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    const update = () => setActive(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);
  if (!document.fullscreenEnabled || unavailable) return null;
  const label = active ? "Exit fullscreen" : "Enter fullscreen";
  return (
    <button
      type="button"
      className="game-header-action"
      title={label}
      aria-label={label}
      onClick={() => {
        const request = active
          ? document.exitFullscreen()
          : document.documentElement.requestFullscreen();
        void request.catch(() => setUnavailable(true));
      }}
    >
      {active ? <Minimize /> : <Maximize />}
    </button>
  );
}

export function HeaderFrame({ children }: { children: ReactNode }) {
  const { open, setOpen, openMobile, setOpenMobile, isMobile } = useSidebar();
  const change = isMobile ? setOpenMobile : setOpen;
  return (
    <header data-game-header className="game-toolbar">
      <a className="rpg-skip-link" href="#main-content">
        Skip to content
      </a>
      <Sheet open={isMobile ? openMobile : open} onOpenChange={change}>
        <SheetTrigger
          className="game-header-action"
          data-sidebar="trigger"
          aria-label="Toggle Sidebar"
          title="Game menu"
        >
          <Menu />
        </SheetTrigger>
        <SheetContent
          side="left"
          className="game-drawer"
          aria-describedby={undefined}
        >
          <SheetTitle>
            <SanctumCrest />
            Game navigation
          </SheetTitle>
          <Navigation onNavigate={() => change(false)} />
        </SheetContent>
      </Sheet>
      <Link
        to="/"
        className="game-header-brand"
        aria-label="Shards of Affinity home"
      >
        <SanctumCrest />
        <span>
          Shards <em>of</em> Affinity
        </span>
      </Link>
      <Navigation />
      <div className="game-header-actions">
        <FullscreenButton />
        {children}
      </div>
    </header>
  );
}
