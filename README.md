# Animwhere · frontend

Next.js 16 (App Router) + TypeScript + Tailwind CSS v4.

## Comandos

```bash
npm install
npm run dev         # http://localhost:3000
npm run typecheck   # tsc --noEmit
npm run build       # build de producción
npm run start       # sirve el build en :3000

# Cloudflare Workers (OpenNext)
npm run preview     # build + preview local en workerd
npm run deploy      # build + deploy al Worker (requiere login de wrangler)
npm run upload      # build + sube una versión sin desplegarla
npm run cf-typegen  # regenera cloudflare-env.d.ts con los bindings
```

Para `npm run preview` en local hace falta un `.dev.vars` con
`NEXTJS_ENV=development` (no se versiona; ver `.gitignore`).

## Variables de entorno (`.env.local`)

Parte de `.env.example`. Las variables `NEXT_PUBLIC_*` se incrustan en el bundle
en **tiempo de build**; el resto se lee en el servidor en tiempo de ejecución.

- `API_URL`: URL de la API usada por Server Components y el sitemap
  (`http://localhost:8080` en local).
- `NEXT_PUBLIC_API_URL`: URL pública de la API para búsqueda y reportes desde
  el navegador.
- `NEXT_PUBLIC_SITE_URL`: URL canonical del sitio (metadata, sitemap, robots y
  botones de compartir). Si se omite en el build, se usa
  `https://animwhere.top`. En runtime se puede sobreescribir con `SITE_URL`
  (definida en `wrangler.jsonc` → `vars`).
- `INTERNAL_API_TOKEN`: opcional, debe coincidir con el del backend.
- `NEXT_PUBLIC_TMDB_ENABLED`: opcional (`false` por defecto); solo añade la
  atribución a TMDB en el footer si el backend lo tiene habilitado con licencia.
- `NEXT_PUBLIC_AD_PROVIDER`: `auto` (por defecto), `adsense`, `iframe` o `none`.
  En `auto` se usa AdSense si hay client + slot; si no, el iframe configurado; si
  no hay nada, no se muestra publicidad en producción.
- `NEXT_PUBLIC_ADSENSE_CLIENT`, `NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR`,
  `NEXT_PUBLIC_ADSENSE_SLOT_BANNER`: Google AdSense (opcionales).
- `NEXT_PUBLIC_AD_SIDEBAR_IFRAME_SRC`, `NEXT_PUBLIC_AD_BANNER_IFRAME_SRC`: URL
  `https` de un anuncio servido por iframe (Adsterra, HilltopAds, A-ADS, Monetag,
  etc.). Tamaños: sidebar 160×600 (300×600 desde `2xl`) y banner 320×100.
- `ADS_TXT_LINE`: líneas de `/ads.txt` separadas por `\n` (solo servidor). Si
  está vacío y hay `NEXT_PUBLIC_ADSENSE_CLIENT` válido, se deriva la línea de
  AdSense.
- `NEXT_PUBLIC_CONTACT_EMAIL`: correo público del footer, legales y `/contacto`
  (puede ser un Gmail al lanzamiento). Si falta, se muestra
  `contacto@animwhere.com`.
- `ADMIN_PASSWORD`: contraseña única del panel `/admin`.
- `ADMIN_SESSION_SECRET`: secreto para firmar la cookie de sesión del panel (si
  está vacío se usa `ADMIN_PASSWORD`; en producción conviene uno distinto).
- `ADMIN_API_TOKEN`: debe coincidir con el `ADMIN_API_TOKEN` del backend. Solo lo
  usan Server Components y Server Actions (`X-Admin-Token`); nunca se expone al
  navegador.
- `INDEXNOW_KEY` / `INDEXNOW_KEY_LOCATION` (opcionales, solo servidor): clave
  pública de IndexNow y URL del archivo que la valida. Por defecto se usa la
  clave incluida en `public/9f2c7b41e6a84d3f9b1c5e7a2d4f6b80.txt` (servida en
  `/<clave>.txt`), así que IndexNow funciona sin configurar nada. Si se cambia
  `INDEXNOW_KEY`, hay que publicar el archivo de esa clave en
  `/<INDEXNOW_KEY>.txt` o indicar su URL con `INDEXNOW_KEY_LOCATION`.
