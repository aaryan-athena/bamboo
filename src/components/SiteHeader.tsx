import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";

import { JhaliPanel } from "@/components/JhaliPanel";

const NAV = [
  { to: "/studio", label: "Design Studio" },
  { to: "/compare", label: "Compare" },
  { to: "/why-bamboo", label: "Why Bamboo" },
  { to: "/about", label: "About" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <span className="w-7 overflow-hidden rounded-sm shadow-soft">
            <JhaliPanel pattern="diamond" spacing={14} thickness={5} width={60} height={75} />
          </span>
          <span className="font-display text-lg font-semibold leading-none text-foreground">
            Bamboo Jhali
            <span className="block font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Design Studio
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              activeProps={{ className: "bg-secondary text-foreground" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <button
          className="rounded-md p-2 text-foreground md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open && (
        <nav className="border-t border-border bg-background px-5 py-3 md:hidden">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              onClick={() => setOpen(false)}
              className="block rounded-md px-3 py-3 text-base font-medium text-foreground"
              activeProps={{ className: "bg-secondary" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border bg-weave">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-10 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
        <p>
          <span className="font-display text-base font-semibold text-foreground">
            Bamboo Jhali Design Studio
          </span>
          <br />A school passion project on sustainable shading by Aarin Suri.
        </p>
        <p className="max-w-sm md:text-right">
          Open area is estimated from panel geometry. Daylight and ventilation ratings are
          indicative — real performance needs environmental testing.
        </p>
      </div>
    </footer>
  );
}
