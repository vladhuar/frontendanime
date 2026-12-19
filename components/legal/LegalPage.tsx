import Link from "next/link";
import type { ReactNode } from "react";

import { LEGAL_LAST_UPDATED } from "@/lib/legal";

interface LegalPageProps {
  eyebrow?: string;
  title: string;
  description: string;
  showUpdated?: boolean;
  children: ReactNode;
}

/**
 * Estructura común de las páginas legales (privacidad, cookies, términos y contacto).
 * El contenido se estiliza con `.legal-prose` (app/globals.css).
 */
export default function LegalPage({
  eyebrow = "Legal",
  title,
  description,
  showUpdated = true,
  children,
}: LegalPageProps) {
  return (
    <article className="mx-auto w-full max-w-3xl py-10 sm:py-14">
      <nav
        aria-label="Migas de pan"
        className="mb-6 flex flex-wrap items-center gap-2 text-xs text-white/45"
      >
        <Link href="/" className="transition-colors hover:text-white">
          Inicio
        </Link>
        <span aria-hidden="true">/</span>
        <span className="truncate text-white/60">{title}</span>
      </nav>

      <header>
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brand-300">
          {eyebrow}
        </p>
        <h1 className="mt-2 text-balance font-display text-3xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-4xl">
          {title}
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-white/60 sm:text-base">{description}</p>
        {showUpdated && (
          <p className="mt-4 text-xs text-white/35">Última actualización: {LEGAL_LAST_UPDATED}</p>
        )}
      </header>

      <div className="legal-prose mt-10">{children}</div>
    </article>
  );
}
