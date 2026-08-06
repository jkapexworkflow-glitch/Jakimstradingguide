import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { allVideos, channels } from "@/lib/apex";
import { VideoEmbed } from "@/components/apex/VideoEmbed";

export const Route = createFileRoute("/videos")({
  head: () => ({
    meta: [
      { title: "Video Library — Embedded Trading Companions | Project APEX" },
      {
        name: "description",
        content:
          "Every video companion in the APEX manual, embedded and playable in place, filterable by channel and mapped to the book it reinforces.",
      },
      { property: "og:title", content: "Video Library — Embedded Trading Companions | Project APEX" },
      {
        property: "og:description",
        content: "Watch the whole curriculum's video companions without leaving the manual.",
      },
    ],
  }),
  component: Videos,
});

function Videos() {
  const [channel, setChannel] = useState("ALL");
  const shown = channel === "ALL" ? allVideos : allVideos.filter((v) => v.channel === channel);

  return (
    <div className="mx-auto max-w-6xl px-5 py-14">
      <p className="eyebrow">Watch</p>
      <h1 className="mt-3 text-3xl font-bold sm:text-5xl">Video library</h1>
      <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">
        {allVideos.length} companions, embedded and playable right here. Thumbnails load first and the
        player only mounts when you press play, so the page stays fast.
      </p>

      <div className="mt-8 flex flex-wrap gap-2">
        {["ALL", ...channels].map((c) => {
          const active = channel === c;
          return (
            <button
              key={c}
              type="button"
              onClick={() => setChannel(c)}
              className={`rounded-full border px-4 py-2 text-xs transition ${
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {c === "ALL" ? "All channels" : c}
            </button>
          );
        })}
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((v, i) => (
          <VideoEmbed key={`${v.bookId}-${i}-${v.url}`} video={v} />
        ))}
      </div>
    </div>
  );
}