- `ISR_WARM_LIMIT` (opcional, solo build): número de fichas más populares que se
  pre-generan en el build con `generateStaticParams` y se suben a la caché ISR
  (R2) antes del deploy. Con `0` (por defecto) todas las fichas se generan bajo
  demanda. Recomendado `250` en producción (máx. 25 000) para que los bots no
  rendericen las URLs más visitadas. Requiere que `API_URL` esté accesible
  durante el build.
- `PERF_LOG` (runtime, temporal): `1` emite líneas `[perf]` con los ms de cada
  bloque de la ficha (fetch, json, derivación, metadata, página) en Cloudflare
  Observability. Ver «Diagnóstico de CPU» en *Notas operativas*.

## Rutas

| Ruta | Tipo | Descripción |
|---|---|---|
| `/` | estática/ISR | Hero, buscador instantáneo con filtros (`CatalogExplorer`) y sección "Cómo funciona" |
| `/donde-ver/[slug]` | ISR (`revalidate = 86400`) | Ficha del anime, disponibilidad confirmada en Latinoamérica, enlaces oficiales globales, sinopsis (`synopsis_es` o fallback), reporte de doblaje, animes relacionados (enlazado interno), JSON-LD `TVSeries` + `BreadcrumbList` + `ItemList`. `robots: noindex, follow` si la ficha no tiene plataformas/enlaces ni sinopsis. La vista se deriva una sola vez por petición (`lib/anime-view.ts`) y los relacionados llegan sin plataformas para no gastar consultas |
| `/crear` | estática | Hub de herramientas de creación |
| `/crear-tierlist` | ISR (`revalidate = 3600`) | Creador de Tier Lists con exportación PNG en canvas nativo |
| `/top-9` | estática | Generador de Top 9 (cuadrícula 3×3) con exportación PNG en canvas nativo y botones para compartir en TikTok, WhatsApp, Facebook, X, Telegram y Reddit |
| `/top-3x3` | redirección 308 | URL antigua de la herramienta; redirige permanentemente a `/top-9` |
| `/noticias` | ISR (`revalidate = 86400`) | Listado de noticias publicadas con JSON-LD `BreadcrumbList` + `ItemList` |
| `/noticias/[slug]` | ISR (`revalidate = 86400`) | Detalle de noticia con Markdown (`react-markdown`), JSON-LD `NewsArticle` + `BreadcrumbList`, enlace al anime relacionado y bloque «Más noticias»; `noindex, follow` si el cuerpo tiene menos de 180 caracteres |
| `/rss.xml` | ruta dinámica con datos cacheados 15 min (`s-maxage=1800`) | Feed RSS 2.0 con las últimas 30 noticias (descubrible por `<link rel="alternate">` y el footer) |
| `/privacidad`, `/cookies`, `/terminos`, `/contacto` | estáticas | Páginas legales y de contacto |
| `/ads.txt` | dinámica | Vendedores autorizados desde `ADS_TXT_LINE` o derivados de AdSense |
| `/admin/login` | dinámica | Acceso con contraseña única; `noindex` |
| `/admin` | dinámica | Cola de reportes comunitarios (aprobar/rechazar) |
| `/admin/animes`, `/admin/animes/[slug]` | dinámicas | Buscador y editor de ficha, `synopsis_es`, disponibilidad LATAM y enlaces globales |
| `/admin/noticias`, `/admin/noticias/nueva`, `/admin/noticias/[id]` | dinámicas | CRUD de noticias |
| `/sitemap.xml` | ISR (`revalidate = 3600`) | Índice de sitemaps (`sitemapindex`) con los tres hijos. Es una constante: no consulta la API (antes descargaba ~50k fichas solo para el `lastmod`) |
| `/sitemap/{core,animes,noticias}.xml` | ruta dinámica con datos cacheados 1h (`s-maxage=900`) | Segmentos (`app/sitemap/[id]/route.ts`): `core` (estáticas, legales y `/noticias`), `animes` (solo fichas con plataformas, enlaces o sinopsis; prioridad según datos y `lastmod` real de la ficha/disponibilidad/enlaces) y `noticias` |
| `/robots.txt` | ISR (revalidación 5m) | `Allow: /`, `Disallow: /api/` y `/admin`, sitemap |
| `/api/image-proxy` | dinámica | Proxy same-origin de portadas de AniList para el canvas; allowlist de hosts y fallback vía `/api/v1/image-proxy` del backend |

