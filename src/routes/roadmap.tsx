import { createFileRoute, Link } from "@tanstack/react-router";
import { roadmap, getBookByNum, schedule, videoOrder, tierOf } from "@/lib/apex";

export const Route = createFileRoute("/roadmap")({
  head: () => ({
    meta: [
      { title: "Guided Roadmap — Four Tiers in Six Months | Project APEX" },
      {
        name: "description",
        content:
          "The APEX guided path: four progressive tiers, the recommended reading and video order, and a six-month study schedule with monthly milestones.",
      },
      { property: "og:title", content: "Guided Roadmap — Four Tiers in Six Months | Project APEX" },
      {
        property: "og:description",
        content: "Follow the exact order: tiers, reading sequence, video sequence, monthly milestones.",
      },
    ],
  }),
  component: Roadmap,
});

function Roadmap() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-14">
      <p className="eyebrow">The guided path</p>
      <h1 className="mt-3 text-3xl font-bold sm:text-5xl">Roadmap</h1>
      <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
        Study in this order. Each tier has an explicit prerequisite and an explicit outcome — do not
        skip ahead to institutional order flow before the foundation vocabulary is automatic.
      </p>

      <ol className="mt-12 space-y-8">
        {roadmap.map((t, i) => {
          const meta = tierOf(t.tier);
          return (
            <li key={t.tier} className="panel p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${meta.dot}`} />
                <span className={`eyebrow ${meta.text}`}>Tier {i + 1}</span>
              </div>
              <h2 className="mt-3 text-2xl font-bold">{t.label}</h2>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="eyebrow">Prerequisite</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.prereq}</p>
                </div>
                <div>
                  <p className="eyebrow">What you gain</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.gained}</p>
                </div>
              </div>

              <ul className="mt-6 space-y-2">
                {t.bookNums.map((n) => {
                  const b = getBookByNum(n);
                  if (!b) return null;
                  return (
                    <li key={n}>
                      <Link
                        to="/library/$bookId"
                        params={{ bookId: b.id }}
                        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-border bg-elevated p-3 transition hover:border-primary/50"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold">{b.title}</span>
                          <span className="block truncate text-xs text-muted-foreground">
                            {b.author} · {b.readingTime}
                          </span>
                        </span>
                        <span className="eyebrow shrink-0">
                          {b.videos.length} vid{b.videos.length === 1 ? "" : "s"}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ol>

      <section className="mt-16">
        <h2 className="text-2xl font-bold">Recommended video order</h2>
        <div className="gold-rule mt-4" />
        <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {videoOrder.map((v) => (
            <li key={v.ep + v.label} className="panel p-4">
              <p className="eyebrow text-accent">{v.ep}</p>
              <p className="mt-1 text-sm">{v.label}</p>
            </li>
          ))}
        </ol>
        <Link
          to="/videos"
          className="mt-6 inline-block text-sm text-accent hover:underline"
        >
          Open the embedded video library →
        </Link>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-bold">Six-month schedule</h2>
        <div className="gold-rule mt-4" />
        <div className="mt-6 space-y-4">
          {schedule.map((m) => (
            <div key={m.month} className="panel p-5">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
                <div className="min-w-0">
                  <p className="eyebrow">Month {m.month}</p>
                  <h3 className="mt-1 text-lg font-semibold">{m.focus}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{m.books}</p>
                </div>
                <span className="eyebrow shrink-0 text-primary">Milestone</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{m.milestone}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
