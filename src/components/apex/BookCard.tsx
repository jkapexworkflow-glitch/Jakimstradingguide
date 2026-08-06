import { Link } from "@tanstack/react-router";
import { tierOf, type ApexBook } from "@/lib/apex";
import { Clock, PlayCircle } from "lucide-react";

export function BookCard({ book }: { book: ApexBook }) {
  const tier = tierOf(book.tierKey);
  return (
    <Link
      to="/library/$bookId"
      params={{ bookId: book.id }}
      className="panel group flex flex-col gap-3 p-5 transition hover:border-primary/50 hover:shadow-[var(--shadow-glow)]"
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <span className={`eyebrow ${tier.text}`}>
            {tier.label} · Book {String(book.num).padStart(2, "0")}
          </span>
          <h3 className="mt-1 text-lg font-semibold leading-tight">{book.title}</h3>
          <p className="mt-1 truncate text-sm text-muted-foreground">
            {book.author} · {book.year}
          </p>
        </div>
        <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${tier.dot}`} />
      </div>

      <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
        {book.primaryTopic}
      </p>

      <div className="mt-auto flex flex-wrap items-center gap-4 pt-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 shrink-0" /> {book.readingTime}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <PlayCircle className="h-3.5 w-3.5 shrink-0" /> {book.videos.length} video
          {book.videos.length === 1 ? "" : "s"}
        </span>
        {book.optional && <span className="text-primary">Optional</span>}
      </div>
    </Link>
  );
}
