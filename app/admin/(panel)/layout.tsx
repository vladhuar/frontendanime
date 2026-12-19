import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import SubmitButton from "@/components/admin/SubmitButton";
import { logoutAction } from "@/lib/admin-actions";
import { requireAdminSession } from "@/lib/admin-auth";

export const metadata: Metadata = {
  title: "Administración",
  robots: { index: false, follow: false },
};

const navLinkClass =
  "rounded-lg px-3 py-2 text-sm font-semibold text-white/65 transition hover:bg-white/[0.06] hover:text-white";

export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  await requireAdminSession();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <header className="mb-7 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brand-300">
            Panel
          </p>
          <h1 className="mt-0.5 font-display text-2xl font-extrabold text-white">
            Administración
          </h1>
        </div>
        <nav className="flex flex-wrap items-center gap-1.5">
          <Link href="/admin" className={navLinkClass}>
            Reportes
          </Link>
          <Link href="/admin/animes" className={navLinkClass}>
            Animes
          </Link>
          <Link href="/admin/noticias" className={navLinkClass}>
            Noticias
          </Link>
          <Link href="/" className={navLinkClass}>
            Ver sitio
          </Link>
          <form action={logoutAction} className="ml-1">
            <SubmitButton variant="ghost" pendingText="Saliendo…" className="!px-3 !py-2">
              Salir
            </SubmitButton>
          </form>
        </nav>
      </header>
      {children}
    </div>
  );
}
