import Link from "next/link";

import { CompassIcon } from "@/components/icons";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <span className="grid h-16 w-16 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-white/40">
        <CompassIcon className="h-8 w-8" />
      </span>
      <p className="mt-5 font-display text-sm font-bold uppercase tracking-[0.25em] text-brand-300">
        Error 404
      </p>
      <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
        No encontramos ese anime
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-white/55">
        Puede que el enlace esté mal escrito o que el título todavía no esté en nuestro catálogo.
        Prueba a buscarlo desde la página principal.
      </p>
      <Link
        href="/"
        className="mt-7 inline-flex items-center rounded-xl bg-gradient-to-r from-brand-400 to-brand-600 px-5 py-2.5 text-sm font-bold text-ink-950 shadow-glow transition hover:from-brand-300 hover:to-brand-500"
      >
        Ir al inicio
      </Link>
    </div>
  );
}
