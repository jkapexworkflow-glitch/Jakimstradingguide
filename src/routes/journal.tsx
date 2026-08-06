import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { books } from "@/lib/apex";
import { useJournal } from "@/hooks/use-apex-storage";

export const Route = createFileRoute("/journal")({
  head: () => ({
    meta: [
      { title: "Trading Journal — Log Every Setup | Project APEX" },
      {
        name: "description",
        content:
          "Log setups, tag them and review them against each book's journal assignment. Entries stay private in your own browser.",
      },
      { property: "og:title", content: "Trading Journal | Project APEX" },
      {
        property: "og:description",
        content: "A private, structured journal wired to every book's assignment.",
      },
    ],
  }),
  component: Journal,
});

function Journal() {
  const { entries, add, remove, hydrated } = useJournal();
  const [book, setBook] = useState("");
  const [setup, setSetup] = useState("");
  const [notes, setNotes] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim()) return;
    add({ book, setup, notes: notes.trim() });
    setSetup("");
    setNotes("");
  };

  return (
    <div className="mx-auto max-w-5xl px-5 py-14">
      <p className="eyebrow">Practise</p>
      <h1 className="mt-3 text-3xl font-bold sm:text-5xl">Trading journal</h1>
      <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
        Reading without logging changes nothing. Record the setup, the reasoning and the outcome —
        then review it against the assignment from the book that taught it.
      </p>

      <form onSubmit={submit} className="panel mt-10 space-y-4 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="eyebrow">Related book</span>
            <select
              value={book}
              onChange={(e) => setBook(e.target.value)}
              className="mt-2 w-full rounded-lg border border-border bg-elevated px-3 py-2.5 text-sm outline-none focus:border-primary"
            >
              <option value="">Unassigned</option>
              {books.map((b) => (
                <option key={b.id} value={b.title}>
                  {b.title}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="eyebrow">Setup tag</span>
            <input
              value={setup}
              onChange={(e) => setSetup(e.target.value)}
              placeholder="e.g. London FVG continuation"
              className="mt-2 w-full rounded-lg border border-border bg-elevated px-3 py-2.5 text-sm outline-none focus:border-primary"
            />
          </label>
        </div>
        <label className="block">
          <span className="eyebrow">What happened</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={5}
            placeholder="Entry logic, risk, management decisions, emotional state, outcome…"
            className="mt-2 w-full rounded-lg border border-border bg-elevated p-3 text-sm leading-relaxed outline-none focus:border-primary"
          />
        </label>
        <button
          type="submit"
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:brightness-110"
        >
          Save entry
        </button>
      </form>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">Your entries</h2>
        <div className="gold-rule mt-4" />
        {!hydrated || entries.length === 0 ? (
          <p className="mt-6 text-sm text-muted-foreground">
            No entries yet — your first log is the start of the edge.
          </p>
        ) : (
          <ul className="mt-6 space-y-4">
            {entries.map((e) => (
              <li key={e.id} className="panel p-5">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
                  <div className="min-w-0">
                    <p className="eyebrow">
                      {new Date(e.date).toLocaleDateString()} {e.setup ? `· ${e.setup}` : ""}
                    </p>
                    {e.book && <p className="mt-1 truncate text-sm text-accent">{e.book}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(e.id)}
                    aria-label="Delete entry"
                    className="shrink-0 rounded-md border border-border p-2 text-muted-foreground transition hover:border-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                  {e.notes}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-bold">Assignments from every book</h2>
        <div className="gold-rule mt-4" />
        <div className="mt-6 space-y-3">
          {books.map((b) => (
            <Link
              key={b.id}
              to="/library/$bookId"
              params={{ bookId: b.id }}
              className="panel block p-5 transition hover:border-primary/50"
            >
              <p className="eyebrow">{b.tierLabel} · Book {String(b.num).padStart(2, "0")}</p>
              <p className="mt-1 font-semibold">{b.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {b.workbook.journal}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
