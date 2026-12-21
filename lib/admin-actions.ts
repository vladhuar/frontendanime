"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { adminFetch, adminErrorMessage } from "@/lib/admin-api";
import {
  ADMIN_COOKIE,
  ADMIN_COOKIE_OPTIONS,
  checkPassword,
  createSessionToken,
  requireAdminSession,
} from "@/lib/admin-auth";
import type { AdminAnimeDetail, AdminNewsItem } from "@/lib/types";
import { notifyIndexNow } from "@/lib/indexnow";

function formString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function formBool(formData: FormData, key: string): boolean {
  const value = formData.get(key);
  return value === "on" || value === "true" || value === "1";
}

function formInt(formData: FormData, key: string): number {
  const raw = formString(formData, key);
  const n = Number(raw);
  return Number.isFinite(n) ? Math.trunc(n) : 0;
}

function redirectWith(path: string, params: { ok?: string; error?: string }): never {
  const qs = new URLSearchParams();
  if (params.ok) qs.set("ok", params.ok);
  if (params.error) qs.set("error", params.error);
  const query = qs.toString();
  redirect(query ? `${path}?${query}` : path);
}

async function revalidateAnime(slug: string) {
  if (slug) {
    revalidatePath(`/donde-ver/${slug}`);
    revalidatePath("/sitemap/animes.xml");
  }
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  revalidatePath("/sitemap/core.xml");
  await notifyIndexNow(slug ? [`/donde-ver/${slug}`, "/"] : ["/"]);
}

function revalidateNewsIndexes() {
  revalidatePath("/");
  revalidatePath("/noticias");
  revalidatePath("/rss.xml");
  revalidatePath("/sitemap.xml");
  revalidatePath("/sitemap/core.xml");
  revalidatePath("/sitemap/noticias.xml");
}

// --- Sesión -----------------------------------------------------------------

export async function loginAction(formData: FormData) {
  const password = formString(formData, "password");
  if (!checkPassword(password)) {
    redirect("/admin/login?error=1");
  }
  const jar = await cookies();
  jar.set(ADMIN_COOKIE, createSessionToken(), ADMIN_COOKIE_OPTIONS);
  redirect("/admin");
}

export async function logoutAction() {
  const jar = await cookies();
  jar.delete(ADMIN_COOKIE);
  redirect("/admin/login");
}

// --- Reportes ---------------------------------------------------------------

export async function approveReportAction(formData: FormData) {
  await requireAdminSession();
  const id = formString(formData, "id");
  const animeSlug = formString(formData, "anime_slug");
  if (!id) redirectWith("/admin", { error: "Falta el id del reporte." });

  const body = {
    platform_name: formString(formData, "platform_name"),
    has_sub: formBool(formData, "has_sub"),
    has_latam_dub: formBool(formData, "has_latam_dub"),
    dub_episodes_count: formInt(formData, "dub_episodes_count"),
    seasons_available: formString(formData, "seasons_available"),
    watch_url: formString(formData, "watch_url"),
  };

  try {
    await adminFetch(`/admin/reports/${encodeURIComponent(id)}/approve`, {
      method: "POST",
      body,
    });
  } catch (err) {
    redirectWith("/admin", { error: adminErrorMessage(err) });
  }
  await revalidateAnime(animeSlug);
  redirectWith("/admin", { ok: "Reporte aprobado y publicado en la ficha." });
}

export async function rejectReportAction(formData: FormData) {
  await requireAdminSession();
  const id = formString(formData, "id");
  if (!id) redirectWith("/admin", { error: "Falta el id del reporte." });

  try {
    await adminFetch(`/admin/reports/${encodeURIComponent(id)}/reject`, { method: "POST" });
  } catch (err) {
    redirectWith("/admin", { error: adminErrorMessage(err) });
  }
  redirectWith("/admin", { ok: "Reporte rechazado." });
}

// --- Animes -----------------------------------------------------------------

export async function updateAnimeAction(formData: FormData) {
  await requireAdminSession();
  const slug = formString(formData, "slug");
  if (!slug) redirectWith("/admin/animes", { error: "Falta el slug." });
  const base = `/admin/animes/${encodeURIComponent(slug)}`;

  const genres = formString(formData, "genres")
    .split(",")
    .map((g) => g.trim())
    .filter(Boolean);

  const body = {
    title_es: formString(formData, "title_es"),
    title_en: formString(formData, "title_en"),
    synopsis_es: formString(formData, "synopsis_es"),
    status: formString(formData, "status"),
    episodes: formInt(formData, "episodes"),
    release_year: formInt(formData, "release_year"),
    genres,
    is_airing: formBool(formData, "is_airing"),
  };

  try {
    await adminFetch<AdminAnimeDetail>(`/admin/animes/${encodeURIComponent(slug)}`, {
      method: "PATCH",
      body,
    });
  } catch (err) {
    redirectWith(base, { error: adminErrorMessage(err) });
  }
  await revalidateAnime(slug);
  redirectWith(base, { ok: "Ficha actualizada." });
}

function availabilityBody(formData: FormData) {
  return {
    platform_name: formString(formData, "platform_name"),
    platform_logo: formString(formData, "platform_logo"),
    seasons_available: formString(formData, "seasons_available"),
    has_sub: formBool(formData, "has_sub"),
    has_latam_dub: formBool(formData, "has_latam_dub"),
    dub_episodes_count: formInt(formData, "dub_episodes_count"),
    watch_url: formString(formData, "watch_url"),
    is_affiliate: formBool(formData, "is_affiliate"),
    verified_by_community: formBool(formData, "verified_by_community"),
  };
}

