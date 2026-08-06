import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { books, roadmap, tierOf } from "@/lib/apex";
import { BookCard } from "@/components/apex/BookCard";

export const Route = createFileRoute("/library/")({
  head: () => ({
    meta: [
      { title: "The Library — 13 Books, Four Tiers | Project APEX" },
      {
        name: "description",
        content:
          "Browse all thirteen books of the APEX trading manual by tier, each with core lessons, key concepts, workbooks and embedded video companions.",
      },
      { property: "og:title", content: "The Library — 13 Books, Four Tiers | Project APEX" },
      {
        property: "og:description",
        content: "Every book in the APEX institutional trading curriculum, filterable by tier.",
      },
    ],
  }),
  component: LibraryIndex,
});

function LibraryIndex() {
  const [tier, setTier] = useState<string>("ALL");
  const shown = tier === "ALL" ? books : books.filter((b) => b.tierKey === tier);

  return (
    <div className="mx-auto max-w-6xl px-5 py-14">
      <p className="eyebrow">The Library</p>
      <h1 className="mt-3 text-3xl font-bold sm:text-5xl">Thirteen books, one sequence</h1>
      <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
        Each entry is a full study unit: why it matters, core lessons, honest strengths and
        weaknesses, a workbook with progress tracking, and its embedded video companions.
      </p>

      <div className="mt-8 flex flex-wrap gap-2">
        {["ALL", ...roadmap.map((r) => r.tier)].map((t) => {
          const active = tier === t;
          return (
            <button
              key={t}
              type="button"
              onClick={() => setTier(t)}
              className={`rounded-full border px-4 py-2 text-sm transition ${
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {t === "ALL" ? "All tiers" : tierOf(t).label}
            </button>
          );
        })}
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((b) => (
          <BookCard key={b.id} book={b} />
        ))}
      </div>
    </div>
  );
}