El panel `/admin` usa un route group `app/admin/(panel)/layout.tsx` que valida la
cookie HMAC en el servidor (sin middleware). Las mutaciones son Server Actions en
`lib/admin-actions.ts`: validan sesión, llaman al backend con `X-Admin-Token` y
hacen `revalidatePath` de las páginas ISR afectadas para que los cambios se vean
al instante.

## Región LATAM y sinopsis

No hay segmentación por país ni selector: toda la disponibilidad confirmada es
de **Latinoamérica** (`region_code = 'LATAM'`), con un aviso permanente de que
el catálogo puede variar según el país. La URL canónica es única por anime
(`/donde-ver/[slug]`).

La sinopsis se muestra en español desde `synopsis_es` (traducida una vez por el
backend). Si `synopsis_es` aún no existe, se muestra la sinopsis original en
inglés y el botón `SynopsisTranslateButton`, que usa la **Chrome Translator API**
(`window.Translator`, traducción en el dispositivo) y guarda el resultado
únicamente en `localStorage` (clave por slug + hash del texto). Nunca envía la
sinopsis al backend. En navegadores sin Translator API el botón muestra un aviso
y la sinopsis original sigue visible.

Los reportes de doblaje/plataforma no envían país: el backend asigna LATAM.

## Publicidad y consentimiento

- `components/layout/AdWrapperLayout.tsx` envuelve el contenido de todas las
  páginas públicas: layout de 3 columnas desde `xl` (sidebars sticky
  `w-[160px] 2xl:w-[300px]` con `top-20`, centro `flex-1 max-w-5xl`) y un único
  banner 320×100 debajo del contenido por debajo de `xl`. En producción, si no
  hay anuncios configurados, no se reservan columnas vacías.
- `components/ads/AdSlot.tsx` reserva el tamaño exacto con
  `width/height` + `min-width/min-height` (cero CLS), muestra un placeholder con
  dimensiones en desarrollo y carga el anuncio de forma diferida con
  `IntersectionObserver`. En producción no renderiza nada sin proveedor.
- `components/consent/CookieConsent.tsx` guarda la decisión en
  `localStorage` (`animwhere-cookie-consent`) y los anuncios no se cargan hasta
  pulsar «Aceptar». El footer incluye «Configurar cookies» para cambiar la
  decisión. `AdSenseScript` solo inyecta `adsbygoogle.js` tras el
  consentimiento y cuando el proveedor activo es AdSense.
- Los `AdSlot` viven fuera del árbol de `TierListBuilder` y `Top9Builder`; el
  PNG se exporta en canvas nativo (`lib/creator-canvas.ts`), nunca capturando el
  DOM, así que la imagen sale sin anuncios.
- `components/share/ShareButtons.tsx` genera enlaces oficiales de compartir
  (WhatsApp, Facebook, X, Telegram, Reddit): en TikTok, que no permite publicar
  desde la web, copia al portapapeles un pie de foto con enlace y hashtags.
- Páginas legales: `/privacidad`, `/cookies`, `/terminos` y `/contacto`, con
  enlaces en el footer, el aviso de cookies y el sitemap.

## Despliegue en Cloudflare Workers

El frontend corre en **Cloudflare Workers** (no Pages) mediante
`@opennextjs/cloudflare`. La API Go vive en **Northflank** y la base de datos en
**Neon**.

| Pieza | Recurso | Binding |
|---|---|---|
| Caché ISR (HTML y datos) | Bucket R2 `animwhere-isr` | `NEXT_INC_CACHE_R2_BUCKET` |
| Tag cache (`revalidatePath` del admin) | Base D1 `animwhere-tags` | `NEXT_TAG_CACHE_D1` |
| Cola de revalidación ISR | Durable Object `DOQueueHandler` | `NEXT_CACHE_DO_QUEUE` |
| Assets estáticos | Workers Static Assets | `ASSETS` |

La configuración está en `wrangler.jsonc` y `open-next.config.ts`; los assets de
`/_next/static/*` se sirven con caché inmutable gracias a `public/_headers`.

### Alta inicial (una vez)

