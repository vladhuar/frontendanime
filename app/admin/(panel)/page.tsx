import Link from "next/link";

import AdminAlert from "@/components/admin/AdminAlert";
import SubmitButton from "@/components/admin/SubmitButton";
import { cardClass, inputClass, labelClass, tabClass } from "@/components/admin/ui";
import { approveReportAction, rejectReportAction } from "@/lib/admin-actions";
import { adminFetch, adminErrorMessage } from "@/lib/admin-api";
import type { AdminReport } from "@/lib/types";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ status?: string; ok?: string; error?: string }>;
}

const TABS = [
  { key: "pending", label: "Pendientes" },
  { key: "approved", label: "Aprobados" },
  { key: "rejected", label: "Rechazados" },
  { key: "all", label: "Todos" },
];

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("es", { dateStyle: "medium", timeStyle: "short" }).format(d);
}

export default async function AdminReportsPage({ searchParams }: PageProps) {
  const { status: rawStatus, ok, error } = await searchParams;
  const status = TABS.some((t) => t.key === rawStatus) ? (rawStatus as string) : "pending";

  let reports: AdminReport[] = [];
  let fetchError: string | null = null;
  try {
    reports = await adminFetch<AdminReport[]>(
      `/admin/reports?status=${encodeURIComponent(status)}&limit=100`,
    );
  } catch (err) {
    fetchError = adminErrorMessage(err);
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold text-white">Reportes de la comunidad</h2>
          <p className="mt-1 text-sm text-white/50">
            Al aprobar un reporte se crea o actualiza la disponibilidad LATAM de la ficha.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-white/[0.07] bg-white/[0.02] p-1">
          {TABS.map((tab) => (
            <Link key={tab.key} href={`/admin?status=${tab.key}`} className={tabClass(status === tab.key)}>
              {tab.label}
            </Link>
          ))}
        </div>
      </div>

      <AdminAlert ok={ok} error={error ?? fetchError} />

      {reports.length === 0 && !fetchError ? (
        <div className={`${cardClass} py-10 text-center text-sm text-white/50`}>
          No hay reportes {status === "pending" ? "pendientes" : "en esta vista"}.
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <article key={report.id} className={cardClass}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-lg font-bold text-white">
                      {report.anime_title || report.anime_slug}
                    </h3>
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white/55">
                      {report.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-white/55">
                    Reportó:{" "}
                    <span className="font-semibold text-brand-200">{report.platform_name}</span> ·{" "}
                    {report.region_code}
                  </p>
                  {report.notes && (
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/70">
                      “{report.notes}”
                    </p>
                  )}
                  <p className="mt-2 text-xs text-white/40">
                    Recibido {formatDate(report.created_at)}
                    {report.reviewed_at ? ` · Revisado ${formatDate(report.reviewed_at)}` : ""}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-3 text-xs">
                    <Link
                      href={`/admin/animes/${encodeURIComponent(report.anime_slug)}`}
                      className="font-semibold text-brand-300 hover:underline"
                    >
                      Editar ficha
                    </Link>
                    <Link
                      href={`/donde-ver/${report.anime_slug}`}
                      target="_blank"
                      className="text-white/50 hover:text-white"
                    >
                      Ver ficha pública
                    </Link>
                  </div>
                </div>

                {report.status === "pending" && (
                  <form action={rejectReportAction}>
                    <input type="hidden" name="id" value={report.id} />
                    <SubmitButton variant="danger" pendingText="Rechazando…">
                      Rechazar
                    </SubmitButton>
                  </form>
                )}
              </div>

              {report.status === "pending" && (
                <form
                  action={approveReportAction}
                  className="mt-4 grid gap-3.5 border-t border-white/10 pt-4 sm:grid-cols-2"
                >
                  <input type="hidden" name="id" value={report.id} />
                  <input type="hidden" name="anime_slug" value={report.anime_slug} />

                  <div>
                    <label className={labelClass} htmlFor={`platform-${report.id}`}>
                      Plataforma
                    </label>
                    <input
                      id={`platform-${report.id}`}
                      name="platform_name"
                      type="text"
                      required
                      maxLength={40}
                      defaultValue={report.platform_name}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass} htmlFor={`seasons-${report.id}`}>
                      Temporadas disponibles
                    </label>
                    <input
                      id={`seasons-${report.id}`}
                      name="seasons_available"
                      type="text"
                      maxLength={120}
                      placeholder="Ej. 1-3"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass} htmlFor={`watch-${report.id}`}>
                      Enlace oficial (opcional)
                    </label>
                    <input
                      id={`watch-${report.id}`}
                      name="watch_url"
                      type="url"
                      maxLength={500}
                      defaultValue={report.watch_url ?? ""}
                      placeholder="https://..."
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass} htmlFor={`episodes-${report.id}`}>
                      Episodios doblados
                    </label>
                    <input
                      id={`episodes-${report.id}`}
                      name="dub_episodes_count"
                      type="number"
                      min={0}
                      step={1}
                      defaultValue={report.dub_episodes_count}
                      className={inputClass}
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
                    <label className="flex cursor-pointer items-center gap-2 text-sm text-white/75">
                      <input
                        type="checkbox"
                        name="has_sub"
                        defaultChecked
                        className="h-4 w-4 accent-brand-500"
                      />
                      Tiene subtítulos
                    </label>
                    <label className="flex cursor-pointer items-center gap-2 text-sm text-white/75">
                      <input
                        type="checkbox"
                        name="has_latam_dub"
                        defaultChecked={report.has_latam_dub}
                        className="h-4 w-4 accent-brand-500"
                      />
                      Tiene doblaje latino
                    </label>
                  </div>
                  <div className="flex justify-end sm:col-span-2">
                    <SubmitButton pendingText="Aprobando…">Aprobar y publicar</SubmitButton>
                  </div>
                </form>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
