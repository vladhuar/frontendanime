"use client";

import { useEffect } from "react";

import { getAdSenseClient, isAdSenseActive, shouldRenderAdSlot } from "@/lib/ads";
import { useConsentDecision } from "@/lib/consent";
import {
  DESKTOP_MEDIA_QUERY,
  MOBILE_MEDIA_QUERY,
  useMediaQuery,
} from "@/lib/use-media-query";

const SCRIPT_ID = "animwhere-adsense";

/**
 * Carga adsbygoogle.js solo después de que el visitante acepta las cookies
 * publicitarias, si el proveedor activo usa AdSense y hay un formato configurado
 * que corresponda al viewport actual (sidebar en xl+, banner en móvil/tablet).
 * Con anuncios por iframe (Adsterra, HilltopAds, A-ADS, Monetag...) no se carga
 * nada de Google.
 *
 * Se inyecta a mano (en lugar de <Script>) para poder retirar la etiqueta si el
 * visitante revoca su consentimiento desde «Configurar cookies». Al navegar
 * entre páginas se reutiliza la etiqueta existente y no se recarga el script.
 */
export default function AdSenseScript() {
  const consent = useConsentDecision();
  const client = getAdSenseClient();
  const isDesktop = useMediaQuery(DESKTOP_MEDIA_QUERY);
  const isMobile = useMediaQuery(MOBILE_MEDIA_QUERY);
  const hasSlotForDevice =
    (isDesktop && shouldRenderAdSlot("vertical-sidebar")) ||
    (isMobile && shouldRenderAdSlot("horizontal-banner"));
  const active =
    consent === "accepted" && Boolean(client) && isAdSenseActive() && hasSlotForDevice;

  useEffect(() => {
    if (!active || !client) {
      document.getElementById(SCRIPT_ID)?.remove();
      return;
    }
    if (document.getElementById(SCRIPT_ID)) return;

    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.async = true;
    script.crossOrigin = "anonymous";
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
    script.dataset.awConsent = "accepted";
    document.head.appendChild(script);
  }, [active, client]);

  return null;
}
