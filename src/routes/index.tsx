import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { books, roadmap, topics, allVideos, tierOf } from "@/lib/apex";
import { BookCard } from "@/components/apex/BookCard";
import { VideoEmbed } from "@/components/apex/VideoEmbed";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Project APEX — Premium Institutional Trading Manual" },
      {
        name: "description",
        content:
          "A guided 13-book, four-tier trading manual on Smart Money Concepts, ICT order flow, Wyckoff theory and psychology — with embedded video companions, workbooks and a journal.",
      },
      { property: "og:title", content: "Project APEX — Premium Institutional Trading Manual" },
      {
        property: "og:description",
        content:
          "Four tiers, 13 books, embedded video companions and study workbooks in one guided trading manual.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  const featured = books.slice(0, 6);
  const spotlight = allVideos.slice(0, 3);

  return (
    <div>
      <section className="hero-wash border-b border-border">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:py-28">
          <p className="eyebrow">Institutional Trading Curriculum · Edition I</p>
          <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-[1.05] sm:text-6xl">
            The complete <span className="text-gradient-gold">institutional trading manual</span> —
            read it, watch it, practise it.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Thirteen canonical books distilled into four progressive tiers, each chapter paired with
            an embedded video companion, a study workbook and journal assignments. One guided path
            from candle anatomy to institutional order flow.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              to="/roadmap"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:brightness-110"
            >
              Start the guided path <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/videos"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-5 py-3 text-sm font-semibold transition hover:border-accent/60"
            >
              Watch the video library
            </Link>
          </div>

          <dl className="mt-14 grid grid-cols-2 gap-6 border-t border-border pt-8 sm:grid-cols-4">
            {[
              { k: books.length, v: "Books" },
              { k: allVideos.length, v: "Embedded videos" },
              { k: roadmap.length, v: "Learning tiers" },
              { k: topics.length, v: "Topic hubs" },
            ].map((s) => (
              <div key={s.v}>
                <dt className="font-display text-3xl font-bold text-primary">{s.k}</dt>
                <dd className="eyebrow mt-1">{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-2xl font-bold sm:text-3xl">The four tiers</h2>
        <div className="gold-rule mt-4" />
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {roadmap.map((t, i) => {
            const meta = tierOf(t.tier);
            return (
              <Link
                key={t.tier}
                to="/roadmap"
                className="panel group p-6 transition hover:border-primary/50"
              >
                <div className="flex items-center gap-3">
                  <span className={`h-2 w-2 shrink-0 rounded-full ${meta.dot}`} />
                  <span className={`eyebrow ${meta.text}`}>Tier {i + 1}</span>
                </div>
                <h3 className="mt-3 text-xl font-semibold">{t.label}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t.gained}</p>
                <p className="mt-4 text-xs text-muted-foreground">
                  {t.bookNums.length} books · Books {t.bookNums.join(", ")}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-2xl font-bold sm:text-3xl">Begin here</h2>
          <Link to="/library" className="text-sm text-accent hover:underline">
            All {books.length} books →
          </Link>
        </div>
        <div className="gold-rule mt-4" />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((b) => (
            <BookCard key={b.id} book={b} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-2xl font-bold sm:text-3xl">Watch first</h2>
          <Link to="/videos" className="text-sm text-accent hover:underline">
            Full video library →
          </Link>
        </div>
        <div className="gold-rule mt-4" />
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {spotlight.map((v, i) => (
            <VideoEmbed key={`${v.bookId}-${i}`} video={v} compact />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-8">
        <h2 className="text-2xl font-bold sm:text-3xl">Topic hubs</h2>
        <div className="gold-rule mt-4" />
        <div className="mt-8 flex flex-wrap gap-2">
          {topics.map((t) => (
            <Link
              key={t.slug}
              to="/topics/$slug"
              params={{ slug: t.slug }}
              className="rounded-full border border-border bg-card px-4 py-2 text-sm transition hover:border-accent/70 hover:text-accent"
            >
              {t.name}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
