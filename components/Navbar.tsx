"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

import {
  CompassIcon,
  GlobeIcon,
  GridIcon,
  LayersIcon,
  MenuIcon,
  SparklesIcon,
  TvIcon,
  XIcon,
} from "@/components/icons";
import Logo from "@/components/Logo";

const NAV_LINKS = [
  { href: "/#explorar", label: "Explorar", icon: CompassIcon },
  { href: "/crear-tierlist", label: "Tier List", icon: GridIcon },
  { href: "/top-9", label: "Top 9", icon: TvIcon },
  { href: "/noticias", label: "Noticias", icon: LayersIcon },
  { href: "/#como-funciona", label: "Cómo funciona", icon: SparklesIcon },
] as const;

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const menuId = useId();
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Cierra el menú al cambiar de ruta.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    }

    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node | null;
      if (target && headerRef.current && !headerRef.current.contains(target)) {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-white/[0.07] bg-ink-950/75 backdrop-blur-xl"
    >
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-7">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex" aria-label="Navegación principal">
            {NAV_LINKS.map(({ href, label }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-white/[0.06] hover:text-white ${
                    active ? "bg-white/[0.06] text-white" : "text-white/70"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <Link
            href="/crear"
            className="hidden items-center gap-1.5 rounded-full border border-brand-400/30 bg-brand-500/10 px-3 py-1.5 text-xs font-bold text-brand-200 transition hover:border-brand-300/50 hover:bg-brand-500/20 sm:inline-flex md:hidden"
          >
            <SparklesIcon className="h-3.5 w-3.5" />
            Crear
          </Link>
          <span
            className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-white/65 lg:inline-flex"
            title="Disponibilidad oficial en Latinoamérica"
          >
            <GlobeIcon className="h-3.5 w-3.5 text-brand-300" />
            Disponibilidad en Latinoamérica
          </span>
          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wide text-white/70 max-[359px]:hidden lg:hidden"
            title="Disponibilidad oficial en Latinoamérica"
          >
            <GlobeIcon className="h-3.5 w-3.5 text-brand-300" />
            LATAM
          </span>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
            className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-white/75 transition hover:border-brand-400/40 hover:bg-brand-500/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/60 md:hidden"
          >
            {open ? <XIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <div
        id={menuId}
        hidden={!open}
        className="absolute inset-x-0 top-full border-b border-white/[0.07] bg-ink-950/95 shadow-[0_24px_48px_-24px_rgba(0,0,0,0.9)] backdrop-blur-xl md:hidden"
      >
        <nav aria-label="Navegación móvil" className="mx-auto w-full max-w-7xl px-4 pb-4 pt-2 sm:px-6">
          <ul className="grid gap-1">
            {NAV_LINKS.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-[0.95rem] font-semibold transition-colors hover:bg-white/[0.06] hover:text-white active:bg-white/[0.08] ${
                      active ? "bg-white/[0.06] text-white" : "text-white/75"
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px] text-brand-300" />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link
            href="/crear"
            onClick={() => setOpen(false)}
            className="mt-3 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-400 to-brand-600 px-4 py-2.5 text-sm font-extrabold text-ink-950 transition hover:brightness-110"
          >
            <SparklesIcon className="h-4 w-4" />
            Crear mi Tier List o Top 9
          </Link>
          <p className="mt-3 flex items-center gap-2 px-1 text-[11px] font-medium text-white/45">
            <GlobeIcon className="h-3.5 w-3.5 shrink-0 text-brand-300" />
            Disponibilidad oficial en Latinoamérica
          </p>
        </nav>
      </div>
    </header>
  );
}
