import Link from "next/link";

import AdminAlert from "@/components/admin/AdminAlert";
import { cardClass, inputClass } from "@/components/admin/ui";
import { adminFetch, adminErrorMessage } from "@/lib/admin-api";
import type { AdminAnimeListItem } from "@/lib/types";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ q?: string; ok?: string; error?: string }>;
}

export default async function AdminAnimesPage({ searchParams }: PageProps) {
  const { q = "", ok, error } = await searchParams;

  let items: AdminAnimeListItem[] = [];
  let fetchError: string | null = null;
  try {
    items = await adminFetch<AdminAnimeListItem[]>(
      `/admin/animes?q=${encodeURIComponent(q)}&limit=50`,
    );
  } catch (err) {
    fetchError = adminErrorMessage(err);
  }

  return (
    <div>
      <div className="mb-5">
        <h2 className="font-display text-xl font-extrabold text-white">Animes</h2>
        <p className="mt-1 text-sm text-white/50">
          Busca un anime para editar su ficha, su disponibilidad en Latinoamérica o sus enlaces.
        </p>
      </div>

      <form action="/admin/animes" method="get" className="mb-5 flex flex-col gap-2 sm:flex-row">
        <input
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Buscar por título, romaji, sinónimos o slug…"
          className={inputClass}
        />
        <button
          type="submit"
          className="inline-flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-brand-400 to-brand-600 px-5 py-2.5 text-sm font-bold text-ink-950 shadow-glow transition hover:from-brand-300 hover:to-brand-500"
        >
          Buscar
        </button>
      </form>

      <AdminAlert ok={ok} error={error ?? fetchError} />

      {q && (
        <p className="mb-3 text-xs text-white/40">
          {items.length} resultado{items.length === 1 ? "" : "s"} para “{q}”
        </p>
      )}

      {items.length === 0 && !fetchError ? (
        <div className={`${cardClass} py-10 text-center text-sm text-white/50`}>
          {q ? "No encontramos animes con ese término." : "Aún no hay animes modificados."}
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <article key={item.slug} className={`${cardClass} flex flex-col gap-4 sm:flex-row sm:items-center`}>
              <div className="flex min-w-0 flex-1 items-center gap-4">
                {item.cover_image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.cover_image}
                    alt=""
                    width={56}
                    height={80}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="h-20 w-14 shrink-0 rounded-lg border border-white/10 object-cover"
                  />
                ) : (
                  <div className="grid h-20 w-14 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.03] text-xs text-white/30">
                    —
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="truncate font-display text-base font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="truncate text-xs text-white/40">
                    {item.slug}
                    {item.title_romaji && item.title_romaji !== item.title
                      ? ` · ${item.title_romaji}`
                      : ""}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] font-bold uppercase tracking-wide">
                    <span
                      className={`rounded-full border px-2 py-0.5 ${
                        item.availability_count > 0
                          ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
                          : "border-white/10 bg-white/[0.04] text-white/45"
                      }`}
                    >
                      {item.availability_count} plataforma{item.availability_count === 1 ? "" : "s"}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 ${
                        item.has_synopsis_es
                          ? "border-brand-400/25 bg-brand-500/10 text-brand-200"
                          : "border-white/10 bg-white/[0.04] text-white/45"
                      }`}
                    >
                      {item.has_synopsis_es ? "Sinopsis ES" : "Sin sinopsis ES"}
                    </span>
                    {item.links_count > 0 && (
                      <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-white/50">
                        {item.links_count} enlace{item.links_count === 1 ? "" : "s"}
                      </span>
                    )}
                    {item.pending_reports > 0 && (
                      <span className="rounded-full border border-amber-400/25 bg-amber-400/10 px-2 py-0.5 text-amber-200">
                        {item.pending_reports} reporte{item.pending_reports === 1 ? "" : "s"}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <Link
                  href={`/admin/animes/${encodeURIComponent(item.slug)}`}
                  className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-brand-400 to-brand-600 px-4 py-2.5 text-sm font-bold text-ink-950 shadow-glow transition hover:from-brand-300 hover:to-brand-500"
                >
                  Editar
                </Link>
                <Link
                  href={`/donde-ver/${item.slug}`}
                  target="_blank"
                  className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-white/70 transition hover:bg-white/[0.08] hover:text-white"
                >
                  Ver ficha
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
