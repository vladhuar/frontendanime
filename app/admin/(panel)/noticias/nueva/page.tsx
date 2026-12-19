import Link from "next/link";

import AdminAlert from "@/components/admin/AdminAlert";
import NewsForm from "@/components/admin/NewsForm";
import { cardClass } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ error?: string }>;
}

export default async function AdminNewNewsPage({ searchParams }: PageProps) {
  const { error } = await searchParams;

  return (
    <div>
      <Link href="/admin/noticias" className="text-sm font-semibold text-brand-300 hover:underline">
        ← Volver a noticias
      </Link>
      <h2 className="mt-3 font-display text-2xl font-extrabold text-white">Nueva noticia</h2>
      <div className="mt-5">
        <AdminAlert error={error} />
        <div className={cardClass}>
          <NewsForm />
        </div>
      </div>
    </div>
  );
}
