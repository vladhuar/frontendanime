import { permanentRedirect } from "next/navigation";

// La herramienta pasó de llamarse "Top 3x3" a "Top 9". La URL antigua redirige
// de forma permanente para conservar enlaces y SEO.
export const dynamic = "force-dynamic";

export default function LegacyTop3x3Page(): never {
  permanentRedirect("/top-9");
}
