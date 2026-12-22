import Link from "next/link";

import AdminAlert from "@/components/admin/AdminAlert";
import SubmitButton from "@/components/admin/SubmitButton";
import { cardClass } from "@/components/admin/ui";
import { deleteNewsAction } from "@/lib/admin-actions";
import { adminFetch, adminErrorMessage } from "@/lib/admin-api";
import type { AdminNewsItem } from "@/lib/types";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ ok?: string; error?: string }>;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("es", { dateStyle: "medium", timeStyle: "short" }).format(d);
}

export default async function AdminNewsListPage({ searchParams }: PageProps) {
  const { ok, error } = await searchParams;

  let items: AdminNewsItem[] = [];
  let fetchError: string | null = null;
  try {
    items = await adminFetch<AdminNewsItem[]>("/admin/news?limit=200");
  } catch (err) {
    fetchError = adminErrorMessage(err);
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold text-white">Noticias</h2>
          <p className="mt-1 text-sm text-white/50">
            Contenido editorial curado manualmente. Se publica en /noticias.
          </p>
        </div>
        <Link
          href="/admin/noticias/nueva"
          className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-brand-400 to-brand-600 px-4 py-2.5 text-sm font-bold text-ink-950 shadow-glow transition hover:from-brand-300 hover:to-brand-500"
        >
          Nueva noticia
        </Link>
      </div>

      <AdminAlert ok={ok} error={error ?? fetchError} />

      {items.length === 0 && !fetchError ? (
        <div className={`${cardClass} py-10 text-center text-sm text-white/50`}>
          Aún no hay noticias. Crea la primera.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <article
              key={item.id}
              className={`${cardClass} flex flex-col gap-4 sm:flex-row sm:items-center`}
            >
              <div className="flex min-w-0 flex-1 items-center gap-4">
                {item.cover_image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.cover_image}
                    alt=""
                    width={96}
                    height={64}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="h-16 w-24 shrink-0 rounded-lg border border-white/10 object-cover"
                  />
                ) : (
                  <div className="grid h-16 w-24 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.03] text-xs text-white/30">
                    —
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate font-display text-base font-bold text-white">
                      {item.title}
                    </h3>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                        item.is_published
                          ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
                          : "border-white/10 bg-white/[0.04] text-white/45"
                      }`}
                    >
                      {item.is_published ? "Publicada" : "Borrador"}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-white/40">
                    /noticias/{item.slug} · {formatDate(item.published_at)}
                    {item.anime_slug ? ` · anime: ${item.anime_slug}` : ""}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <Link
                  href={`/admin/noticias/${item.id}`}
                  className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-brand-400 to-brand-600 px-4 py-2.5 text-sm font-bold text-ink-950 shadow-glow transition hover:from-brand-300 hover:to-brand-500"
                >
                  Editar
                </Link>
                {item.is_published && (
                  <Link
                    href={`/noticias/${item.slug}`}
                    target="_blank"
                    className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-white/70 transition hover:bg-white/[0.08] hover:text-white"
                  >
                    Ver
                  </Link>
                )}
                <form action={deleteNewsAction}>
                  <input type="hidden" name="id" value={item.id} />
                  <input type="hidden" name="slug" value={item.slug} />
                  <SubmitButton variant="danger" pendingText="Eliminando…">
                    Eliminar
                  </SubmitButton>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
