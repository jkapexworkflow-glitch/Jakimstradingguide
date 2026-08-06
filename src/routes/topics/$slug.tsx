import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { getTopic, booksForTopic, tierOf, type ApexBook, type ApexTopic } from "@/lib/apex";
import { VideoEmbed } from "@/components/apex/VideoEmbed";
import { BookCard } from "@/components/apex/BookCard";

export const Route = createFileRoute("/topics/$slug")({
  loader: ({ params }) => {
    const topic = getTopic(params.slug);
    if (!topic) throw notFound();
    return { topic, books: booksForTopic(params.slug) };
  },
  head: ({ loaderData }) => {
    const t = loaderData?.topic;
    const title = t ? `${t.name} — Topic Hub | Project APEX` : "Topic Hub | Project APEX";
    const description = t ? t.intro.slice(0, 155) : "Topic hub in the APEX trading manual.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  component: TopicPage,
});

function TopicPage() {
  const { topic, books } = Route.useLoaderData() as { topic: ApexTopic; books: ApexBook[] };
  const videos = Array.from(
    new Map(books.flatMap((b) => b.videos).map((v) => [v.url, v])).values(),
  );
  const concepts = Array.from(new Set(books.flatMap((b) => b.keyConcepts)));

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <Link
        to="/topics"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Topic hubs
      </Link>

      <p className="eyebrow mt-6 text-accent">Topic hub</p>
      <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{topic.name}</h1>
      <p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted-foreground">{topic.intro}</p>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">Key concepts covered</h2>
        <div className="gold-rule mt-4" />
        <div className="mt-6 flex flex-wrap gap-2">
          {concepts.map((c) => (
            <span
              key={c}
              className="rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground"
            >
              {c}
            </span>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">Books that teach it</h2>
        <div className="gold-rule mt-4" />
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {books.map((b) => (
            <BookCard key={b.id} book={b} />
          ))}
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Tiers represented: {Array.from(new Set(books.map((b) => tierOf(b.tierKey).label))).join(", ")}
        </p>
      </section>

      {videos.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-bold">Watch on this topic</h2>
          <div className="gold-rule mt-4" />
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {videos.map((v) => (
              <VideoEmbed key={v.url} video={v} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
