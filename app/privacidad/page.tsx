import type { Metadata } from "next";
import Link from "next/link";

import AdWrapperLayout from "@/components/layout/AdWrapperLayout";
import LegalPage from "@/components/legal/LegalPage";
import { CONTACT_EMAIL, SITE_NAME, getSiteUrl } from "@/lib/site";

const PAGE_PATH = "/privacidad";
const TITLE = "Política de Privacidad";
const DESCRIPTION =
  "Cómo Animwhere trata tus datos personales: reportes comunitarios, cookies, publicidad, conservación y tus derechos.";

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

export default function PrivacidadPage() {
  return (
    <AdWrapperLayout>
      <LegalPage
        eyebrow="Legal"
        title="Política de Privacidad"
        description={`En ${SITE_NAME} nos importa que sepas qué datos tratamos y para qué. Esta política explica cómo funcionan el catálogo, los reportes comunitarios, las noticias, las herramientas y la publicidad.`}
      >
        <section>
          <h2>1. Responsable del sitio</h2>
          <p>
            {SITE_NAME} ({getSiteUrl()}) es un sitio informativo sobre la disponibilidad legal de
            anime en Latinoamérica. Para cualquier consulta sobre esta política o sobre tus datos
            personales puedes escribirnos a{" "}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </p>
          <p>
            Este sitio no requiere registro ni cuentas de usuario. No pedimos nombres, contraseñas
            ni datos de pago a los visitantes.
          </p>
        </section>

        <section>
          <h2>2. Datos que podemos tratar</h2>
          <h3>Datos técnicos de navegación</h3>
          <p>
            Como cualquier sitio web, el proveedor de alojamiento y la red de distribución de
            contenido (CDN) pueden registrar datos técnicos como dirección IP, agente de usuario,
            fecha y hora, página solicitada y código de respuesta. Los usamos para servir el sitio,
            mantener la seguridad, diagnosticar errores y limitar abusos o envíos masivos a la API.
          </p>

          <h3>Reportes comunitarios</h3>
          <p>
            Cuando envías un reporte de doblaje o de plataforma desde la ficha de un anime, se
            guardan los datos que completas: anime, plataforma, si tiene subtítulos o doblaje
            latino, episodios doblados, enlace y comentario opcional. La región se asigna
            automáticamente como <strong>LATAM</strong> y no se te pide tu país. No incluyas datos
            personales tuyos ni de terceros en los comentarios. Los reportes pasan por revisión
            antes de publicarse y, si se aprueban, pueden mostrarse públicamente en la ficha del
            anime.
          </p>

          <h3>Preferencias guardadas en tu dispositivo</h3>
          <p>
            Guardamos en el almacenamiento local de tu navegador (<code>localStorage</code>) tu
            decisión sobre cookies y, si usas la traducción de sinopsis, el texto traducido para no
            repetir la descarga. Esta información se queda en tu dispositivo y no se envía a
            nuestros servidores. Más detalles en la{" "}
            <Link href="/cookies">Política de Cookies</Link>.
          </p>

          <h3>Correo electrónico</h3>
          <p>
            Si nos escribes a {CONTACT_EMAIL}, recibiremos tu dirección de correo y el contenido de
            tu mensaje. Los usamos únicamente para responder tu consulta, reportar un error o
            atender una solicitud legal.
          </p>
        </section>

        <section>
          <h2>3. Finalidades y bases del tratamiento</h2>
          <ul>
            <li>Operar, servir y mantener seguro el sitio y sus herramientas.</li>
            <li>Moderar y publicar los reportes comunitarios aprobados.</li>
            <li>Responder consultas, solicitudes de corrección o reportes legales.</li>
            <li>
              Mostrar anuncios solo si aceptas las cookies publicitarias. Sin tu consentimiento no
              se cargan scripts ni marcos de redes publicitarias.
            </li>
            <li>Cumplir obligaciones legales aplicables y atender requerimientos de autoridades.</li>
          </ul>
          <p>
            La base para tratar los datos técnicos y los reportes es el interés legítimo en operar y
            proteger el servicio y, cuando corresponde, tu consentimiento al enviarlos. La
            publicidad personalizada y las cookies de terceros se basan en tu consentimiento.
            <strong> No vendemos ni alquilamos datos personales.</strong>
          </p>
        </section>

        <section>
          <h2>4. Publicidad y terceros</h2>
          <p>
            Para financiar el sitio podemos mostrar anuncios de Google AdSense u otra red
            configurada (por ejemplo, anuncios servidos mediante <code>iframe</code>). Los anuncios
            se cargan de forma diferida y solo después de que aceptas las cookies publicitarias en
            el aviso de cookies. Los proveedores publicitarios pueden recibir datos técnicos como tu
            IP, tipo de navegador y páginas visitadas, y pueden usar cookies o identificadores
            similares para mostrar, medir y —según tu consentimiento y su configuración—
            personalizar anuncios.
          </p>
          <p>
            Cuando AdSense esté activo, para visitantes del Espacio Económico Europeo, Reino Unido y
            Suiza se utilizará una plataforma de gestión de consentimiento (CMP) certificada por
            Google antes de servir anuncios personalizados. Puedes consultar cómo Google usa los
            datos en{" "}
            <a
              href="https://policies.google.com/technologies/partner-sites?hl=es"
              target="_blank"
              rel="noopener noreferrer"
            >
              su política de socios
            </a>
            . Los proveedores concretos pueden cambiar; mantendremos actualizada la lista en la{" "}
            <Link href="/cookies">Política de Cookies</Link>.
          </p>

          <h3>Otros terceros</h3>
          <ul>
            <li>
              <strong>Alojamiento y base de datos:</strong> proveedores de infraestructura en la
              nube que alojan el sitio, la API y la base de datos.
            </li>
            <li>
              <strong>Metadatos de anime:</strong> AniList, Jikan/MyAnimeList y, si se habilita con
              licencia, TMDB. El frontend puede solicitar imágenes a través de un proxy propio para
              evitar el hotlinking.
            </li>
            <li>
              <strong>Plataformas de streaming:</strong> los enlaces «Ver en…» llevan a sitios
              externos cuyas políticas de privacidad no controlamos.
            </li>
          </ul>
        </section>

        <section>
          <h2>5. Conservación de los datos</h2>
          <ul>
            <li>
              Los registros técnicos del servidor se conservan durante el tiempo necesario para
              seguridad y diagnóstico, según la configuración del proveedor de alojamiento.
            </li>
            <li>
              Los reportes comunitarios se conservan mientras sean útiles para el catálogo; los
              rechazados pueden eliminarse o mantenerse solo para moderación.
            </li>
            <li>
              Los correos recibidos se conservan mientras dure la conversación y el plazo legal que
              corresponda.
            </li>
            <li>
              Las preferencias guardadas en tu navegador permanecen en tu dispositivo hasta que las
              borres o limpies los datos del sitio.
            </li>
          </ul>
        </section>

        <section>
          <h2>6. Tus derechos</h2>
          <p>
            Según la legislación de tu país (por ejemplo, leyes de protección de datos personales o
            de protección al consumidor de Latinoamérica, o el RGPD si resides en Europa), puedes
            solicitar acceso, rectificación, actualización, supresión, oposición, portabilidad o
            retirar tu consentimiento. Para ejercerlos escríbenos a{" "}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> indicando tu solicitud y el
            sitio o reporte al que se refiere. Podemos pedirte información razonable para verificar
            que la solicitud es tuya. También tienes derecho a presentar una reclamación ante la
            autoridad de protección de datos competente de tu país.
          </p>
          <p>
            Puedes cambiar o retirar tu decisión sobre cookies en cualquier momento con el botón
            «Configurar cookies» del pie de página o desde la configuración de tu navegador.
          </p>
        </section>

        <section>
          <h2>7. Seguridad y transferencias internacionales</h2>
          <p>
            Aplicamos medidas técnicas y organizativas razonables para proteger la información,
            como conexiones cifradas y acceso restringido al panel de administración. Ningún
            sistema es infalible, por lo que no podemos garantizar seguridad absoluta.
          </p>
          <p>
            Nuestros proveedores de infraestructura y publicidad pueden estar ubicados en países
            distintos al tuyo (por ejemplo, Estados Unidos), por lo que algunos datos técnicos
            pueden transferirse o procesarse fuera de tu país. Al usar el sitio y aceptar la
            publicidad cuando corresponda, reconoces esas transferencias necesarias para prestar el
            servicio.
          </p>
        </section>

        <section>
          <h2>8. Menores de edad</h2>
          <p>
            El sitio está dirigido a público general y no recopilamos deliberadamente datos
            personales de menores de 13 años (o la edad mínima aplicable en tu país). Si crees que
            un menor nos envió datos personales, escríbenos para eliminarlos.
          </p>
        </section>

        <section>
          <h2>9. Cambios en esta política</h2>
          <p>
            Podemos actualizar esta política para reflejar cambios en el sitio, en los proveedores
            publicitarios o en la normativa aplicable. Publicaremos la nueva versión en esta misma
            página con su fecha de actualización. Si los cambios son importantes, procuraremos
            destacarlo en el sitio.
          </p>
          <p className="legal-note">
            Esta política es una base informativa para el lanzamiento del sitio y no constituye
            asesoría legal. Si operas desde una jurisdicción con requisitos específicos, conviene
            revisarla con un profesional.
          </p>
        </section>
      </LegalPage>
    </AdWrapperLayout>
  );
}
