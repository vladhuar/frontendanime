import type { Metadata } from "next";
import Link from "next/link";

import Top9Builder from "@/components/creator/Top9Builder";
import {
  ArrowRightIcon,
  CheckIcon,
  GridIcon,
  LayersIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "@/components/icons";
import AdWrapperLayout from "@/components/layout/AdWrapperLayout";
import ShareButtons from "@/components/share/ShareButtons";
import { SITE_NAME, getSiteUrl } from "@/lib/site";

const PAGE_PATH = "/top-9";
const TITLE = "Generador de Top 9 de Anime Online Gratis";
const DESCRIPTION =
  "Crea tu Top 9, Top 5 o Top 10 de anime gratis: elige portadas o sube tus imágenes, descarga el PNG en 1:1 o 9:16 y compártelo en redes.";
const FULL_DESCRIPTION =
  "Crea tu Top 9 de anime online gratis con Animwhere: elige tus animes favoritos en una cuadrícula 3×3 con portadas reales, o cambia a Top 5, Top 10 o hasta 20 puestos y sube tus propias imágenes de anime, películas o juegos. Personaliza el título y descarga la imagen en 1:1 (1080×1080) o 9:16 (1080×1920) lista para compartir en TikTok, WhatsApp, Facebook, X, Telegram y Reddit. Sin registro, sin anuncios dentro de la imagen y todo en tu navegador.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "generador de top 9 anime",
    "top 9 anime",
    "top 9 animes",
    "top 5 anime",
    "top 10 anime",
    "mis 9 animes favoritos",
    "cuadrícula 3x3 anime",
    "top 3x3 anime",
    "plantilla top 9 anime",
    "ranking top 9 anime",
    "top 9 anime online",
    "top anime con imágenes propias",
    "compartir top 9 anime en tiktok",
    "top 9 anime whatsapp",
    "top 9 anime facebook",
  ],
  alternates: { canonical: PAGE_PATH },
  openGraph: {
    type: "website",
    locale: "es_LA",
    url: PAGE_PATH,
    siteName: SITE_NAME,
    title: `${TITLE} | ${SITE_NAME}`,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: `${TITLE} | ${SITE_NAME}`,
    description: DESCRIPTION,
  },
  robots: { index: true, follow: true },
};

const BENEFITS = [
  "100% gratis y sin registro",
  "Top de 1 a 20 puestos: 5, 9, 10…",
  "Portadas del catálogo o tus propias imágenes",
  "Exporta en 1:1 o 9:16",
  "Se guarda en tu dispositivo",
];

const STEPS = [
  {
    title: "Elige cuántos puestos quieres.",
    text: "Empieza con el Top 9 clásico o cambia a Top 5, Top 10, Top 15, Top 20 o cualquier cantidad entre 1 y 20. La cuadrícula se adapta automáticamente.",
  },
  {
    title: "Ponle título.",
    text: "Escribe algo como «Mis 9 Animes Favoritos de la Historia» o «Top 10 Películas 2026».",
  },
  {
    title: "Llena los puestos.",
    text: "Toca una casilla vacía, busca tu anime por título en español, inglés o romaji, o abre la pestaña «Imagen propia» para subir una portada desde tu dispositivo y escribir el título que quieras: anime, película, serie, juego o personaje.",
  },
  {
    title: "Cambia lo que quieras.",
    text: "Toca una portada para reemplazarla o la × para dejar el puesto libre. No se repiten títulos en el mismo ranking. Tus cambios se guardan automáticamente en este dispositivo.",
  },
  {
    title: "Descarga tu imagen.",
    text: "Elige 1:1 o 9:16 y pulsa «Descargar Imagen». Se genera un PNG en tu navegador con la marca de agua de Animwhere y sin anuncios dentro.",
  },
  {
    title: "Compártela en tus redes.",
    text: "Usa los botones de compartir de esta página para enviar el enlace con su descripción o copia el texto listo para TikTok, y sube tu imagen descargada.",
  },
];

