import { createFileRoute } from "@tanstack/react-router";
import { sourcingDisclosure, bibliographyVideos, books } from "@/lib/apex";

export const Route = createFileRoute("/resources")({
  head: () => ({
    meta: [
      { title: "Sources & Disclosure | Project APEX" },
      {
        name: "description",
        content:
          "Sourcing disclosure, video bibliography and the full book bibliography behind the APEX institutional trading manual.",
      },
      { property: "og:title", content: "Sources & Disclosure | Project APEX" },
      {
        property: "og:description",
        content: "Where every book and video in this manual comes from, stated plainly.",
      },
    ],
  }),
  component: Resources,
});

function Resources() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-14">
      <p className="eyebrow">Transparency</p>
      <h1 className="mt-3 text-3xl font-bold sm:text-5xl">{sourcingDisclosure.title}</h1>

      <div className="mt-8 space-y-5">
        {sourcingDisclosure.paragraphs.map((p) => (
          <p key={p.slice(0, 40)} className="leading-relaxed text-muted-foreground">
            {p}
          </p>
        ))}
      </div>

      <section className="mt-14">
        <h2 className="text-2xl font-bold">Video bibliography</h2>
        <div className="gold-rule mt-4" />
        <ul className="mt-6 space-y-3">
          {bibliographyVideos.map((b) => (
            <li key={b} className="panel p-4 text-sm leading-relaxed text-muted-foreground">
              {b}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14">
        <h2 className="text-2xl font-bold">Book bibliography</h2>
        <div className="gold-rule mt-4" />
        <ol className="mt-6 space-y-2">
          {books.map((b) => (
            <li key={b.id} className="text-sm leading-relaxed text-muted-foreground">
              <span className="text-foreground">{b.author}</span> — {b.title} ({b.year})
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-14">
        <h2 className="text-2xl font-bold">Risk disclaimer</h2>
        <div className="gold-rule mt-4" />
        <p className="mt-6 leading-relaxed text-muted-foreground">
          This manual is educational material. It is not financial advice, not a signal service and
          not a promise of returns. Markets can and will take money from well-reasoned positions.
          Risk only capital you can afford to lose, and test every concept here on demo or minimal
          size before it touches meaningful risk.
        </p>
      </section>
    </div>
  );
}
