"use client";

import Link from "next/link";
import { useEffect } from "react";

import { AlertIcon } from "@/components/icons";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <span className="grid h-16 w-16 place-items-center rounded-2xl border border-rose-400/25 bg-rose-500/10 text-rose-300">
        <AlertIcon className="h-8 w-8" />
      </span>
      <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-white">
        Algo salió mal
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-white/55">
        No pudimos cargar la información en este momento. Puede ser un problema temporal de
        conexión con el catálogo.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center rounded-xl bg-gradient-to-r from-brand-400 to-brand-600 px-5 py-2.5 text-sm font-bold text-ink-950 shadow-glow transition hover:from-brand-300 hover:to-brand-500"
        >
          Reintentar
        </button>
        <Link
          href="/"
          className="inline-flex items-center rounded-xl border border-white/10 bg-white/[0.04] px-5 py-2.5 text-sm font-semibold text-white/80 transition hover:bg-white/[0.08] hover:text-white"
        >
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