const SHARE_TIPS = [
  {
    platform: "TikTok",
    text: "Descarga tu Top 9 en formato 9:16 (1080×1920), publícalo como historia o video y pega el texto que copia el botón «Copiar texto para TikTok» con el enlace y los hashtags. TikTok no permite publicar imágenes automáticamente desde la web.",
  },
  {
    platform: "WhatsApp",
    text: "Pulsa «WhatsApp» para enviar el enlace con su descripción a chats, grupos o estados, o comparte directamente la imagen descargada.",
  },
  {
    platform: "Facebook",
    text: "Pulsa «Facebook» para publicar el enlace en tu muro, grupos de anime o historias; la vista previa muestra el título y la descripción de la herramienta.",
  },
  {
    platform: "X, Telegram y Reddit",
    text: "Compártelo en comunidades de anime con sus botones correspondientes o copia el enlace con «Copiar enlace».",
  },
];

const FAQS = [
  {
    q: "¿Qué es un Top 9 de anime?",
    a: "Es una cuadrícula de 3×3 con tus 9 animes favoritos, también conocida como Top 3x3. Es un formato muy popular en redes para compartir rankings personales de forma visual. En Animwhere también puedes cambiar la cantidad y hacer un Top 5, Top 10, Top 15 o Top 20.",
  },
  {
    q: "¿Puedo agregar animes que no aparecen o subir mis propias imágenes?",
    a: "Sí. En el buscador abre la pestaña «Imagen propia», escribe el título que quieras y elige una imagen desde tu dispositivo. Sirve para animes que no están en el catálogo, próximos estrenos, películas, series, juegos o lo que quieras. La imagen se procesa y guarda solo en tu dispositivo, nunca se sube a un servidor.",
  },
  {
    q: "¿Cómo agrego animes a mi Top 9?",
    a: "Toca una casilla vacía, escribe el nombre del anime en la pestaña «Catálogo de anime» y selecciónalo. También puedes usar la pestaña «Imagen propia». Toca una portada para reemplazarla o la × para quitarla.",
  },
  {
    q: "¿Puedo cambiar el título, la cantidad de puestos y el formato de la imagen?",
    a: "Sí. Edita el título (por ejemplo, «Mis 9 Animes Favoritos de la Historia»), elige entre 1 y 20 puestos (con accesos rápidos a 3, 5, 6, 9, 10, 12, 15 y 20) y selecciona 1:1 (1080×1080) para publicaciones o 9:16 (1080×1920) para historias y TikTok antes de descargar el PNG.",
  },
  {
    q: "¿Cómo comparto mi Top 9 en WhatsApp y Facebook?",
    a: "Pulsa los botones de WhatsApp o Facebook de esta página para compartir el enlace con su descripción, o descarga tu imagen y súbela como estado o publicación.",
  },
  {
    q: "¿Cómo comparto mi Top 9 en TikTok?",
    a: "Elige el formato 9:16, pulsa «Descargar Imagen» y usa «Copiar texto para TikTok» para copiar el pie de foto con enlace y hashtags. Después sube la imagen a TikTok y pega el texto al publicar.",
  },
  {
    q: "¿Necesito registrarme o instalar algo? ¿Dónde se guardan mis datos?",
    a: "No necesitas registrarte ni instalar nada. La imagen se genera directamente en tu navegador con canvas nativo y tu ranking (incluidas las imágenes que subas) se guarda solo en este dispositivo mediante almacenamiento local del navegador. No se envía nada a nuestros servidores y desaparece si borras los datos del sitio.",
  },
];

