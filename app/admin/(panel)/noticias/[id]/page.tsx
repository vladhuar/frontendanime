import Link from "next/link";

import AdminAlert from "@/components/admin/AdminAlert";
import NewsForm from "@/components/admin/NewsForm";
import { cardClass } from "@/components/admin/ui";
import { adminFetch, adminErrorMessage } from "@/lib/admin-api";
import type { AdminNewsItem } from "@/lib/types";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}

export default async function AdminEditNewsPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { error } = await searchParams;

  let item: AdminNewsItem | null = null;
  let fetchError: string | null = null;
  try {
    item = await adminFetch<AdminNewsItem>(`/admin/news/${encodeURIComponent(id)}`);
  } catch (err) {
    fetchError = adminErrorMessage(err);
  }

  if (!item) {
    return (
      <div>
        <Link href="/admin/noticias" className="text-sm font-semibold text-brand-300 hover:underline">
          ← Volver a noticias
        </Link>
        <div className="mt-5">
          <AdminAlert error={error ?? fetchError ?? "No encontramos esa noticia."} />
        </div>
      </div>
    );
  }

  return (
    <div>
      <Link href="/admin/noticias" className="text-sm font-semibold text-brand-300 hover:underline">
        ← Volver a noticias
      </Link>
      <h2 className="mt-3 font-display text-2xl font-extrabold text-white">Editar noticia</h2>
      <div className="mt-5">
        <AdminAlert error={error} />
        <div className={cardClass}>
          <NewsForm item={item} />
        </div>
      </div>
    </div>
  );
}
