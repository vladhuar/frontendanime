/**
 * Creator Canvas — renderizado 100% en el navegador con <canvas> nativo.
 *
 * - Las portadas se intentan cargar primero desde el CDN de AniList con
 *   `crossOrigin="anonymous"`; si el CDN no responde o no da CORS, se cae a
 *   `/api/image-proxy` (same-origin), así el canvas nunca queda "tainted" y
 *   `toBlob()` funciona en todos los navegadores.
 * - Exporta PNG 1:1 (1080×1080) y 9:16 (1080×1920).
 * - Marca de agua "Creado en Animwhere".
 * - Sin html-to-image ni foreignObject: dibujo determinista con drawImage.
 */

export type ExportFormat = "square" | "story";

export interface CreatorAnime {
  slug: string;
  title: string;
  cover?: string | null;
}

export interface TierRow {
  id: string;
  /** Etiqueta corta: S, A, B, C, D… */
  label: string;
  /** Nombre visible: "Obra Maestra", "Muy Bueno"… */
  name: string;
  /** Color de la celda de la etiqueta (hex). */
  color: string;
  items: CreatorAnime[];
}

export interface TierListState {
  title: string;
  rows: TierRow[];
}

export interface TopNState {
  title: string;
  items: Array<CreatorAnime | null>;
}

export const TOP_COUNT_MIN = 1;
export const TOP_COUNT_MAX = 20;
export const TOP_COUNT_PRESETS = [3, 5, 6, 9, 10, 12, 15, 20] as const;

/** Columnas de la cuadrícula del Top según la cantidad de puestos. */
export function topGridColumns(count: number): number {
  const n = Math.max(TOP_COUNT_MIN, Math.min(TOP_COUNT_MAX, Math.floor(count) || 1));
  if (n <= 1) return 1;
  if (n <= 4) return 2;
  if (n <= 9) return 3;
  if (n <= 16) return 4;
  return 5;
}

const WIDTH = 1080;

/**
 * Texto legible (claro u oscuro) sobre un color de fondo hex.
 * Usa la luminancia relativa de WCAG: el punto de corte 0.179 es donde el
 * contraste con blanco y con negro se iguala. Se comparte con la UI para que
 * la fila del editor y el PNG exportado usen el mismo color de texto.
 */
export function readableTextColor(hex: string): string {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return "#0b0a13";
  const value = parseInt(match[1], 16);
  const channels = [(value >> 16) & 255, (value >> 8) & 255, value & 255].map(
    (channel) => {
      const s = channel / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    },
  );
  const luminance =
    0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  return luminance > 0.179 ? "#0b0a13" : "#ffffff";
}
const HEIGHT: Record<ExportFormat, number> = { square: 1080, story: 1920 };

const COLORS = {
  bgTop: "#100e1a",
  bgBottom: "#06050b",
  accent: "#ff7a45",
  accentSoft: "#ff9560",
  text: "#f5f3ff",
  muted: "rgba(245, 243, 255, 0.55)",
  panel: "rgba(255, 255, 255, 0.045)",
  panelBorder: "rgba(255, 255, 255, 0.09)",
  slot: "rgba(255, 255, 255, 0.06)",
  slotBorder: "rgba(255, 255, 255, 0.12)",
  watermark: "rgba(245, 243, 255, 0.45)",
};

const DISPLAY_FONT = `800 %spx "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif`;
const BODY_FONT = `600 %spx "Inter", "Segoe UI", system-ui, sans-serif`;

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

// --------------------------------------------------------------------------
// Carga de imágenes (con caché y concurrencia limitada)
// --------------------------------------------------------------------------

const imageCache = new Map<string, Promise<HTMLImageElement | null>>();

const DIRECT_IMAGE_HOSTS = ["s4.anilist.co", "img.anili.st"];

function proxyURL(cover: string): string {
  if (cover.startsWith("/")) return cover;
  return `/api/image-proxy?url=${encodeURIComponent(cover)}`;
}

function isDirectCoverUrl(cover: string): boolean {
  try {
    const url = new URL(cover);
    if (url.protocol !== "https:") return false;
    const host = url.hostname.toLowerCase();
    return DIRECT_IMAGE_HOSTS.some((allowed) => host === allowed || host.endsWith(`.${allowed}`));
  } catch {
    return false;
  }
}

