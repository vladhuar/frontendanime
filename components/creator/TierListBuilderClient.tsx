"use client";

import dynamic from "next/dynamic";

import type { AnimePreset } from "@/lib/types";

/**
 * El editor usa @dnd-kit (arrastrar y soltar), librería pesada que no aporta
 * nada al HTML inicial. Cargarlo solo en el cliente lo saca del bundle que se
 * evalúa al arrancar el Worker y reduce el startup time.
 */
const TierListBuilder = dynamic(() => import("@/components/creator/TierListBuilder"), {
  ssr: false,
  loading: () => (
    <div className="surface rounded-3xl p-6 text-sm text-white/50">
      Cargando el editor de Tier List…
    </div>
  ),
});

export default function TierListBuilderClient({ initialPresets }: { initialPresets: AnimePreset[] }) {
  return <TierListBuilder initialPresets={initialPresets} />;
}
