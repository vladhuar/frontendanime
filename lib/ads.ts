export type AdFormat = "vertical-sidebar" | "horizontal-banner";
export type AdProvider = "auto" | "adsense" | "iframe" | "none";

export interface AdFormatMeta {
  width: number;
  height: number;
  /** Clases con width/height y min-width/min-height para reservar el espacio exacto (cero CLS). */
  sizeClass: string;
  /** Tamaño que se muestra en el placeholder de desarrollo. */
  label: string;
  label2xl?: string;
  adsenseFormat: "vertical" | "horizontal";
}

export const AD_FORMAT_META: Record<AdFormat, AdFormatMeta> = {
  "vertical-sidebar": {
    width: 160,
    height: 600,
    sizeClass:
      "h-[600px] min-h-[600px] w-[160px] min-w-[160px] 2xl:w-[300px] 2xl:min-w-[300px]",
    label: "160 × 600",
    label2xl: "300 × 600",
    adsenseFormat: "vertical",
  },
  "horizontal-banner": {
    width: 320,
    height: 100,
    sizeClass: "h-[100px] min-h-[100px] w-[320px] min-w-[320px]",
    label: "320 × 100",
    adsenseFormat: "horizontal",
  },
};

export interface AdSenseAdConfig {
  provider: "adsense";
  client: string;
  slotId: string;
}

export interface IframeAdConfig {
  provider: "iframe";
  src: string;
}

export type ResolvedAdConfig = AdSenseAdConfig | IframeAdConfig;

function envValue(value: string | undefined): string {
  return (value ?? "").trim();
}

export function getAdProvider(): AdProvider {
  const raw = envValue(process.env.NEXT_PUBLIC_AD_PROVIDER).toLowerCase() || "auto";
  if (raw === "adsense" || raw === "iframe" || raw === "none" || raw === "auto") {
    return raw;
  }
  return "auto";
}

export function getAdSenseClient(): string {
  return envValue(process.env.NEXT_PUBLIC_ADSENSE_CLIENT);
}

/**
 * Resuelve qué anuncio mostrar para un formato:
 * - `auto`: AdSense si hay client + slot; si no, iframe; si no, nada.
 * - `adsense`: solo AdSense.
 * - `iframe`: solo iframe (Adsterra, HilltopAds, A-ADS, Monetag, etc.).
 * - `none`: sin anuncios.
 */
export function resolveAdConfig(format: AdFormat, slotId?: string): ResolvedAdConfig | null {
  const provider = getAdProvider();
  if (provider === "none") return null;

  const client = getAdSenseClient();
  const adsenseSlot =
    envValue(slotId) ||
    envValue(
      format === "vertical-sidebar"
        ? process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR
        : process.env.NEXT_PUBLIC_ADSENSE_SLOT_BANNER,
    );
  const iframeSrc = envValue(
    format === "vertical-sidebar"
      ? process.env.NEXT_PUBLIC_AD_SIDEBAR_IFRAME_SRC
      : process.env.NEXT_PUBLIC_AD_BANNER_IFRAME_SRC,
  );

  const adsense: AdSenseAdConfig | null =
    client && adsenseSlot ? { provider: "adsense", client, slotId: adsenseSlot } : null;
  const iframe: IframeAdConfig | null = /^https?:\/\//i.test(iframeSrc)
    ? { provider: "iframe", src: iframeSrc }
    : null;

  if (provider === "adsense") return adsense;
  if (provider === "iframe") return iframe;
  return adsense ?? iframe;
}

/** True si el proveedor activo va a usar AdSense y hay al menos un slot configurado. */
export function isAdSenseActive(): boolean {
  const provider = getAdProvider();
  if (provider !== "adsense" && provider !== "auto") return false;
  if (!getAdSenseClient()) return false;
  return Boolean(
    envValue(process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR) ||
      envValue(process.env.NEXT_PUBLIC_ADSENSE_SLOT_BANNER),
  );
}

/**
 * Indica si el layout debe reservar el espacio del anuncio.
 * En desarrollo siempre se reserva (placeholder con dimensiones);
 * en producción solo si hay un proveedor configurado.
 */
export function shouldRenderAdSlot(format: AdFormat, slotId?: string): boolean {
  if (process.env.NODE_ENV === "development") return true;
  return resolveAdConfig(format, slotId) !== null;
}
