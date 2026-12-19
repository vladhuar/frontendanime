import type { Metadata } from "next";
import Link from "next/link";

import AdWrapperLayout from "@/components/layout/AdWrapperLayout";
import LegalPage from "@/components/legal/LegalPage";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";

const PAGE_PATH = "/cookies";
const TITLE = "Política de Cookies";
const DESCRIPTION =
  "Qué cookies y almacenamiento local usa Animwhere, para qué sirven y cómo aceptar, rechazar o cambiar tu decisión.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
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
    card: "summary",
    title: `${TITLE} | ${SITE_NAME}`,
    description: DESCRIPTION,
  },
  robots: { index: true, follow: true },
};

export default function CookiesPage() {
  return (
    <AdWrapperLayout>
      <LegalPage
        eyebrow="Legal"
        title="Política de Cookies"
        description="Usamos cookies técnicas imprescindibles para que el sitio funcione y, solo si las aceptas, cookies de terceros para mostrar anuncios. Aquí tienes el detalle y cómo cambiar tu decisión."
      >
        <section>
          <h2>1. Qué son las cookies y el almacenamiento local</h2>
          <p>
            Las cookies son pequeños archivos que un sitio guarda en tu navegador. El
            almacenamiento local (<code>localStorage</code>) es un mecanismo similar que guarda
            datos en tu dispositivo sin enviarlos automáticamente al servidor. En ambos casos la
            información pertenece al dominio del sitio y puedes borrarla desde tu navegador.
          </p>
        </section>

        <section>
          <h2>2. Qué usamos actualmente</h2>

          <h3>Técnicas o necesarias (siempre activas)</h3>
          <ul>
            <li>
              <strong>Preferencia de cookies:</strong> guardamos en <code>localStorage</code> la
              clave <code>animwhere-cookie-consent</code> con tu decisión («accepted» o
              «rejected») para no volver a mostrarte el aviso en cada visita.
            </li>
            <li>
              <strong>Sesión del panel de administración:</strong> la cookie{" "}
              <code>animwhere_admin</code> es HttpOnly, solo se usa en <code>/admin</code> y la
              crea el equipo al iniciar sesión. No se instala para visitantes públicos.
            </li>
            <li>
              <strong>Traducción de sinopsis:</strong> si usas el botón de traducir una sinopsis,
              guardamos el resultado en <code>localStorage</code> bajo claves que empiezan por{" "}
              <code>aw:synopsis-es:v1</code>, para no repetir la traducción. El texto nunca se envía
              al backend.
            </li>
          </ul>

          <h3>Publicidad (solo con tu consentimiento)</h3>
          <p>
            Si aceptas las cookies publicitarias, podemos cargar anuncios de:
          </p>
          <ul>
            <li>
              <strong>Google AdSense</strong> (cuando esté configurado): Google puede usar cookies e
              identificadores para mostrar anuncios, limitar su frecuencia, medir su rendimiento y,
              según tu consentimiento, personalizarlos. Más información en{" "}
              <a
                href="https://policies.google.com/technologies/ads?hl=es"
                target="_blank"
                rel="noopener noreferrer"
              >
                Cómo utiliza Google las cookies en publicidad
              </a>{" "}
              y en{" "}
              <a
                href="https://myadcenter.google.com/?hl=es"
                target="_blank"
                rel="noopener noreferrer"
              >
                Mi Centro de Anuncios
              </a>
              .
            </li>
            <li>
              <strong>Otras redes publicitarias configuradas</strong> (por ejemplo, anuncios
              servidos mediante <code>iframe</code> de redes como Adsterra, HilltopAds, A-ADS o
              Monetag): el anuncio incrustado puede usar cookies o identificadores propios según la
              política del proveedor activo. La red concreta se indica en la configuración del
              sitio; si cambia, actualizaremos esta página.
            </li>
          </ul>
          <p>
            Si rechazas las cookies publicitarias, no se carga ningún script ni marco publicitario
            y no se instalan cookies de esas redes. El espacio reservado para anuncios permanece
            vacío o muestra «Publicidad desactivada».
          </p>

          <h3>Analítica</h3>
          <p>
            Actualmente no instalamos herramientas propias de analítica. Si en el futuro
            incorporamos alguna, se indicará en esta política y, cuando corresponda, se solicitará
            tu consentimiento.
          </p>
        </section>

        <section>
          <h2>3. Cómo gestionar tu decisión</h2>
          <ul>
            <li>
              <strong>Aviso de cookies:</strong> al entrar por primera vez puedes pulsar «Aceptar»
              o «Rechazar». Hasta que pulses «Aceptar», los anuncios no se cargan.
            </li>
            <li>
              <strong>Cambiar de opinión:</strong> pulsa «Configurar cookies» en el pie de página
              para reabrir el aviso y cambiar tu decisión en cualquier momento. Si rechazas, los
              anuncios ya cargados se retiran.
            </li>
            <li>
              <strong>Tu navegador:</strong> puedes bloquear o eliminar cookies y datos locales
              desde la configuración de privacidad de Chrome, Firefox, Safari, Edge u otro
              navegador. Si bloqueas todo el almacenamiento, algunas funciones del sitio podrían
              dejar de recordar tus preferencias.
            </li>
            <li>
              <strong>Publicidad personalizada:</strong> también puedes gestionar tus preferencias
              de anuncios de Google en{" "}
              <a
                href="https://myadcenter.google.com/?hl=es"
                target="_blank"
                rel="noopener noreferrer"
              >
                Mi Centro de Anuncios
              </a>{" "}
              o mediante los controles de publicidad de tu dispositivo móvil.
            </li>
          </ul>
        </section>

        <section>
          <h2>4. Consentimiento en el EEE, Reino Unido y Suiza</h2>
          <p>
            Para visitantes del Espacio Económico Europeo, Reino Unido y Suiza, cuando AdSense esté
            activo se utilizará una plataforma de gestión de consentimiento (CMP) certificada por
            Google que permitirá aceptar o rechazar cookies publicitarias y de medición con el
            detalle exigido por la normativa local. Mientras no exista esa CMP, los anuncios de
            esas regiones no deben servirse a través de nuestras ranuras.
          </p>
        </section>

        <section>
          <h2>5. Más información y contacto</h2>
          <p>
            Este documento complementa nuestra <Link href="/privacidad">Política de Privacidad</Link>{" "}
            y los <Link href="/terminos">Términos y Condiciones</Link>. Si tienes dudas sobre las
            cookies o sobre el tratamiento de tus datos, escríbenos a{" "}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </p>
          <p className="legal-note">
            Esta política es una base informativa para el lanzamiento y no constituye asesoría
            legal. Si operas desde una jurisdicción con requisitos específicos de cookies o
            publicidad, conviene revisarla con un profesional.
          </p>
        </section>
      </LegalPage>
    </AdWrapperLayout>
  );
}
