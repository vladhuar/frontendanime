import SubmitButton from "@/components/admin/SubmitButton";
import { inputClass, labelClass } from "@/components/admin/ui";
import { saveNewsAction } from "@/lib/admin-actions";
import type { AdminNewsItem } from "@/lib/types";

interface Props {
  item?: AdminNewsItem;
}

export default function NewsForm({ item }: Props) {
  const isEdit = Boolean(item);
  const publishedLocal = item?.published_at ? item.published_at.slice(0, 16) : "";

  return (
    <form action={saveNewsAction} className="grid gap-4 sm:grid-cols-2">
      {isEdit && (
        <>
          <input type="hidden" name="id" value={item!.id} />
          <input type="hidden" name="old_slug" value={item!.slug} />
        </>
      )}

      <div className="sm:col-span-2">
        <label className={labelClass} htmlFor="news-title">
          Título
        </label>
        <input
          id="news-title"
          name="title"
          type="text"
          required
          maxLength={300}
          defaultValue={item?.title ?? ""}
          placeholder="Ej. Crunchyroll anuncia el doblaje latino de…"
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="news-slug">
          Slug <span className="font-normal normal-case text-white/35">(vacío = se genera del título)</span>
        </label>
        <input
          id="news-slug"
          name="slug"
          type="text"
          maxLength={200}
          defaultValue={item?.slug ?? ""}
          placeholder="mi-noticia"
          pattern="[a-z0-9]+(-[a-z0-9]+)*"
          className={inputClass}
        />
      </div>
      <div>
        <label className={labelClass} htmlFor="news-published-at">
          Fecha de publicación{" "}
          <span className="font-normal normal-case text-white/35">(vacío = ahora)</span>
        </label>
        <input
          id="news-published-at"
          name="published_at"
          type="datetime-local"
          defaultValue={publishedLocal}
          className={inputClass}
        />
      </div>

      <div className="sm:col-span-2">
        <label className={labelClass} htmlFor="news-excerpt">
          Resumen corto <span className="font-normal normal-case text-white/35">(se muestra en la lista y en SEO)</span>
        </label>
        <textarea
          id="news-excerpt"
          name="excerpt"
          rows={2}
          maxLength={500}
          defaultValue={item?.excerpt ?? ""}
          className={`${inputClass} resize-y`}
        />
      </div>

      <div className="sm:col-span-2">
        <label className={labelClass} htmlFor="news-body">
          Cuerpo <span className="font-normal normal-case text-white/35">(Markdown: ## títulos, **negrita**, listas, enlaces)</span>
        </label>
        <textarea
          id="news-body"
          name="body"
          required
          rows={16}
          defaultValue={item?.body ?? ""}
          placeholder={"## Subtítulo\n\nTexto de la noticia…\n\n- Punto uno\n- Punto dos"}
          className={`${inputClass} resize-y font-mono text-[13px] leading-relaxed`}
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="news-cover">
          Imagen de portada (URL, opcional)
        </label>
        <input
          id="news-cover"
          name="cover_image"
          type="url"
          maxLength={1000}
          defaultValue={item?.cover_image ?? ""}
          placeholder="https://..."
          className={inputClass}
        />
      </div>
      <div>
        <label className={labelClass} htmlFor="news-anime-slug">
          Anime relacionado (slug, opcional)
        </label>
        <input
          id="news-anime-slug"
          name="anime_slug"
          type="text"
          maxLength={200}
          defaultValue={item?.anime_slug ?? ""}
          placeholder="ej. chainsaw-man"
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass} htmlFor="news-source-name">
          Fuente (nombre, opcional)
        </label>
        <input
          id="news-source-name"
          name="source_name"
          type="text"
          maxLength={120}
          defaultValue={item?.source_name ?? ""}
          placeholder="Ej. Crunchyroll"
          className={inputClass}
        />
      </div>
      <div>
        <label className={labelClass} htmlFor="news-source-url">
          Fuente (URL, opcional)
        </label>
        <input
          id="news-source-url"
          name="source_url"
          type="url"
          maxLength={1000}
          defaultValue={item?.source_url ?? ""}
          placeholder="https://..."
          className={inputClass}
        />
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-sm text-white/75 sm:col-span-2">
        <input
          type="checkbox"
          name="is_published"
          defaultChecked={item?.is_published ?? false}
          className="h-4 w-4 accent-brand-500"
        />
        Publicada (visible en /noticias y en el sitemap)
      </label>

      <div className="flex flex-wrap justify-end gap-2 sm:col-span-2">
        {isEdit && (
          <a
            href={`/noticias/${item!.slug}`}
            target="_blank"
            className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-white/70 transition hover:bg-white/[0.08] hover:text-white"
          >
            Ver pública
          </a>
        )}
        <SubmitButton pendingText="Guardando…">
          {isEdit ? "Guardar cambios" : "Crear noticia"}
        </SubmitButton>
      </div>
    </form>
  );
}
