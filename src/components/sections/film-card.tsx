"use client";

import { useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import type { Film } from "@/data/films";
import { format } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { photo } from "@/lib/utils";

/** The id in any common YouTube address (watch, youtu.be, shorts). */
function youtubeId(url: string) {
  return url.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([\w-]{11})/)?.[1];
}

/** A still photo until it is pressed; only then is the video fetched. */
export function FilmCard({ film, kind }: { film: Film; kind: string }) {
  const { dict } = useI18n();
  const [playing, setPlaying] = useState(false);
  const id = youtubeId(film.video);
  const frame = "absolute inset-0 size-full";

  return (
    <div>
      <div className="relative aspect-9/16 overflow-hidden rounded-2xl bg-band">
        {!playing ? (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={format(dict.films.play, { title: film.title })}
            className={`group ${frame}`}
          >
            <Image src={photo(film.poster, 800)} alt="" fill sizes="(min-width: 1024px) 24vw, 70vw" className="object-cover transition-transform duration-1000 ease-out-expo group-hover:scale-105" />
            <span className="absolute inset-0 bg-[#0b1410]/25" />
            <span className="absolute top-1/2 left-1/2 flex size-16 -translate-1/2 items-center justify-center rounded-full bg-on-band text-[#173c32] transition-transform duration-300 group-hover:scale-110">
              <Play className="ml-1 size-6 fill-current" aria-hidden />
            </span>
          </button>
        ) : id ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`}
            title={film.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            className={frame}
          />
        ) : (
          <video src={film.video} controls autoPlay playsInline className={`${frame} object-cover`} />
        )}
      </div>
      <p className="mt-4 text-sm text-gold-ink">{kind}</p>
      <h3 className="t-h3 text-fg">{film.title}</h3>
    </div>
  );
}
