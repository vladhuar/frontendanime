import Link from "next/link";

import { GlobeIcon, SparklesIcon } from "@/components/icons";
import Logo from "@/components/Logo";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-ink-950/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6">
        <div className="flex items-center gap-7">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex" aria-label="Navegación principal">
            <Link
              href="/#explorar"
              className="rounded-lg px-3 py-2 text-sm font-medium text-white/70 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              Explorar
            </Link>
            <Link
              href="/crear-tierlist"
              className="rounded-lg px-3 py-2 text-sm font-medium text-white/70 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              Tier List
            </Link>
            <Link
              href="/top-3x3"
              className="rounded-lg px-3 py-2 text-sm font-medium text-white/70 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              Top 3x3
            </Link>
            <Link
              href="/noticias"
              className="rounded-lg px-3 py-2 text-sm font-medium text-white/70 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              Noticias
            </Link>
            <Link
              href="/#como-funciona"
              className="rounded-lg px-3 py-2 text-sm font-medium text-white/70 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              Cómo funciona
            </Link>
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <Link
            href="/crear"
            className="inline-flex items-center gap-1.5 rounded-full border border-brand-400/30 bg-brand-500/10 px-3 py-1.5 text-xs font-bold text-brand-200 transition hover:border-brand-300/50 hover:bg-brand-500/20 md:hidden"
          >
            <SparklesIcon className="h-3.5 w-3.5" />
            Crear
          </Link>
          <span
            className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-white/65 sm:inline-flex"
            title="Disponibilidad oficial en Latinoamérica"
          >
            <GlobeIcon className="h-3.5 w-3.5 text-brand-300" />
            Disponibilidad en Latinoamérica
          </span>
          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wide text-white/70 sm:hidden"
            title="Disponibilidad oficial en Latinoamérica"
          >
            <GlobeIcon className="h-3.5 w-3.5 text-brand-300" />
            LATAM
          </span>
        </div>
      </div>
    </header>
  );
}