function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export default function Top9Page() {
  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}${PAGE_PATH}`;

  const appLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Generador de Top 9 de Anime",
    alternateName: "Generador de Top 3x3 de Anime",
    url: pageUrl,
    description: FULL_DESCRIPTION,
    applicationCategory: "EntertainmentApplication",
    operatingSystem: "Web",
    browserRequirements: "Requiere JavaScript",
    inLanguage: "es",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    featureList: [
      "Top de 1 a 20 puestos (Top 5, Top 9, Top 10, Top 20…)",
      "Búsqueda de anime en catálogo o imágenes propias desde el dispositivo",
      "Exportación PNG en 1:1 y 9:16",
      "Guardado automático local en el navegador",
      "Compartir en TikTok, WhatsApp, Facebook, X, Telegram y Reddit",
    ],
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: siteUrl },
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: siteUrl },
      { "@type": "ListItem", position: 2, name: TITLE, item: pageUrl },
    ],
  };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  const howToLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "Cómo hacer un Top de anime (Top 9, Top 5, Top 10 o hasta 20)",
    description:
      "Arma un ranking con tus animes favoritos o tus propias imágenes, elige la cantidad de puestos y descarga la imagen lista para compartir en TikTok, WhatsApp y Facebook.",
    inLanguage: "es",
    totalTime: "PT3M",
    step: STEPS.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.title,
      text: step.text,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(appLd) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbLd) }}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(howToLd) }} />

      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -left-28 -top-28 h-80 w-80 rounded-full bg-grape-600/20 blur-3xl" />
          <div className="absolute -right-24 top-0 h-80 w-80 rounded-full bg-brand-500/20 blur-3xl" />
        </div>

        <div className="relative mx-auto w-full max-w-7xl px-4 pb-10 pt-8 sm:px-6 sm:pb-12 sm:pt-12">
          <nav aria-label="Migas de pan" className="flex items-center gap-2 text-xs text-white/45">
            <Link href="/" className="transition-colors hover:text-white">
              Inicio
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white/60">Generador de Top 9</span>
          </nav>

          <div className="mt-6 max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-400/25 bg-brand-500/10 px-3.5 py-1.5 text-xs font-semibold text-brand-200">
              <SparklesIcon className="h-3.5 w-3.5" />
              Herramienta gratis · Sin registro
            </span>

            <h1 className="mt-4 text-balance font-display text-3xl font-extrabold leading-[1.07] tracking-tight text-white sm:text-4xl lg:text-5xl">
              Generador de <span className="text-gradient">Top 9 de Anime</span> Online
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/60 sm:text-base">
              Arma tu <strong className="font-semibold text-white/80">Top 9 de anime</strong> o el
              ranking que quieras (de <strong className="font-semibold text-white/80">1 a 20 puestos</strong>):
              elige tus favoritos del catálogo o{" "}
              <strong className="font-semibold text-white/80">sube tus propias imágenes</strong>,
              cambia el título, descarga la imagen en{" "}
              <strong className="font-semibold text-white/80">1:1</strong> o{" "}
              <strong className="font-semibold text-white/80">9:16</strong> y compártela en{" "}
              <strong className="font-semibold text-white/80">TikTok, WhatsApp y Facebook</strong>.
              Gratis, desde el navegador y guardado solo en tu dispositivo.
            </p>

            <ul className="mt-5 flex flex-wrap gap-2">
              {BENEFITS.map((benefit) => (
                <li
                  key={benefit}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-white/65"
                >
                  <CheckIcon className="h-3.5 w-3.5 text-brand-300" />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <AdWrapperLayout>
        <div className="w-full py-8 sm:py-10">
          <div className="mx-auto w-full max-w-5xl">
            {/* Salvaguarda: ningún AdSlot vive dentro de Top9Builder ni de su canvas de exportación. */}
            <Top9Builder />

            {/* Compartir en redes */}
            <section
              aria-labelledby="compartir-top-9"
              className="surface mt-6 rounded-3xl border-brand-400/15 bg-gradient-to-br from-brand-500/[0.07] via-transparent to-grape-600/[0.09] p-5 sm:p-6"
            >
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-brand-300">
                Comparte tu ranking
              </p>
              <h2
                id="compartir-top-9"
                className="mt-1.5 font-display text-xl font-extrabold tracking-tight text-white sm:text-2xl"
              >
                Comparte tu Top en TikTok, WhatsApp y Facebook
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/55">
                Reta a tus amigos a armar su propio Top 9 (o Top 5, Top 10…): comparte esta página
                con un texto listo y su descripción, o descarga tu imagen y publícala en tus redes.
              </p>
              <ShareButtons
                className="mt-4"
                url={pageUrl}
                title={`${TITLE} | ${SITE_NAME}`}
                text="¿Te animas a hacer tu propio Top 9 de anime? Elige tus 9 animes favoritos, descarga la imagen en 1:1 o 9:16 y compártela. Es gratis y sin registro:"
                hashtags="#anime #top9 #Top9Anime #Animwhere"
              />
              <p className="mt-3 text-xs leading-relaxed text-white/40">
                TikTok no permite publicar imágenes desde la web: descarga tu Top 9 en 9:16, pulsa
                «Copiar texto para TikTok» y pega el pie de foto con el enlace y los hashtags al
                publicarlo.
              </p>
            </section>

            {/* Contenido SEO */}
            <section className="mt-12 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
              <div className="space-y-6">
                <div className="surface rounded-3xl p-5 sm:p-6">
                  <span className="grid h-10 w-10 place-items-center rounded-xl border border-grape-400/25 bg-grape-500/10 text-grape-300">
                    <GridIcon className="h-5 w-5" />
                  </span>
                  <h2 className="mt-3 font-display text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                    Cómo hacer tu Top 9 de animes (o el Top que quieras)
                  </h2>
                  <ol className="mt-4 space-y-3 text-sm leading-relaxed text-white/60">
                    {STEPS.map((step, index) => (
                      <li key={step.title}>
                        <strong className="font-bold text-white">
                          {index + 1}. {step.title}
                        </strong>{" "}
                        {step.text}
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="surface rounded-3xl p-5 sm:p-6">
                  <h2 className="font-display text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                    ¿Qué es un Top 9 de anime?
                  </h2>
                  <div className="mt-3 space-y-3 text-sm leading-relaxed text-white/60">
                    <p>
                      Un <strong className="font-semibold text-white/80">Top 9 de anime</strong> es
                      un ranking visual con tus nueve series o películas favoritas colocadas en una
                      cuadrícula de 3×3. También se le llama{" "}
                      <strong className="font-semibold text-white/80">Top 3x3</strong> por la forma
                      de la plantilla, y es uno de los formatos más compartidos en TikTok,
                      Instagram, WhatsApp y Facebook.
                    </p>
                    <p>
                      En Animwhere puedes armarlo con portadas reales del catálogo de AniList o
                      con <strong className="font-semibold text-white/80">imágenes propias</strong>{" "}
                      para animes que no estén, películas, series o juegos. Cambia la cantidad de
                      puestos (de 1 a 20), personaliza el título y descarga la imagen en{" "}
                      <strong className="font-semibold text-white/80">1:1</strong> para
                      publicaciones o <strong className="font-semibold text-white/80">9:16</strong>{" "}
                      para historias y videos cortos. Todo ocurre en tu navegador, sin cuentas ni
                      anuncios dentro de la imagen, y tu ranking se guarda en tu dispositivo.
                    </p>
                  </div>
                </div>

                <div className="surface rounded-3xl p-5 sm:p-6">
                  <h2 className="font-display text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                    Cómo compartir tu Top en TikTok, WhatsApp y Facebook
                  </h2>
                  <ul className="mt-4 space-y-3 text-sm leading-relaxed text-white/60">
                    {SHARE_TIPS.map((tip) => (
                      <li key={tip.platform}>
                        <strong className="font-bold text-white">{tip.platform}:</strong> {tip.text}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="space-y-4">
                <div className="surface rounded-3xl p-5 sm:p-6">
                  <h2 className="font-display text-lg font-extrabold tracking-tight text-white">
                    Preguntas frecuentes
                  </h2>
                  <dl className="mt-4 space-y-4">
                    {FAQS.map((item) => (
                      <div key={item.q}>
                        <dt className="text-sm font-bold text-white">{item.q}</dt>
                        <dd className="mt-1 text-xs leading-relaxed text-white/55 sm:text-sm">
                          {item.a}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <Link
                  href="/crear-tierlist"
                  className="surface group flex items-center gap-4 rounded-3xl border-brand-400/15 bg-gradient-to-r from-brand-500/[0.08] via-transparent to-grape-600/[0.08] p-5 transition hover:border-brand-400/40"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-brand-400/25 bg-brand-500/10 text-brand-300">
                    <LayersIcon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-sm font-bold text-white">
                      ¿Quieres ordenar más animes?
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-white/50">
                      Prueba el Creador de Tier Lists: filas de S a D editables, banco de animes
                      populares y títulos personalizados con tus propias imágenes.
                    </span>
                  </span>
                  <ArrowRightIcon className="h-4 w-4 shrink-0 text-brand-300 transition group-hover:translate-x-0.5" />
                </Link>

                <Link
                  href="/#explorar"
                  className="surface flex items-center gap-3 rounded-2xl p-4 text-xs font-semibold text-white/60 transition hover:border-white/20 hover:text-white"
                >
                  <ShieldCheckIcon className="h-4 w-4 shrink-0 text-brand-300" />
                  ¿Buscas dónde ver anime legal en Latinoamérica? Explora el catálogo de Animwhere.
                </Link>
              </div>
            </section>
          </div>
        </div>
      </AdWrapperLayout>
    </>
  );
}
