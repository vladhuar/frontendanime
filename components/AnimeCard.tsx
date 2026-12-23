import Link from "next/link";

import { BroadcastIcon, FilmIcon } from "@/components/icons";
import { isHttpUrl } from "@/lib/format";
import type { AnimeCard as AnimeCardType } from "@/lib/types";

interface Props {
  anime: AnimeCardType;
  priority?: boolean;
}

export default function AnimeCard({ anime, priority = false }: Props) {
  const platforms = anime.platforms ?? [];
  const hasCover = isHttpUrl(anime.cover_image);
  const meta: string[] = [];
  if (anime.release_year) meta.push(String(anime.release_year));
  if (anime.episodes) meta.push(`${anime.episodes} eps`);

  return (
    <Link
      href={`/donde-ver/${anime.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-ink-850 shadow-card transition-[border-color,box-shadow] duration-300 ease-out hover:border-brand-400/70 hover:shadow-[0_0_0_1px_rgba(255,122,69,0.45),0_18px_40px_-24px_rgba(0,0,0,0.9)] focus-visible:border-brand-400/70 focus-visible:shadow-[0_0_0_1px_rgba(255,122,69,0.45),0_18px_40px_-24px_rgba(0,0,0,0.9)] focus-visible:outline-none"
    >
      <div className="relative isolate aspect-[2/3] overflow-hidden bg-ink-850">
        {hasCover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={anime.cover_image}
            alt={`Portada de ${anime.title}`}
            width={300}
            height={450}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "low"}
            decoding="async"
            referrerPolicy="no-referrer"
            className="absolute -left-px -top-px h-[calc(100%+2px)] w-[calc(100%+2px)] object-cover transition-[filter] duration-500 ease-out group-hover:brightness-110"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-ink-700 via-ink-800 to-ink-900 p-4 text-center">
            <FilmIcon className="h-9 w-9 text-white/20" />
            <span className="font-display text-4xl font-extrabold text-white/15">
              {anime.title.slice(0, 1).toUpperCase()}
            </span>
          </div>
        )}

        {/* Degradado oscuro: funde la parte inferior de la portada con la card. */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/40 to-transparent" />

        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          {anime.is_airing && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-ink-950/80 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-300 backdrop-blur">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </span>
              En emisión
            </span>
          )}
        </div>

        {anime.has_latam_dub && (
          <span className="absolute right-2.5 top-2.5 rounded-full bg-gradient-to-r from-brand-400 to-brand-600 px-2 py-1 text-[10px] font-extrabold uppercase tracking-wide text-ink-950 shadow-[0_6px_18px_-6px_rgba(255,122,69,0.9)]">
            Doblaje LATAM
          </span>
        )}
      </div>

      <div className="relative z-10 flex flex-1 flex-col gap-2.5 p-3.5">
        {/* Tapa cualquier pixel residual en la unión imagen-contenido. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-3 h-3 bg-gradient-to-t from-ink-850 via-ink-850/70 to-transparent"
        />
        <h3 className="line-clamp-2 font-display text-[0.95rem] font-bold leading-snug text-white transition-colors group-hover:text-brand-200">
          {anime.title}
        </h3>

        {meta.length > 0 && (
          <p className="flex items-center gap-1.5 text-xs text-white/45">
            {anime.is_airing && <BroadcastIcon className="h-3.5 w-3.5 text-emerald-400/80" />}
            {meta.join(" · ")}
          </p>
        )}

        <div className="mt-auto flex min-h-6 flex-wrap items-center gap-1.5">
          {platforms.slice(0, 2).map((p) => {
            const isGlobal = p.scope === "global";
            const tooltip = isGlobal
              ? `${p.name} · enlace oficial global (verifica su disponibilidad en tu país)`
              : p.has_latam_dub
                ? `${p.name} · confirmado en Latinoamérica con doblaje latino`
                : p.has_sub
                  ? `${p.name} · confirmado en Latinoamérica con subtítulos`
                  : `${p.name} · confirmado en Latinoamérica`;
            return (
              <span
                key={p.name}
                title={tooltip}
                className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.04] px-2 py-1 text-[10px] font-medium text-white/70 transition-colors hover:border-brand-400/40 hover:bg-brand-500/15 active:scale-[0.97]"
              >
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    isGlobal ? "bg-transparent ring-1 ring-white/40" : p.has_latam_dub ? "bg-brand-400" : "bg-white/30"
                  }`}
                />
                <span className="truncate">{p.name}</span>
              </span>
            );
          })}
          {platforms.length > 2 && (
            <span className="inline-flex items-center rounded-lg border border-white/[0.1] bg-white/[0.04] px-2 py-1 text-[10px] font-medium text-white/50">
              +{platforms.length - 2}
            </span>
          )}
          {platforms.length === 0 && anime.platforms && (
            <span className="text-[11px] text-white/35">
              Sin plataformas confirmadas en Latinoamérica
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
