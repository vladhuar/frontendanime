import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
import doQueue from "@opennextjs/cloudflare/overrides/queue/do-queue";
import d1NextTagCache from "@opennextjs/cloudflare/overrides/tag-cache/d1-next-tag-cache";

/**
 * Configuración de OpenNext para Cloudflare Workers.
 *
 * - incrementalCache (R2): guarda el HTML y los datos ISR de las páginas con
 *   `revalidate` (binding NEXT_INC_CACHE_R2_BUCKET).
 * - queue (Durable Object): ejecuta las revalidaciones por tiempo (revalidate
 *   = 300/3600) en segundo plano (binding NEXT_CACHE_DO_QUEUE).
 * - tagCache (D1): permite que `revalidatePath` del panel /admin invalide al
 *   instante las páginas afectadas (binding NEXT_TAG_CACHE_D1).
 *
 * No se activa `enableCacheInterception`: la purga de caché de Cloudflare solo
 * funciona con una zona propia (dominio personalizado) y, sin ella, podría
 * servirse contenido obsoleto después de un revalidatePath.
 */
export default defineCloudflareConfig({
  incrementalCache: r2IncrementalCache,
  queue: doQueue,
  tagCache: d1NextTagCache,
});
