import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { books, getBook, tierOf, type ApexBook } from "@/lib/apex";
import { VideoEmbed } from "@/components/apex/VideoEmbed";
import { useChecklist, useNotes } from "@/hooks/use-apex-storage";

export const Route = createFileRoute("/library/$bookId")({
  loader: ({ params }) => {
    const book = getBook(params.bookId);
    if (!book) throw notFound();
    return { book };
  },
  head: ({ loaderData }) => {
    const b = loaderData?.book;
    const title = b ? `${b.title} — ${b.author} | Project APEX` : "Book | Project APEX";
    const description = b
      ? `${b.tierLabel} tier study unit: ${b.primaryTopic}. Core lessons, workbook, journal assignment and ${b.videos.length} embedded video companion(s).`
      : "Study unit in the APEX institutional trading manual.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  component: BookPage,
});

function Section({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-14">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className="mt-2 text-2xl font-bold">{title}</h2>
      <div className="gold-rule mt-4" />
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((t) => (
        <li key={t} className="flex gap-3 text-sm leading-relaxed text-muted-foreground">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

function BookPage() {
  const { book } = Route.useLoaderData() as { book: ApexBook };
  const tier = tierOf(book.tierKey);
  const { isDone, toggle, doneCount, hydrated } = useChecklist();
  const [notes, setNotes] = useNotes(book.id);

  const ids = book.workbook.objectives.map((_, i) => `${book.id}:obj:${i}`);
  const done = hydrated ? doneCount(ids) : 0;
  const pct = Math.round((done / ids.length) * 100);

  const prev = books.find((b) => b.num === book.num - 1);
  const next = books.find((b) => b.num === book.num + 1);

  return (
    <div className="mx-auto max-w-4xl px-5 py-12">
      <Link
        to="/library"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Library
      </Link>

      <header className="mt-6">
        <span className={`eyebrow ${tier.text}`}>
          {tier.label} tier · Book {String(book.num).padStart(2, "0")} · {book.difficulty}
        </span>
        <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">{book.title}</h1>
        <p className="mt-2 text-muted-foreground">
          {book.author} · {book.year} · {book.readingTime}
        </p>
        <p className="mt-6 text-lg leading-relaxed">{book.primaryTopic}</p>
      </header>

      <div className="panel mt-8 p-6">
        <p className="eyebrow">Why this book matters</p>
        <p className="mt-3 leading-relaxed text-muted-foreground">{book.whyMatters}</p>
      </div>

      <Section eyebrow="Study unit 01" title="Core lessons">
        <Bullets items={book.coreLessons} />
      </Section>

      <Section eyebrow="Study unit 02" title="Key concepts">
        <div className="flex flex-wrap gap-2">
          {book.keyConcepts.map((c) => (
            <span
              key={c}
              className="rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground"
            >
              {c}
            </span>
          ))}
        </div>
      </Section>

      {book.videos.length > 0 && (
        <Section eyebrow="Watch alongside" title="Video companions">
          <div className="grid gap-5 sm:grid-cols-2">
            {book.videos.map((v) => (
              <VideoEmbed key={v.url} video={v} />
            ))}
          </div>
        </Section>
      )}

      <Section eyebrow="Institutional lens" title="How the pros use it">
        <p className="leading-relaxed text-muted-foreground">{book.institutionalRelevance}</p>
        {book.tgRelationship && (
          <p className="mt-4 rounded-lg border border-border bg-elevated p-4 text-sm leading-relaxed text-muted-foreground">
            <span className="text-accent">Series link — </span>
            {book.tgRelationship}
          </p>
        )}
      </Section>

      <Section eyebrow="Honest appraisal" title="Strengths & limits">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="panel p-5">
            <p className="eyebrow text-tier-intermediate">Strengths</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{book.strengths}</p>
          </div>
          <div className="panel p-5">
            <p className="eyebrow text-tier-mastery">Weaknesses</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{book.weaknesses}</p>
          </div>
        </div>
        <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
          <span className="text-foreground">Who should read it: </span>
          {book.whoShouldRead}
        </p>
      </Section>

      <Section eyebrow="Study workbook" title="Track your objectives">
        <div className="panel p-6">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
            <div className="min-w-0">
              <p className="text-sm font-semibold">
                {done} of {ids.length} objectives complete
              </p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-elevated">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
            <span className="shrink-0 font-display text-2xl font-bold text-primary">{pct}%</span>
          </div>

          <ul className="mt-6 space-y-2">
            {book.workbook.objectives.map((o, i) => {
              const id = ids[i]!;
              const checked = hydrated && isDone(id);
              return (
                <li key={o}>
                  <button
                    type="button"
                    onClick={() => toggle(id)}
                    aria-pressed={checked}
                    className="flex w-full items-start gap-3 rounded-lg border border-border bg-elevated p-3 text-left text-sm transition hover:border-primary/50"
                  >
                    <span
                      className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border ${
                        checked
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border"
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <span className={checked ? "text-muted-foreground line-through" : ""}>{o}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="panel p-5">
            <p className="eyebrow">Key takeaways</p>
            <div className="mt-3">
              <Bullets items={book.workbook.takeaways} />
            </div>
          </div>
          <div className="panel p-5">
            <p className="eyebrow">Common mistakes</p>
            <div className="mt-3">
              <Bullets items={book.workbook.mistakes} />
            </div>
          </div>
          <div className="panel p-5">
            <p className="eyebrow">Self-assessment questions</p>
            <div className="mt-3">
              <Bullets items={book.workbook.questions} />
            </div>
          </div>
          <div className="panel p-5">
            <p className="eyebrow">Practical exercises</p>
            <div className="mt-3">
              <Bullets items={book.workbook.exercises} />
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div className="panel p-5">
            <p className="eyebrow text-accent">Journal assignment</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {book.workbook.journal}
            </p>
          </div>
          <div className="panel p-5">
            <p className="eyebrow text-accent">Chart drill</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {book.workbook.chart}
            </p>
          </div>
        </div>
      </Section>

      <Section eyebrow="Apply it" title="Practical application">
        <p className="leading-relaxed text-muted-foreground">{book.practicalApplication}</p>
      </Section>

      <Section eyebrow="Your notes" title="Private notebook">
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={7}
          placeholder="Write what actually changed in your trading after this book…"
          className="w-full rounded-lg border border-border bg-elevated p-4 text-sm leading-relaxed outline-none transition focus:border-primary"
        />
        <p className="mt-2 text-xs text-muted-foreground">
          Saved automatically in this browser only.
        </p>
      </Section>

      <nav className="mt-16 grid gap-4 sm:grid-cols-2">
        {prev ? (
          <Link
            to="/library/$bookId"
            params={{ bookId: prev.id }}
            className="panel p-5 transition hover:border-primary/50"
          >
            <span className="eyebrow inline-flex items-center gap-2">
              <ArrowLeft className="h-3.5 w-3.5" /> Previous
            </span>
            <p className="mt-2 font-semibold">{prev.title}</p>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link
            to="/library/$bookId"
            params={{ bookId: next.id }}
            className="panel p-5 text-right transition hover:border-primary/50 sm:col-start-2"
          >
            <span className="eyebrow inline-flex items-center gap-2">
              Next <ArrowRight className="h-3.5 w-3.5" />
            </span>
            <p className="mt-2 font-semibold">{next.title}</p>
          </Link>
        )}
      </nav>
    </div>
  );
}
