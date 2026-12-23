import { ExternalLinkIcon, ShieldCheckIcon, SubtitlesIcon, VolumeIcon } from "@/components/icons";
import PlatformLogo from "@/components/PlatformLogo";
import { isHttpUrl } from "@/lib/format";
import type { PlatformAvailability } from "@/lib/types";

interface Props {
  platform: PlatformAvailability;
  region: string;
  /** true = enlace oficial global (no confirma disponibilidad en el país). */
  global?: boolean;
}

function sourceLabel(source: PlatformAvailability["source"]): string {
  switch (source) {
    case "anilist":
      return "AniList";
    case "jikan":
      return "Jikan / MyAnimeList";
    case "tmdb":
      return "TMDB";
    case "community":
      return "Comunidad";
    default:
      return "Animwhere";
  }
}

/**
 * Tarjeta de plataforma de la ficha. Usa las clases cortas de globals.css
 * (`.platform-card`, `.chip`, `.btn-cta`) para reducir el HTML que se
 * serializa y se cachea: cada tarjeta pasaba de ~1.8 KB de `class="..."`
 * a unos pocos bytes.
 */
export default function PlatformCard({ platform, region, global = false }: Props) {
  const hasLink = isHttpUrl(platform.watch_url);

  return (
    <li className={`surface platform-card${global ? " is-global" : ""}`}>
      <div className="platform-row">
        <div className="platform-body">
          <PlatformLogo name={platform.platform_name} logo={platform.platform_logo} size="lg" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <h3 className="platform-name">{platform.platform_name}</h3>
              {global ? (
                <span
                  className="chip chip-muted"
                  title="Enlace oficial global: no confirma disponibilidad en tu país"
                >
                  <ExternalLinkIcon className="h-3 w-3" />
                  Enlace oficial
                </span>
              ) : (
                <span className="chip chip-muted">En {region}</span>
              )}
              {platform.verified_by_community && (
                <span className="chip chip-ok" title="Datos verificados por la comunidad">
                  <ShieldCheckIcon className="h-3 w-3" />
                  Verificado
                </span>
              )}
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5">
              {platform.has_latam_dub && (
                <span className="chip chip-dub">
                  <VolumeIcon className="h-3.5 w-3.5" />
                  Doblaje latino
                  {platform.dub_episodes_count > 0 ? ` · ${platform.dub_episodes_count} eps` : ""}
                </span>
              )}
              {platform.has_sub && (
                <span className="chip chip-muted">
                  <SubtitlesIcon className="h-3.5 w-3.5" />
                  Subtítulos
                </span>
              )}
              {platform.seasons_available && (
                <span className="chip chip-muted">Temporadas {platform.seasons_available}</span>
              )}
            </div>

            {global && (
              <p className="mt-1.5 text-xs text-white/40">
                Fuente: {sourceLabel(platform.source)} · Verifica la disponibilidad en tu país antes
                de reproducir.
              </p>
            )}
          </div>
        </div>

        <div className="platform-action">
          {hasLink ? (
            <a
              href={platform.watch_url}
              target="_blank"
              rel={platform.is_affiliate ? "sponsored noopener noreferrer" : "noopener noreferrer"}
              className={global ? "btn-outline" : "btn-cta"}
            >
              Ver en {platform.platform_name}
              <ExternalLinkIcon className="h-4 w-4" />
            </a>
          ) : (
            <span className="btn-disabled">Sin enlace directo</span>
          )}
        </div>
      </div>
    </li>
  );
}
