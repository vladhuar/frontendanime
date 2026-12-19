import Link from "next/link";

import AdminAlert from "@/components/admin/AdminAlert";
import SubmitButton from "@/components/admin/SubmitButton";
import { cardClass, inputClass, labelClass } from "@/components/admin/ui";
import {
  deleteAvailabilityAction,
  deleteLinkAction,
  updateAnimeAction,
  upsertAvailabilityAction,
  upsertLinkAction,
} from "@/lib/admin-actions";
import { adminFetch, adminErrorMessage } from "@/lib/admin-api";
import type { AdminAnimeDetail } from "@/lib/types";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ ok?: string; error?: string }>;
}

const STATUSES = ["FINISHED", "RELEASING", "NOT_YET_RELEASED", "CANCELLED", "HIATUS"];

const COMMON_PLATFORMS = [
  "Crunchyroll",
  "Netflix",
  "Prime Video",
  "Max",
  "Disney+",
  "Star+",
  "Claro video",
  "Anime Onegai",
  "HIDIVE",
  "Hikari TV",
];

function Checkbox({
  name,
  label,
  defaultChecked,
}: {
  name: string;
  label: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm text-white/75">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="h-4 w-4 accent-brand-500"
      />
      {label}
    </label>
  );
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("es", { dateStyle: "medium", timeStyle: "short" }).format(d);
}

