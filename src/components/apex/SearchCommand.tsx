import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { books, topics, allVideos, tierOf } from "@/lib/apex";

const pages = [
  { to: "/", label: "Home" },
  { to: "/roadmap", label: "Roadmap" },
  { to: "/library", label: "Library" },
  { to: "/topics", label: "Topics" },
  { to: "/videos", label: "Videos" },
  { to: "/journal", label: "Journal" },
  { to: "/resources", label: "Resources" },
] as const;

export function SearchCommand({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const go = (fn: () => void) => {
    setOpen(false);
    fn();
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search the manual"
        className={`inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm text-muted-foreground transition hover:border-accent/60 hover:text-foreground ${className ?? ""}`}
      >
        <Search className="h-4 w-4 shrink-0" />
        <span className="hidden sm:inline">Search books, videos, topics…</span>
        <kbd className="ml-1 hidden rounded border border-border px-1.5 py-0.5 font-mono text-[10px] lg:inline">
          ⌘K
        </kbd>
      </button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Search books, videos, topics, pages…" />
        <CommandList>
          <CommandEmpty>No matches found.</CommandEmpty>

          <CommandGroup heading="Books">
            {books.map((b) => (
              <CommandItem
                key={b.id}
                value={`${b.title} ${b.author} ${b.primaryTopic} ${b.keyConcepts.join(" ")}`}
                onSelect={() =>
                  go(() => navigate({ to: "/library/$bookId", params: { bookId: b.id } }))
                }
              >
                <span className={`mr-2 h-2 w-2 rounded-full ${tierOf(b.tierKey).dot}`} />
                <span className="truncate">{b.title}</span>
                <span className="ml-auto shrink-0 text-xs text-muted-foreground">{b.author}</span>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandGroup heading="Videos">
            {allVideos.map((v, i) => (
              <CommandItem
                key={`${v.bookId}-${v.url}-${i}`}
                value={`${v.title} ${v.channel} ${v.bookTitle}`}
                onSelect={() =>
                  go(() => navigate({ to: "/library/$bookId", params: { bookId: v.bookId } }))
                }
              >
                <span className="truncate">{v.title}</span>
                <span className="ml-auto shrink-0 text-xs text-muted-foreground">{v.channel}</span>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandGroup heading="Topics">
            {topics.map((t) => (
              <CommandItem
                key={t.slug}
                value={`${t.name} ${t.intro}`}
                onSelect={() => go(() => navigate({ to: "/topics/$slug", params: { slug: t.slug } }))}
              >
                {t.name}
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandGroup heading="Pages">
            {pages.map((p) => (
              <CommandItem
                key={p.to}
                value={p.label}
                onSelect={() => go(() => navigate({ to: p.to }))}
              >
                {p.label}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