function loadImage(src: string, timeoutMs: number): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";

    let settled = false;
    let timer = 0;
    const finish = (value: HTMLImageElement | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      img.onload = null;
      img.onerror = null;
      resolve(value);
    };

    timer = window.setTimeout(() => finish(null), timeoutMs);
    img.onload = () => finish(img.naturalWidth > 0 ? img : null);
    img.onerror = () => finish(null);
    img.src = src;
  });
}

function loadOne(cover: string): Promise<HTMLImageElement | null> {
  const cached = imageCache.get(cover);
  if (cached) return cached;

  const promise = (async () => {
    // 0) Imágenes locales del usuario (data URL / blob URL): se dibujan directo,
    // sin proxy ni peticiones de red, así el canvas no queda "tainted".
    if (cover.startsWith("data:") || cover.startsWith("blob:")) {
      return loadImage(cover, 8_000);
    }
    // 1) Directo al CDN de AniList (con CORS): ahorra Worker requests.
    if (isDirectCoverUrl(cover)) {
      const direct = await loadImage(cover, 6_000);
      if (direct) return direct;
    }
    // 2) Fallback same-origin: intenta directo y, si falla, backend Go.
    return loadImage(proxyURL(cover), 15_000);
  })();

  imageCache.set(cover, promise);
  return promise;
}

async function loadCovers(covers: Array<string | null | undefined>): Promise<Map<string, HTMLImageElement>> {
  const unique = Array.from(new Set(covers.filter((c): c is string => Boolean(c))));
  const out = new Map<string, HTMLImageElement>();
  const CONCURRENCY = 6;

  for (let i = 0; i < unique.length; i += CONCURRENCY) {
    const batch = unique.slice(i, i + CONCURRENCY);
    const loaded = await Promise.all(batch.map((c) => loadOne(c)));
    batch.forEach((cover, idx) => {
      const img = loaded[idx];
      if (img) out.set(cover, img);
    });
  }

  return out;
}

// --------------------------------------------------------------------------
// Helpers de dibujo
// --------------------------------------------------------------------------

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function fillRounded(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke?: string,
) {
  roundedRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

/** Dibuja la imagen cubriendo el rectángulo (recorte centrado, tipo object-cover). */
function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius = 12,
) {
  ctx.save();
  roundedRect(ctx, x, y, w, h, radius);
  ctx.clip();

  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  ctx.restore();
}

function drawPlaceholder(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  index: number,
) {
  fillRounded(ctx, x, y, w, h, radius, COLORS.slot, COLORS.slotBorder);

  const size = Math.min(w, h) * 0.34;
  ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
  ctx.font = DISPLAY_FONT.replace("%s", String(Math.round(size)));
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(index + 1), x + w / 2, y + h / 2 + size * 0.04);
}

function drawBackground(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const gradient = ctx.createLinearGradient(0, 0, w * 0.6, h);
  gradient.addColorStop(0, COLORS.bgTop);
  gradient.addColorStop(1, COLORS.bgBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.08, -h * 0.05, 0, w * 0.08, -h * 0.05, w * 0.75);
  glow.addColorStop(0, "rgba(255, 122, 69, 0.18)");
  glow.addColorStop(1, "rgba(255, 122, 69, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  const glow2 = ctx.createRadialGradient(w * 0.95, h * 0.02, 0, w * 0.95, h * 0.02, w * 0.7);
  glow2.addColorStop(0, "rgba(139, 92, 246, 0.16)");
  glow2.addColorStop(1, "rgba(139, 92, 246, 0)");
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, w, h);
}

/** Parte el título en líneas que caben en `maxWidth`. */
function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current) lines.push(current);

  if (lines.length === maxLines) {
    const consumed = lines.join(" ").split(/\s+/).length;
    if (consumed < words.length) {
      let last = lines[maxLines - 1];
      while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
        last = last.slice(0, -1);
      }
      lines[maxLines - 1] = `${last.trimEnd()}…`;
    }
  }

  return lines;
}