export async function upsertAvailabilityAction(formData: FormData) {
  await requireAdminSession();
  const slug = formString(formData, "slug");
  if (!slug) redirectWith("/admin/animes", { error: "Falta el slug." });
  const base = `/admin/animes/${encodeURIComponent(slug)}`;

  try {
    await adminFetch<AdminAnimeDetail>(
      `/admin/animes/${encodeURIComponent(slug)}/availability`,
      { method: "PUT", body: availabilityBody(formData) },
    );
  } catch (err) {
    redirectWith(base, { error: adminErrorMessage(err) });
  }
  await revalidateAnime(slug);
  redirectWith(base, { ok: "Disponibilidad guardada." });
}

export async function deleteAvailabilityAction(formData: FormData) {
  await requireAdminSession();
  const slug = formString(formData, "slug");
  const platform = formString(formData, "platform");
  if (!slug) redirectWith("/admin/animes", { error: "Falta el slug." });
  const base = `/admin/animes/${encodeURIComponent(slug)}`;

  try {
    await adminFetch<AdminAnimeDetail>(
      `/admin/animes/${encodeURIComponent(slug)}/availability?platform=${encodeURIComponent(platform)}`,
      { method: "DELETE" },
    );
  } catch (err) {
    redirectWith(base, { error: adminErrorMessage(err) });
  }
  await revalidateAnime(slug);
  redirectWith(base, { ok: "Plataforma eliminada." });
}

export async function upsertLinkAction(formData: FormData) {
  await requireAdminSession();
  const slug = formString(formData, "slug");
  if (!slug) redirectWith("/admin/animes", { error: "Falta el slug." });
  const base = `/admin/animes/${encodeURIComponent(slug)}`;

  try {
    await adminFetch<AdminAnimeDetail>(`/admin/animes/${encodeURIComponent(slug)}/links`, {
      method: "PUT",
      body: {
        platform_name: formString(formData, "platform_name"),
        url: formString(formData, "url"),
      },
    });
  } catch (err) {
    redirectWith(base, { error: adminErrorMessage(err) });
  }
  await revalidateAnime(slug);
  redirectWith(base, { ok: "Enlace guardado." });
}

export async function deleteLinkAction(formData: FormData) {
  await requireAdminSession();
  const slug = formString(formData, "slug");
  const platform = formString(formData, "platform");
  if (!slug) redirectWith("/admin/animes", { error: "Falta el slug." });
  const base = `/admin/animes/${encodeURIComponent(slug)}`;

  try {
    await adminFetch<AdminAnimeDetail>(
      `/admin/animes/${encodeURIComponent(slug)}/links?platform=${encodeURIComponent(platform)}`,
      { method: "DELETE" },
    );
  } catch (err) {
    redirectWith(base, { error: adminErrorMessage(err) });
  }
  await revalidateAnime(slug);
  redirectWith(base, { ok: "Enlace eliminado." });
}

// --- Noticias ---------------------------------------------------------------

export async function saveNewsAction(formData: FormData) {
  await requireAdminSession();
  const id = formString(formData, "id");
  const oldSlug = formString(formData, "old_slug");
  const base = id
    ? `/admin/noticias/${encodeURIComponent(id)}`
    : "/admin/noticias/nueva";

  const body = {
    slug: formString(formData, "slug"),
    title: formString(formData, "title"),
    excerpt: formString(formData, "excerpt"),
    body: formString(formData, "body"),
    cover_image: formString(formData, "cover_image"),
    source_name: formString(formData, "source_name"),
    source_url: formString(formData, "source_url"),
    anime_slug: formString(formData, "anime_slug"),
    published_at: formString(formData, "published_at"),
    is_published: formBool(formData, "is_published"),
  };

  let saved: AdminNewsItem;
  try {
    saved = id
      ? await adminFetch<AdminNewsItem>(`/admin/news/${encodeURIComponent(id)}`, {
          method: "PATCH",
          body,
        })
      : await adminFetch<AdminNewsItem>("/admin/news", { method: "POST", body });
  } catch (err) {
    redirectWith(base, { error: adminErrorMessage(err) });
  }

  revalidateNewsIndexes();
  revalidatePath(`/noticias/${saved.slug}`);
  if (oldSlug && oldSlug !== saved.slug) {
    revalidatePath(`/noticias/${oldSlug}`);
  }

  // IndexNow: avisa a los buscadores compatibles de la noticia publicada y de
  // la URL antigua si cambió el slug (para que la retiren del índice).
  const notifyPaths = ["/", "/noticias"];
  if (saved.is_published) {
    notifyPaths.push(`/noticias/${saved.slug}`);
  }
  if (oldSlug && oldSlug !== saved.slug) {
    notifyPaths.push(`/noticias/${oldSlug}`);
  }
  await notifyIndexNow(notifyPaths);
  redirectWith("/admin/noticias", { ok: "Noticia guardada." });
}

export async function deleteNewsAction(formData: FormData) {
  await requireAdminSession();
  const id = formString(formData, "id");
  const slug = formString(formData, "slug");
  if (!id) redirectWith("/admin/noticias", { error: "Falta el id." });

  try {
    await adminFetch(`/admin/news/${encodeURIComponent(id)}`, { method: "DELETE" });
  } catch (err) {
    redirectWith("/admin/noticias", { error: adminErrorMessage(err) });
  }
  revalidateNewsIndexes();
  if (slug) {
    revalidatePath(`/noticias/${slug}`);
  }
  await notifyIndexNow(slug ? [`/noticias/${slug}`, "/noticias", "/"] : ["/noticias", "/"]);
  redirectWith("/admin/noticias", { ok: "Noticia eliminada." });
}