export default async function AdminAnimeEditorPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { ok, error } = await searchParams;
  const base = `/admin/animes/${encodeURIComponent(slug)}`;

  let detail: AdminAnimeDetail | null = null;
  let fetchError: string | null = null;
  try {
    detail = await adminFetch<AdminAnimeDetail>(`/admin/animes/${encodeURIComponent(slug)}`);
  } catch (err) {
    fetchError = adminErrorMessage(err);
  }

  if (!detail) {
    return (
      <div>
        <Link href="/admin/animes" className="text-sm font-semibold text-brand-300 hover:underline">
          ← Volver a animes
        </Link>
        <div className="mt-5">
          <AdminAlert error={error ?? fetchError ?? "No encontramos ese anime."} />
        </div>
      </div>
    );
  }

  const { anime, availability, streaming_links: links } = detail;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/animes" className="text-sm font-semibold text-brand-300 hover:underline">
          ← Volver a animes
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-extrabold text-white">
              {anime.title_es || anime.title_en || anime.title_romaji}
            </h2>
            <p className="mt-1 text-xs text-white/40">
              {anime.slug} · actualizado {formatDate(anime.updated_at)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/donde-ver/${anime.slug}`}
              target="_blank"
              className="inline-flex items-center rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-white/70 transition hover:bg-white/[0.08] hover:text-white"
            >
              Ver ficha pública
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-white/70 transition hover:bg-white/[0.08] hover:text-white"
            >
              Reportes
            </Link>
          </div>
        </div>
      </div>

      <AdminAlert ok={ok} error={error} />

      {/* Datos del anime */}
      <section className={cardClass}>
        <h3 className="font-display text-lg font-bold text-white">Datos de la ficha</h3>
        <p className="mt-1 text-xs text-white/45">
          La sinopsis en español que guardes aquí queda marcada como manual y el traductor no la
          sobrescribe.
        </p>

        <form action={updateAnimeAction} className="mt-4 grid gap-3.5 sm:grid-cols-2">
          <input type="hidden" name="slug" value={anime.slug} />

          <div>
            <label className={labelClass} htmlFor="title_es">
              Título en español
            </label>
            <input
              id="title_es"
              name="title_es"
              type="text"
              maxLength={300}
              defaultValue={anime.title_es}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="title_en">
              Título en inglés
            </label>
            <input
              id="title_en"
              name="title_en"
              type="text"
              maxLength={300}
              defaultValue={anime.title_en}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="status">
              Estado
            </label>
            <select id="status" name="status" defaultValue={anime.status} className={inputClass}>
              {STATUSES.map((s) => (
                <option key={s} value={s} className="bg-ink-800">
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass} htmlFor="episodes">
                Episodios
              </label>
              <input
                id="episodes"
                name="episodes"
                type="number"
                min={0}
                defaultValue={anime.episodes ?? ""}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="release_year">
                Año
              </label>
              <input
                id="release_year"
                name="release_year"
                type="number"
                min={1900}
                max={2100}
                defaultValue={anime.release_year ?? ""}
                className={inputClass}
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass} htmlFor="genres">
              Géneros <span className="font-normal normal-case text-white/35">(separados por coma)</span>
            </label>
            <input
              id="genres"
              name="genres"
              type="text"
              defaultValue={anime.genres.join(", ")}
              placeholder="Action, Drama, Fantasy"
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <Checkbox name="is_airing" label="En emisión" defaultChecked={anime.is_airing} />
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass} htmlFor="synopsis_es">
              Sinopsis en español
              {anime.synopsis_es_source ? (
                <span className="ml-2 font-normal normal-case text-white/35">
                  origen: {anime.synopsis_es_source}
                </span>
              ) : null}
            </label>
            <textarea
              id="synopsis_es"
              name="synopsis_es"
              rows={6}
              defaultValue={anime.synopsis_es}
              placeholder="Déjalo vacío para quitar la sinopsis en español…"
              className={`${inputClass} resize-y`}
            />
          </div>

          {anime.synopsis && (
            <details className="sm:col-span-2">
              <summary className="cursor-pointer text-xs font-semibold text-white/45 hover:text-white/70">
                Ver sinopsis original (no editable)
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-white/55">{anime.synopsis}</p>
            </details>
          )}

          <div className="flex justify-end sm:col-span-2">
            <SubmitButton pendingText="Guardando…">Guardar ficha</SubmitButton>
          </div>
        </form>
      </section>

      {/* Disponibilidad LATAM */}
      <section className={cardClass}>
        <h3 className="font-display text-lg font-bold text-white">
          Disponibilidad confirmada en Latinoamérica
        </h3>
        <p className="mt-1 text-xs text-white/45">
          Filas manuales: el worker no las sobrescribe. Para renombrar una plataforma, añade la
          nueva y elimina la anterior.
        </p>

        {availability.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-white/10 px-4 py-6 text-center text-sm text-white/45">
            Sin plataformas confirmadas todavía. Añade una abajo.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            {availability.map((av) => (
              <div key={av.id} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-display text-base font-bold text-white">
                      {av.platform_name}
                    </h4>
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white/50">
                      {av.source}
                    </span>
                    {av.has_latam_dub && (
                      <span className="rounded-full border border-brand-400/25 bg-brand-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-200">
                        Doblaje latino
                      </span>
                    )}
                  </div>
                  <form action={deleteAvailabilityAction}>
                    <input type="hidden" name="slug" value={anime.slug} />
                    <input type="hidden" name="platform" value={av.platform_name} />
                    <SubmitButton variant="danger" pendingText="Eliminando…" className="!px-3 !py-1.5 !text-xs">
                      Eliminar
                    </SubmitButton>
                  </form>
                </div>

                <form action={upsertAvailabilityAction} className="mt-3 grid gap-3 border-t border-white/10 pt-3 sm:grid-cols-2">
                  <input type="hidden" name="slug" value={anime.slug} />
                  <input type="hidden" name="platform_name" value={av.platform_name} />

                  <div>
                    <label className={labelClass}>Temporadas disponibles</label>
                    <input
                      name="seasons_available"
                      type="text"
                      maxLength={120}
                      defaultValue={av.seasons_available}
                      placeholder="Ej. 1-4"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Enlace oficial</label>
                    <input
                      name="watch_url"
                      type="url"
                      maxLength={500}
                      defaultValue={av.watch_url}
                      placeholder="https://..."
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Episodios doblados</label>
                    <input
                      name="dub_episodes_count"
                      type="number"
                      min={0}
                      defaultValue={av.dub_episodes_count}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Logo (URL, opcional)</label>
                    <input
                      name="platform_logo"
                      type="url"
                      maxLength={1000}
                      defaultValue={av.platform_logo}
                      placeholder="https://..."
                      className={inputClass}
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
                    <Checkbox name="has_sub" label="Subtítulos" defaultChecked={av.has_sub} />
                    <Checkbox
                      name="has_latam_dub"
                      label="Doblaje latino"
                      defaultChecked={av.has_latam_dub}
                    />
                    <Checkbox
                      name="is_affiliate"
                      label="Afiliado"
                      defaultChecked={av.is_affiliate}
                    />
                    <Checkbox
                      name="verified_by_community"
                      label="Verificado"
                      defaultChecked={av.verified_by_community}
                    />
                  </div>
                  <div className="flex justify-end sm:col-span-2">
                    <SubmitButton pendingText="Guardando…">Guardar plataforma</SubmitButton>
                  </div>
                </form>
              </div>
            ))}
          </div>
        )}

        <div className="mt-5 rounded-2xl border border-dashed border-brand-400/25 bg-brand-500/[0.04] p-4">
          <h4 className="font-display text-base font-bold text-white">Añadir plataforma</h4>
          <form action={upsertAvailabilityAction} className="mt-3 grid gap-3 sm:grid-cols-2">
            <input type="hidden" name="slug" value={anime.slug} />
            <div>
              <label className={labelClass} htmlFor="new-platform">
                Plataforma
              </label>
              <input
                id="new-platform"
                name="platform_name"
                type="text"
                required
                maxLength={40}
                list="admin-platforms"
                placeholder="Crunchyroll, Netflix…"
                className={inputClass}
              />
              <datalist id="admin-platforms">
                {COMMON_PLATFORMS.map((p) => (
                  <option key={p} value={p} />
                ))}
              </datalist>
            </div>
            <div>
              <label className={labelClass} htmlFor="new-seasons">
                Temporadas disponibles
              </label>
              <input
                id="new-seasons"
                name="seasons_available"
                type="text"
                maxLength={120}
                placeholder="Ej. 1-2"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="new-watch">
                Enlace oficial
              </label>
              <input
                id="new-watch"
                name="watch_url"
                type="url"
                maxLength={500}
                placeholder="https://..."
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="new-episodes">
                Episodios doblados
              </label>
              <input
                id="new-episodes"
                name="dub_episodes_count"
                type="number"
                min={0}
                defaultValue={0}
                className={inputClass}
              />
            </div>
            <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
              <Checkbox name="has_sub" label="Subtítulos" defaultChecked />
              <Checkbox name="has_latam_dub" label="Doblaje latino" />
              <Checkbox name="is_affiliate" label="Afiliado" />
              <Checkbox name="verified_by_community" label="Verificado" defaultChecked />
            </div>
            <div className="flex justify-end sm:col-span-2">
              <SubmitButton pendingText="Añadiendo…">Añadir plataforma</SubmitButton>
            </div>
          </form>
        </div>
      </section>

      {/* Enlaces oficiales globales */}
      <section className={cardClass}>
        <h3 className="font-display text-lg font-bold text-white">Enlaces oficiales globales</h3>
        <p className="mt-1 text-xs text-white/45">
          Enlaces de catálogo (AniList/Jikan/manual). No confirman disponibilidad regional.
        </p>

        {links.length > 0 && (
          <div className="mt-4 space-y-3">
            {links.map((link) => (
              <div
                key={link.id}
                className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <span className="font-semibold text-white">{link.platform_name}</span>
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white/50">
                      {link.source}
                    </span>
                  </span>
                  <form action={deleteLinkAction}>
                    <input type="hidden" name="slug" value={anime.slug} />
                    <input type="hidden" name="platform" value={link.platform_name} />
                    <SubmitButton variant="danger" pendingText="Eliminando…" className="!px-3 !py-1.5 !text-xs">
                      Eliminar
                    </SubmitButton>
                  </form>
                </div>
                <form action={upsertLinkAction} className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <input type="hidden" name="slug" value={anime.slug} />
                  <input type="hidden" name="platform_name" value={link.platform_name} />
                  <input
                    name="url"
                    type="url"
                    required
                    maxLength={1000}
                    defaultValue={link.url}
                    className={inputClass}
                  />
                  <SubmitButton variant="ghost" pendingText="Guardando…" className="shrink-0">
                    Guardar
                  </SubmitButton>
                </form>
              </div>
            ))}
          </div>
        )}

        <form action={upsertLinkAction} className="mt-4 grid gap-3 border-t border-white/10 pt-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] sm:items-end">
          <input type="hidden" name="slug" value={anime.slug} />
          <div>
            <label className={labelClass} htmlFor="link-platform">
              Plataforma
            </label>
            <input
              id="link-platform"
              name="platform_name"
              type="text"
              required
              maxLength={40}
              list="admin-platforms"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="link-url">
              URL oficial
            </label>
            <input
              id="link-url"
              name="url"
              type="url"
              required
              maxLength={1000}
              placeholder="https://..."
              className={inputClass}
            />
          </div>
          <SubmitButton pendingText="Añadiendo…">Añadir enlace</SubmitButton>
        </form>
      </section>
    </div>
  );
}
