import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { SearchCommand } from "./SearchCommand";

const links = [
  { to: "/", label: "Home" },
  { to: "/roadmap", label: "Roadmap" },
  { to: "/library", label: "Library" },
  { to: "/topics", label: "Topics" },
  { to: "/videos", label: "Videos" },
  { to: "/journal", label: "Journal" },
  { to: "/resources", label: "Resources" },
] as const;

function Wordmark({ onClick }: { onClick?: () => void }) {
  return (
    <Link to="/" onClick={onClick} className="flex min-w-0 items-center gap-2.5">
      <span className="flex shrink-0 items-end gap-[3px]" aria-hidden>
        <span className="block h-3 w-[3px] rounded-sm bg-primary" />
        <span className="block h-5 w-[3px] rounded-sm bg-accent" />
        <span className="block h-4 w-[3px] rounded-sm bg-primary" />
      </span>
      <span className="min-w-0">
        <span className="block truncate font-display text-sm font-bold tracking-tight">
          PROJECT APEX
        </span>
        <span className="eyebrow block truncate">Institutional Trading Manual</span>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3">
        <Wordmark />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: l.to === "/" }}
              className="shrink-0 rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition hover:bg-elevated hover:text-foreground data-[status=active]:bg-elevated data-[status=active]:text-primary"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <SearchCommand />

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="Open menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card text-foreground transition hover:border-accent/60 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[min(20rem,85vw)] bg-background">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <div className="px-4 pt-2">
                <Wordmark onClick={() => setOpen(false)} />
              </div>
              <nav className="mt-6 flex flex-col gap-1 px-3 pb-6" aria-label="Mobile">
                {links.map((l) => (
                  <Link
                    key={l.to}
                    to={l.to}
                    activeOptions={{ exact: l.to === "/" }}
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-base text-muted-foreground transition hover:bg-elevated hover:text-foreground data-[status=active]:bg-elevated data-[status=active]:text-primary"
                  >
                    {l.label}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border">
      <div className="mx-auto max-w-6xl space-y-3 px-5 py-10">
        <p className="font-display text-sm font-semibold">Project APEX</p>
        <p className="max-w-2xl text-xs leading-relaxed text-muted-foreground">
          Educational material only. Nothing in this manual is financial advice, a solicitation, or a
          performance guarantee. Trading leveraged instruments carries substantial risk of loss.
          Progress, notes, and journal entries are stored only in your own browser.
        </p>
      </div>
    </footer>
  );
}
