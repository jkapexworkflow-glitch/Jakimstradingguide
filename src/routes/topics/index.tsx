import { createFileRoute, Link } from "@tanstack/react-router";
import { topics, booksForTopic } from "@/lib/apex";

export const Route = createFileRoute("/topics/")({
  head: () => ({
    meta: [
      { title: "Topic Hubs — Price Action, ICT, Wyckoff, Risk | Project APEX" },
      {
        name: "description",
        content:
          "Thirteen topic hubs cutting across the curriculum: price action, ICT concepts, Wyckoff, liquidity, risk management and trading psychology.",
      },
      { property: "og:title", content: "Topic Hubs | Project APEX" },
      {
        property: "og:description",
        content: "Study the manual by theme instead of by book.",
      },
    ],
  }),
  component: TopicsIndex,
});

function TopicsIndex() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-14">
      <p className="eyebrow">Cross-cutting</p>
      <h1 className="mt-3 text-3xl font-bold sm:text-5xl">Topic hubs</h1>
      <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
        Same curriculum, sliced by theme. Each hub gathers every book and video companion that
        teaches it.
      </p>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {topics.map((t) => {
          const count = booksForTopic(t.slug).length;
          return (
            <Link
              key={t.slug}
              to="/topics/$slug"
              params={{ slug: t.slug }}
              className="panel p-6 transition hover:border-accent/60"
            >
              <p className="eyebrow text-accent">{count} book{count === 1 ? "" : "s"}</p>
              <h2 className="mt-2 text-lg font-semibold">{t.name}</h2>
              <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-muted-foreground">
                {t.intro}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