function drawHeader(
  ctx: CanvasRenderingContext2D,
  title: string,
  w: number,
): number {
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = COLORS.text;
  ctx.font = DISPLAY_FONT.replace("%s", "54");

  const lines = wrapText(ctx, title || "Mi Tier List", w - 140, 2);
  let y = 84;
  for (const line of lines) {
    ctx.fillText(line, w / 2, y);
    y += 64;
  }

  // Línea de acento bajo el título
  const barWidth = 92;
  const barY = y - 24;
  ctx.fillStyle = COLORS.accent;
  roundedRect(ctx, w / 2 - barWidth / 2, barY, barWidth, 6, 3);
  ctx.fill();

  return barY + 6;
}

function drawWatermark(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.font = BODY_FONT.replace("%s", "26");
  ctx.textAlign = "right";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = COLORS.watermark;
  ctx.fillText("Creado en Animwhere", w - 48, h - 44);
}

async function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), "image/png", 1),
  );
  if (!blob) throw new Error("No se pudo generar la imagen");
  return blob;
}

async function waitForFonts() {
  if (typeof document === "undefined") return;
  try {
    await document.fonts.ready;
  } catch {
    // sin FontFaceSet: seguimos con las fuentes del sistema
  }
}

// --------------------------------------------------------------------------
// Tier List
// --------------------------------------------------------------------------

export async function renderTierList(
  state: TierListState,
  format: ExportFormat = "square",
): Promise<Blob> {
  await waitForFonts();

  const width = WIDTH;
  const height = HEIGHT[format];
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas no disponible");

  drawBackground(ctx, width, height);
  const headerBottom = drawHeader(ctx, state.title, width);

  const rows = state.rows.length > 0 ? state.rows : [];
  const coverImages = await loadCovers(
    rows.flatMap((row) => row.items.map((item) => item.cover)),
  );

  const marginX = 48;
  const labelWidth = format === "story" ? 168 : 150;
  const gap = 12;
  const top = headerBottom + 40;
  const bottom = height - 92;
  const availableHeight = Math.max(120, bottom - top);
  const rowGap = 14;
  const rowHeight = Math.max(
    72,
    (availableHeight - rowGap * Math.max(0, rows.length - 1)) / Math.max(1, rows.length),
  );

  rows.forEach((row, rowIndex) => {
    const y = top + rowIndex * (rowHeight + rowGap);
    const coverH = Math.min(rowHeight, format === "story" ? 150 : 132);
    const coverW = coverH * (2 / 3);

    // Panel de la fila
    fillRounded(ctx, marginX, y, width - marginX * 2, rowHeight, 18, COLORS.panel, COLORS.panelBorder);

    // Etiqueta con color
    fillRounded(ctx, marginX + 10, y + 10, labelWidth - 10, rowHeight - 20, 14, row.color);

    const labelSize = Math.min(44, Math.round((rowHeight - 20) * 0.42));
    const labelText = readableTextColor(row.color);
    ctx.fillStyle = labelText;
    ctx.font = DISPLAY_FONT.replace("%s", String(labelSize));
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(row.label.slice(0, 3), marginX + 10 + (labelWidth - 10) / 2, y + rowHeight / 2 - 10);

    let nameSize = 17;
    const name = row.name.slice(0, 24);
    const maxNameWidth = labelWidth - 26;
    ctx.font = BODY_FONT.replace("%s", String(nameSize));
    while (nameSize > 10 && ctx.measureText(name).width > maxNameWidth) {
      nameSize -= 1;
      ctx.font = BODY_FONT.replace("%s", String(nameSize));
    }
    ctx.globalAlpha = 0.78;
    ctx.fillStyle = labelText;
    ctx.fillText(name, marginX + 10 + (labelWidth - 10) / 2, y + rowHeight / 2 + 22);
    ctx.globalAlpha = 1;

    // Portadas
    const coversLeft = marginX + labelWidth + 22;
    const coversRight = width - marginX - 18;
    const coversWidth = coversRight - coversLeft;
    const perRow = Math.max(1, Math.floor((coversWidth + gap) / (coverW + gap)));
    const visible = row.items.slice(0, perRow);
    const coverY = y + (rowHeight - coverH) / 2;

    visible.forEach((item, i) => {
      const x = coversLeft + i * (coverW + gap);
      const img = item.cover ? coverImages.get(item.cover) : undefined;
      if (img) {
        drawCover(ctx, img, x, coverY, coverW, coverH, 12);
      } else {
        drawPlaceholder(ctx, x, coverY, coverW, coverH, 12, i);
      }
    });

    const hidden = row.items.length - visible.length;
    if (hidden > 0) {
      const badgeW = 74;
      const badgeX = coversRight - badgeW;
      fillRounded(ctx, badgeX, coverY + coverH / 2 - 22, badgeW, 44, 22, "rgba(6, 5, 11, 0.82)");
      ctx.fillStyle = COLORS.accentSoft;
      ctx.font = DISPLAY_FONT.replace("%s", "22");
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`+${hidden}`, badgeX + badgeW / 2, coverY + coverH / 2);
    }
  });

  if (rows.length === 0) {
    ctx.fillStyle = COLORS.muted;
    ctx.font = BODY_FONT.replace("%s", "30");
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Tu tier list está vacía", width / 2, height / 2);
  }

  drawWatermark(ctx, width, height);
  return canvasToBlob(canvas);
}