1. **R2**: crear el bucket `animwhere-isr`.
2. **D1**: crear la base `animwhere-tags` y ejecutar en su consola SQL:

   ```sql
   CREATE TABLE IF NOT EXISTS revalidations (
     tag TEXT NOT NULL,
     revalidatedAt INTEGER NOT NULL,
     stale INTEGER,
     expire INTEGER DEFAULT NULL,
     UNIQUE(tag) ON CONFLICT REPLACE
   );
   ```

   > Importante: `UNIQUE(tag) ON CONFLICT REPLACE` es obligatorio. El tag cache
   > de OpenNext hace `INSERT` sin `ON CONFLICT`; con `tag TEXT PRIMARY KEY` a
   > secas, el segundo `revalidatePath` sobre un tag existente falla y bloquea
   > toda la revalidación del lote. Si la tabla ya existía con el esquema viejo:
   >
   > ```sql
   > DROP TABLE revalidations;
   > CREATE TABLE revalidations (
   >   tag TEXT NOT NULL,
   >   revalidatedAt INTEGER NOT NULL,
   >   stale INTEGER,
   >   expire INTEGER DEFAULT NULL,
   >   UNIQUE(tag) ON CONFLICT REPLACE
   > );
   > ```

3. Copiar el UUID de la base D1 y pegarlo en `wrangler.jsonc`
   (`d1_databases[0].database_id`, ahora es un placeholder de ceros).
4. **API en Northflank**: crear el servicio desde el repo del backend
   (`Dockerfile` en la raíz, puerto `8080`, health check `GET /api/v1/health`) y
   anotar su URL pública `https://<api>.code.run`. Variables del servicio:
   `APP_ENV=production`, `DATABASE_URL` (pooler de Neon),
   `DB_MAX_CONNS=5`, `DB_MIN_CONNS=0`, `DB_MAX_CONN_IDLE_TIME=2m`,
   `DB_STATEMENT_CACHE_CAPACITY=-1`,
   `TRUSTED_PROXIES=0.0.0.0/0`, `REPORT_IP_SALT`, `INTERNAL_API_TOKEN`,
   `ADMIN_API_TOKEN` y `CORS_ORIGINS` con la URL del Worker.
5. **Worker**: en el panel de Cloudflare, *Workers & Pages → Create → Workers
   Builds*, conectar el repo de GitHub de este frontend con:
   - Root directory: `/` (la raíz de este repo)
   - Build command: `npx opennextjs-cloudflare build`
   - Deploy command: `npx opennextjs-cloudflare deploy`

### Variables del Worker

**Build** (afectan al bundle; si cambian hay que rebuild/redeploy):

```
NODE_VERSION=22
NEXTJS_ENV=production
NEXT_PUBLIC_SITE_URL=https://animwhere.top
NEXT_PUBLIC_API_URL=https://<api>.code.run
NEXT_PUBLIC_CONTACT_EMAIL=<tu-correo>
NEXT_PUBLIC_AD_PROVIDER=none
API_URL=https://<api>.code.run
INTERNAL_API_TOKEN=<mismo que el backend>
ISR_WARM_LIMIT=250
```

**Runtime** (Variables and Secrets del Worker; no requieren rebuild pero sí
redeploy/restart):

```
API_URL=https://<api>.code.run
INTERNAL_API_TOKEN=<mismo que el backend>
ADMIN_API_TOKEN=<mismo que el backend>
ADMIN_PASSWORD=<contraseña del panel /admin>
ADMIN_SESSION_SECRET=<secreto aleatorio largo>
ADS_TXT_LINE=<opcional; vacío al lanzar sin anuncios>
PERF_LOG=0
```

`INTERNAL_API_TOKEN` y `ADMIN_API_TOKEN` deben coincidir con los del backend.
Si no coinciden, el admin muestra «Token de administración inválido» y el
fallback de `/api/image-proxy` responde 502. Los secretos `ADMIN_*` nunca llevan
prefijo `NEXT_PUBLIC_`.

`SITE_URL` se define en `wrangler.jsonc` → `vars` (no es secreta) y se lee en
runtime; debe coincidir con `NEXT_PUBLIC_SITE_URL`.

### Notas operativas

