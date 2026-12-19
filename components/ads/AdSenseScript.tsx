"use client";

import { useEffect } from "react";

import { getAdSenseClient, isAdSenseActive } from "@/lib/ads";
import { useConsentDecision } from "@/lib/consent";

const SCRIPT_ID = "animwhere-adsense";

/**
 * Carga adsbygoogle.js solo después de que el visitante acepta las cookies
 * publicitarias y solo si el proveedor activo usa AdSense. Con anuncios por
 * iframe (Adsterra, HilltopAds, A-ADS, Monetag...) no se carga nada de Google.
 *
 * Se inyecta a mano (en lugar de <Script>) para poder retirar la etiqueta si el
 * visitante revoca su consentimiento desde «Configurar cookies». Al navegar
 * entre páginas se reutiliza la etiqueta existente y no se recarga el script.
 */
export default function AdSenseScript() {
  const consent = useConsentDecision();
  const client = getAdSenseClient();
  const active = consent === "accepted" && Boolean(client) && isAdSenseActive();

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
