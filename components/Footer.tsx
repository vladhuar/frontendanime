import Link from "next/link";

import CookieSettingsButton from "@/components/consent/CookieSettingsButton";
import Logo from "@/components/Logo";
import { LEGAL_LINKS } from "@/lib/legal";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-20 border-t border-white/[0.07] bg-ink-950/60">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.5fr_0.9fr_1.1fr_0.9fr]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-sm text-sm leading-relaxed text-white/55">
            Encuentra en qué plataformas oficiales puedes ver tus animes favoritos en Latinoamérica
            y cuáles tienen <span className="font-semibold text-brand-300">doblaje latino</span>.
          </p>
          <p className="text-xs leading-relaxed text-white/35">
            {SITE_NAME} no aloja, transmite ni distribuye contenido. Solo mostramos enlaces a
            plataformas legales y datos aportados por la comunidad.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-white/40">Cobertura</h3>
          <ul className="mt-4 space-y-2 text-sm text-white/65">
            <li>Latinoamérica (LATAM)</li>
            <li>Doblaje latino</li>
            <li>Streaming legal</li>
          </ul>
          <p className="mt-4 max-w-xs text-xs leading-relaxed text-white/35">
            La disponibilidad del catálogo puede variar según el país de Latinoamérica.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-white/40">Explorar</h3>
          <ul className="mt-4 space-y-2 text-sm text-white/65">
            <li>
              <Link href="/#explorar" className="transition-colors hover:text-brand-300">
                Buscar anime
              </Link>
            </li>
            <li>
              <Link href="/#explorar" className="transition-colors hover:text-brand-300">
                Con doblaje latino
              </Link>
            </li>
            <li>
              <Link href="/noticias" className="transition-colors hover:text-brand-300">
                Noticias de anime
              </Link>
            </li>
            <li>
              <a href="/rss.xml" className="transition-colors hover:text-brand-300">
                RSS de noticias
              </a>
            </li>
            <li>
              <Link href="/#como-funciona" className="transition-colors hover:text-brand-300">
                Cómo funciona
              </Link>
            </li>
            <li>
              <Link href="/crear" className="transition-colors hover:text-brand-300">
                Creador de contenido
              </Link>
            </li>
            <li>
              <Link href="/crear-tierlist" className="transition-colors hover:text-brand-300">
                Creador de Tier Lists
              </Link>
            </li>
            <li>
              <Link href="/top-9" className="transition-colors hover:text-brand-300">
                Generador de Top 9
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-white/40">Legal</h3>
          <ul className="mt-4 space-y-2 text-sm text-white/65">
            {LEGAL_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition-colors hover:text-brand-300">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <CookieSettingsButton />
            </li>
          </ul>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="mt-4 inline-block break-all text-xs text-white/40 transition-colors hover:text-brand-300"
          >
            {CONTACT_EMAIL}
          </a>
        </div>
      </div>

      <div className="border-t border-white/[0.05]">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-white/35 sm:flex-row sm:px-6">
          <p>
            © {year} {SITE_NAME}. Hecho para Latinoamérica.
          </p>
          <p>
            Datos de AniList y Jikan/MyAnimeList
            {process.env.NEXT_PUBLIC_TMDB_ENABLED === "true" ? " y TMDB" : ""} · Actualizado
            periódicamente
          </p>
        </div>
      </div>
    </footer>
  );
}
