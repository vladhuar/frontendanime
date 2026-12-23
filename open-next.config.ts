import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
import { withRegionalCache } from "@opennextjs/cloudflare/overrides/incremental-cache/regional-cache";
import doQueue from "@opennextjs/cloudflare/overrides/queue/do-queue";
import d1NextTagCache from "@opennextjs/cloudflare/overrides/tag-cache/d1-next-tag-cache";

/**
 * Configuración de OpenNext para Cloudflare Workers.
 *
 * - incrementalCache (R2 + Cache API): guarda el HTML y los datos ISR de las
 *   páginas con `revalidate` (binding NEXT_INC_CACHE_R2_BUCKET).
 *   `withRegionalCache` añade una capa en la Cache API del PoP para que un HIT
 *   no tenga que ir a R2. Se usa `short-lived` (60 s) porque NO hay purga de
 *   CDN configurada: así ningún PoP puede servir contenido viejo más de un
 *   minuto después de un `revalidatePath`.
 * - queue (Durable Object): ejecuta las revalidaciones por tiempo en segundo
 *   plano (binding NEXT_CACHE_DO_QUEUE).
 * - tagCache (D1): permite que `revalidatePath` del panel /admin invalide al
 *   instante las páginas afectadas (binding NEXT_TAG_CACHE_D1).
 *
 * `enableCacheInterception` sigue desactivado: exige purga de caché del CDN
 * (CACHE_PURGE_ZONE_ID + CACHE_PURGE_API_TOKEN) para no servir HTML obsoleto
 * tras un revalidatePath. Si se añaden esas credenciales, se puede activar
 * junto con `withRegionalCache(..., { mode: "long-lived" })` y `cachePurge`.
 */
export default defineCloudflareConfig({
  incrementalCache: withRegionalCache(r2IncrementalCache, { mode: "short-lived" }),
  queue: doQueue,
  tagCache: d1NextTagCache,
});
