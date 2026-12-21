"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { AD_FORMAT_META, resolveAdConfig, type AdFormat } from "@/lib/ads";
import { useConsentDecision } from "@/lib/consent";
import { cn } from "@/lib/format";
import { DESKTOP_MEDIA_QUERY, MOBILE_MEDIA_QUERY, useMediaQuery } from "@/lib/use-media-query";

interface AdSlotProps {
  /** Slot de AdSense. Si se omite se usa NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR o _BANNER. */
  slotId?: string;
  format: AdFormat;
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const IS_DEV = process.env.NODE_ENV === "development";

const DEVICE_QUERY: Record<AdFormat, string> = {
  "vertical-sidebar": DESKTOP_MEDIA_QUERY,
  "horizontal-banner": MOBILE_MEDIA_QUERY,
};

/**
 * Contenedor de anuncio con tamaño reservado (cero CLS).
 * - Carga diferida con IntersectionObserver: el anuncio solo se monta al acercarse al viewport.
 * - Solo carga anuncios si el visitante aceptó las cookies publicitarias.
 * - Solo monta el anuncio en el dispositivo que corresponde al formato (sidebar
 *   en xl+, banner en móvil/tablet): el contenedor reserva el tamaño, pero el
 *   <ins>/iframe y adsbygoogle.push no existen en el formato oculto.
 * - En desarrollo, sin configuración, muestra un placeholder con las dimensiones exactas.
 * - Nunca debe usarse dentro de los builders de Tier List / Top 9: el PNG se exporta
 *   en canvas nativo (lib/creator-canvas.ts), fuera del DOM.
 */
export default function AdSlot({ slotId, format, className }: AdSlotProps) {
  const meta = AD_FORMAT_META[format];
  const config = useMemo(() => resolveAdConfig(format, slotId), [format, slotId]);
  const consent = useConsentDecision();
  const accepted = consent === "accepted";
  const rejected = consent === "rejected";
  const deviceMatch = useMediaQuery(DEVICE_QUERY[format]);
  const [inView, setInView] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const pushedRef = useRef(false);

  // IntersectionObserver: solo cuando hay un anuncio configurado, consentimiento
  // y el formato corresponde al viewport actual.
  useEffect(() => {
    if (!config || !accepted || !deviceMatch) return;
    const node = containerRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [config, accepted, deviceMatch]);

  const showAd = Boolean(config && accepted && inView && deviceMatch);

  // Pide a AdSense que rellene el <ins> montado.
  useEffect(() => {
    if (!showAd || !config || config.provider !== "adsense" || pushedRef.current) return;
    pushedRef.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      pushedRef.current = false;
    }
  }, [showAd, config]);

  // Si se revoca el consentimiento o cambia a un dispositivo sin este formato,
  // se desmonta el anuncio y se permite recargarlo después.
  useEffect(() => {
    if (!accepted || !deviceMatch) {
      pushedRef.current = false;
      setInView(false);
    }
  }, [accepted, deviceMatch]);

  // En producción sin proveedor configurado no se reserva nada.
  if (!config && !IS_DEV) return null;

  const placeholderTitle = rejected
    ? "Publicidad desactivada"
    : IS_DEV
      ? config && accepted && !inView
        ? "Carga diferida"
        : "Espacio publicitario"
      : "Publicidad";

  return (
    <div
      ref={containerRef}
      data-ad-format={format}
      data-ad-provider={config?.provider ?? "none"}
      data-ad-state={showAd ? "active" : rejected ? "disabled" : accepted ? "pending" : "waiting"}
      aria-label={showAd ? "Publicidad" : undefined}
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden text-center",
        meta.sizeClass,
        showAd
          ? "bg-ink-900/40"
          : "rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.015]",
        className,
      )}
    >
      {showAd && config ? (
        config.provider === "adsense" ? (
          <ins
            key={`${config.client}:${config.slotId}`}
            className="adsbygoogle block h-full w-full"
            style={{ display: "block", width: "100%", height: "100%" }}
            data-ad-client={config.client}
            data-ad-slot={config.slotId}
            data-ad-format={meta.adsenseFormat}
            data-full-width-responsive="false"
          />
        ) : (
          <iframe
            key={config.src}
            src={config.src}
            title="Publicidad"
            className="block h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        )
      ) : (
        <div aria-hidden="true" className="flex flex-col items-center gap-1 px-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/25">
            {placeholderTitle}
          </span>
          {IS_DEV && !rejected && (
            <span className="text-[10px] font-medium text-white/20">
              {meta.label2xl ? (
                <>
                  <span className="2xl:hidden">{meta.label}</span>
                  <span className="hidden 2xl:inline">{meta.label2xl}</span>
                </>
              ) : (
                meta.label
              )}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
