"use client";

import { useEffect, useState } from "react";

/**
 * Devuelve true cuando la media query coincide en el cliente.
 * En SSR y en la primera hidratación devuelve false: los anuncios no se montan
 * hasta conocer el viewport real, evitando cargar formatos ocultos por CSS y
 * desajustes de hidratación.
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mql = window.matchMedia(query);
    const sync = () => setMatches(mql.matches);
    sync();
    mql.addEventListener("change", sync);
    return () => mql.removeEventListener("change", sync);
  }, [query]);

  return matches;
}

/** Breakpoints alineados con Tailwind (`xl` = 1280px). */
export const DESKTOP_MEDIA_QUERY = "(min-width: 1280px)";
export const MOBILE_MEDIA_QUERY = "(max-width: 1279.98px)";
