import { useState } from "react";
import { Play } from "lucide-react";
import { youtubeId, type ApexVideo } from "@/lib/apex";

interface Props {
  video: ApexVideo;
  compact?: boolean;
}

export function VideoEmbed({ video, compact = false }: Props) {
  const [playing, setPlaying] = useState(false);
  const id = youtubeId(video.url);

  return (
    <div className="panel overflow-hidden">
      <div className="relative aspect-video w-full bg-elevated">
        {playing && id ? (
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
            allowFullScreen
            loading="lazy"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="group absolute inset-0 h-full w-full cursor-pointer"
            aria-label={`Play ${video.title}`}
          >
            {id && (
              <img
                src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
                alt={`Thumbnail for ${video.title}`}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover opacity-70 transition group-hover:opacity-100"
              />
            )}
            <span className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
            <span className="absolute inset-0 grid place-items-center">
              <span className="grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-[var(--shadow-glow)] transition group-hover:scale-110">
                <Play className="h-6 w-6 translate-x-px" fill="currentColor" />
              </span>
            </span>
          </button>
        )}
      </div>

      <div className="space-y-2 p-4">
        <div className="flex min-w-0 items-start justify-between gap-3">
          <h4 className="min-w-0 text-sm font-semibold leading-snug">{video.title}</h4>
          {video.duration && (
            <span className="eyebrow shrink-0 pt-0.5">{video.duration.replace(/[()]/g, "")}</span>
          )}
        </div>
        <p className="eyebrow truncate">{video.channel}</p>
        {!compact && video.why && (
          <p className="text-sm leading-relaxed text-muted-foreground">{video.why}</p>
        )}
        {!compact && video.reinforces && (
          <p className="text-xs text-muted-foreground">
            <span className="text-accent">Reinforces:</span> {video.reinforces}
          </p>
        )}
        {!compact && video.sourcingNote && (
          <p className="rounded-md border border-border bg-elevated p-3 text-xs leading-relaxed text-muted-foreground">
            <span className="text-primary">Sourcing note — </span>
            {video.sourcingNote}
          </p>
        )}
      </div>
    </div>
  );
}