// --------------------------------------------------------------------------
// Top N (cuadrícula adaptable de 1 a 20 puestos)
// --------------------------------------------------------------------------

export async function renderTopN(
  state: TopNState,
  format: ExportFormat = "square",
): Promise<Blob> {
  await waitForFonts();

  const width = WIDTH;
  const height = HEIGHT[format];
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas no disponible");

  drawBackground(ctx, width, height);
  const headerBottom = drawHeader(ctx, state.title, width);

  const count = Math.max(
    TOP_COUNT_MIN,
    Math.min(TOP_COUNT_MAX, state.items.length || 9),
  );
  const items = Array.from({ length: count }, (_, i) => state.items[i] ?? null);
  const coverImages = await loadCovers(items.map((item) => item?.cover));

  const cols = topGridColumns(count);
  const rows = Math.ceil(count / cols);
  const marginX = cols >= 5 ? 40 : 56;
  const gap = cols >= 5 ? 12 : cols === 4 ? 14 : 16;
  const top = headerBottom + 36;
  const bottom = height - 92;
  const availableHeight = Math.max(120, bottom - top);
  const cellW = (width - marginX * 2 - gap * (cols - 1)) / cols;
  // Portadas 2:3, limitadas por la altura disponible para que siempre quepan.
  const maxCellH = Math.max(64, (availableHeight - gap * (rows - 1)) / rows);
  const cellH = Math.min(cellW * 1.5, maxCellH);
  const gridHeight = rows * cellH + (rows - 1) * gap;
  const startY = top + Math.max(0, (availableHeight - gridHeight) / 2);
  const radius = cols >= 5 ? 14 : 20;

  items.forEach((item, index) => {
    const row = Math.floor(index / cols);
    const col = index % cols;
    const rowCount = Math.min(cols, count - row * cols);
    const rowWidth = rowCount * cellW + (rowCount - 1) * gap;
    const rowX = marginX + (width - marginX * 2 - rowWidth) / 2;
    const x = rowX + col * (cellW + gap);
    const y = startY + row * (cellH + gap);

    const img = item?.cover ? coverImages.get(item.cover) : undefined;
    if (img) {
      drawCover(ctx, img, x, y, cellW, cellH, radius);
    } else {
      drawPlaceholder(ctx, x, y, cellW, cellH, radius, index);
    }
  });

  drawWatermark(ctx, width, height);
  return canvasToBlob(canvas);
}

// --------------------------------------------------------------------------
// Descarga
// --------------------------------------------------------------------------

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Dar tiempo al navegador a iniciar la descarga antes de liberar.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function shareBlob(blob: Blob, name: string, text: string): Promise<boolean> {
  const file = new File([blob], name, { type: blob.type || "image/png" });
  const nav = navigator as Navigator & {
    canShare?: (data?: ShareData) => boolean;
    share?: (data: ShareData) => Promise<void>;
  };

  if (!nav.share || !nav.canShare?.({ files: [file] })) return false;

  try {
    await nav.share({ files: [file], text });
    return true;
  } catch {
    return false;
  }
}

export { MAX_IMAGE_BYTES };