- **Plan Free de Workers**: 100 000 requests/día y 10 ms de CPU por request. Si
  aparece el error `1102` (*Worker exceeded resource limits*), subir a Workers
  Paid ($5/mes); el tamaño del bundle no es problema (~6 MB de 64 MiB).
- **Caché de borde (imprescindible en el plan Free)**: añadir una **Cache Rule**
  en Cloudflare para `animwhere.top/donde-ver/*` y `animwhere.top/noticias/*`
  con *Eligible for cache*, Edge TTL de 30 min, *Serve stale* activado y la
  clave de caché solo por URL (ignorar cookies). Así las visitas repetidas y los
  bots se sirven desde el borde **sin invocar el Worker** (0 ms de CPU). Activar
  también *Tiered Cache* para subir el *hit ratio*. Verificación:
  `curl -sI https://animwhere.top/donde-ver/one-piece` debe mostrar
  `cf-cache-status: HIT` (hoy llega vacío, señal de que la regla no existe y
  todas las peticiones entran al Worker). No sobreescribir `Cache-Control` en
  `next.config`: OpenNext ya emite `s-maxage` con el TTL restante del ISR y
  forzarlo a un valor fijo serviría HTML caducado tras un `revalidatePath`.
- **ISR**: la home revalida cada 5 minutos; `/crear-tierlist` cada hora;
  `/donde-ver/[slug]` y `/noticias*` cada 24 horas (el admin fuerza
  `revalidatePath` al guardar); `/robots.txt` cada 5 minutos; `/sitemap.xml`
  cada hora (es una constante sin llamadas a la API) y sus segmentos
  (`/sitemap/core.xml`, `/sitemap/animes.xml`, `/sitemap/noticias.xml`) se
  generan al vuelo con los datos de la API cacheados 1 hora; `/rss.xml` se genera
  al vuelo con las noticias cacheadas 15 minutos. La caché ISR usa R2 con una
  capa en la Cache API del PoP (`withRegionalCache`, modo `short-lived` de 60 s).
  Las revalidaciones por tiempo se encolan en el Durable Object; los
  `revalidatePath` del admin se registran en D1.
- **Fichas pre-generadas**: con `ISR_WARM_LIMIT=250`, `opennextjs-cloudflare
  deploy` sube a R2 las 250 fichas más populares antes del deploy
  (`populateCache`), de modo que los primeros crawlers no pagan un render. El
  resto sigue siendo ISR bajo demanda. Orientación: `1000` añade ~3-5 min de
  build (~100 MB en R2); `5000` ~15-20 min (~500 MB); el catálogo completo
  (~20 900) probablemente excede el timeout de Workers Builds.
- **Diagnóstico de CPU**: poner `PERF_LOG=1` en `wrangler.jsonc` → `vars` (o en
  las variables de runtime del Worker) y redeployar. En *Observability → Logs*,
  filtrar `[perf]`: cada línea es `api.fetch`, `api.json`, `view.data`,
  `view.derive`, `metadata.view` o `page.view` con su duración en ms. Como
  `generateMetadata` y la página comparten `getAnimeView` (memoizado con
  `cache()`): `view.data` solo es distinto de 0 en la primera llamada, y
  `metadata.view`/`page.view` incluyen la espera de la misma promesa cuando
  corren en paralelo. `api.fetch` es tiempo de red (no CPU). Si la
  invocación muere por CPU se pierden las líneas posteriores al último log.
  Para un perfil por función, `npx wrangler dev` + DevTools CPU profiler.
  Recordar volver a `PERF_LOG=0` al terminar.
- **IndexNow**: al guardar/eliminar una noticia o actualizar una ficha desde el
  admin se notifica `https://api.indexnow.org/indexnow` con la URL afectada y
  `/noticias` o `/` (sin bloquear el guardado más de 4 s; un fallo solo se
  registra en consola). La clave pública vive en `public/<clave>.txt`.
- **Publicidad**: al lanzar sin proveedor se usa `NEXT_PUBLIC_AD_PROVIDER=none`.
  Para activar AdSense o un iframe externo, cambiar las `NEXT_PUBLIC_*` de build
  y redeployar (y rellenar `ADS_TXT_LINE`).
- **Antes del primer deploy** la API debe estar accesible: el prerender de la
  home llama a `/api/v1/animes/popular` (si falla, devuelve `[]` y no rompe el
  build).
