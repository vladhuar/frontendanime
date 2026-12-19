import type { Metadata } from "next";
import Link from "next/link";

import AdWrapperLayout from "@/components/layout/AdWrapperLayout";
import LegalPage from "@/components/legal/LegalPage";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";

const PAGE_PATH = "/terminos";
const TITLE = "Términos y Condiciones";
const DESCRIPTION =
  "Condiciones de uso de Animwhere: catálogo informativo de streaming legal, reportes comunitarios, herramientas de creación, publicidad y propiedad intelectual.";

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

export default function TerminosPage() {
  return (
    <AdWrapperLayout>
      <LegalPage
        eyebrow="Legal"
        title="Términos y Condiciones"
        description={`Estos términos regulan el uso de ${SITE_NAME}. Al navegar por el sitio aceptas estas condiciones; si no estás de acuerdo, te pedimos no utilizarlo.`}
      >
        <section>
          <h2>1. Objeto y aceptación</h2>
          <p>
            {SITE_NAME} es un sitio informativo y de herramientas para fans del anime en
            Latinoamérica. Al acceder o usar el sitio aceptas estos Términos y Condiciones, junto
            con la <Link href="/privacidad">Política de Privacidad</Link> y la{" "}
            <Link href="/cookies">Política de Cookies</Link>. Si no aceptas, no uses el sitio.
          </p>
          <p>
            Debes tener al menos 13 años (o la edad mínima legal de tu país) para usar el sitio; si
            eres menor, hazlo con la supervisión de tu padre, madre o tutor.
          </p>
        </section>

        <section>
          <h2>2. Naturaleza del servicio</h2>
          <p>
            <strong>
              {SITE_NAME} no aloja, transmite, distribuye ni reproduce contenido audiovisual.
            </strong>{" "}
            Solo mostramos información sobre enlaces a plataformas de streaming oficiales y datos
            aportados por la comunidad o por fuentes públicas como AniList, Jikan/MyAnimeList y,
            cuando está habilitado con licencia, TMDB.
          </p>
          <ul>
            <li>
              La disponibilidad de cada anime puede variar según el país, la fecha y las decisiones
              de cada plataforma. No garantizamos que un título esté disponible en tu país ni que
              los enlaces sigan activos.
            </li>
            <li>
              La información de doblaje latino se basa en reportes comunitarios revisados y en
              curaduría manual; puede contener errores u omisiones. Si detectas uno, puedes
              reportarlo desde la ficha del anime.
            </li>
            <li>
              Las noticias son contenido editorial propio o atribuido a su fuente cuando
              corresponde; no sustituyen comunicados oficiales de las plataformas o estudios.
            </li>
            <li>
              El acceso a plataformas externas se rige por los términos y condiciones de cada
              plataforma. Algunos enlaces pueden ser de afiliado y se identifican con el atributo{" "}
              <code>sponsored</code>.
            </li>
          </ul>
        </section>

        <section>
          <h2>3. Herramientas de creación (Tier List y Top 3x3)</h2>
          <p>
            Las herramientas de creación de Tier Lists y Top 3x3 se ejecutan en tu navegador. Las
            imágenes se dibujan con canvas nativo y pueden incluir la marca de agua de {SITE_NAME}.
            No subas ni publiques contenido que infrinja derechos de terceros. Puedes compartir las
            imágenes generadas en tus redes, pero no adquieres derecho alguno sobre las portadas,
            personajes, marcas ni obras de anime que aparezcan en ellas: esos derechos pertenecen a
            sus respectivos titulares.
          </p>
        </section>

        <section>
          <h2>4. Uso aceptable</h2>
          <p>Al usar el sitio te comprometes a no:</p>
          <ul>
            <li>
              Realizar scraping masivo, automatizado o abusivo, o sobrecargar la API, el buscador o
              los formularios de reportes.
            </li>
            <li>
              Intentar vulnerar la seguridad del sitio, acceder al panel de administración sin
              autorización o interferir con su funcionamiento.
            </li>
            <li>
              Enviar reportes falsos, spam, contenido ilícito, difamatorio, malicioso o que
              incluya datos personales de terceros.
            </li>
            <li>
              Suplantar a {SITE_NAME}, a una plataforma de streaming o a otra persona.
            </li>
            <li>Usar el sitio para fines ilícitos o prohibidos por la normativa aplicable.</li>
          </ul>
        </section>

        <section>
          <h2>5. Reportes y contenido de la comunidad</h2>
          <p>
            Al enviar un reporte nos concedes una licencia no exclusiva, gratuita y mundial para
            usar, moderar, editar y publicar su contenido en el sitio con el fin de mantener el
            catálogo actualizado. Podemos aprobar, rechazar o eliminar cualquier reporte a nuestra
            discreción, sin necesidad de justificar la decisión. No tienes derecho a que un reporte
            sea publicado ni a recibir compensación por ello.
          </p>
        </section>

        <section>
          <h2>6. Publicidad y enlaces de terceros</h2>
          <p>
            El sitio puede mostrar anuncios de terceros (Google AdSense u otras redes configuradas)
            y enlaces a sitios externos. Los anuncios se cargan solo con tu consentimiento cuando
            corresponde y se identifican como publicidad. No controlamos ni respaldamos el
            contenido, las políticas o la disponibilidad de sitios de terceros, y no somos
            responsables de los daños o pérdidas derivados de su uso. Cualquier transacción con un
            tercero es exclusivamente entre tú y ese tercero.
          </p>
        </section>

        <section>
          <h2>7. Propiedad intelectual y retiro de contenido</h2>
          <p>
            El nombre {SITE_NAME}, su diseño, textos editoriales, código y elementos gráficos
            propios están protegidos por las leyes de propiedad intelectual. Los títulos,
            logotipos, portadas, personajes y marcas de anime o de plataformas pertenecen a sus
            respectivos titulares y se usan con fines informativos y de identificación.
          </p>
          <p>
            Si eres titular de derechos y consideras que un contenido alojado o enlazado en el
            sitio infringe tus derechos, escríbenos a{" "}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> con la descripción del
            contenido, la URL donde aparece y la documentación que acredite tu titularidad.
            Revisaremos la solicitud y, cuando corresponda, retiraremos o corregiremos el contenido.
          </p>
        </section>

        <section>
          <h2>8. Exclusión de garantías y limitación de responsabilidad</h2>
          <p>
            El sitio se ofrece «tal cual» y «según disponibilidad». En la medida permitida por la
            ley aplicable, no garantizamos la disponibilidad ininterrumpida del sitio, la exactitud
            de la información ni la ausencia de errores o virus. No seremos responsables de daños
            indirectos, incidentales, especiales o consecuentes derivados del uso o de la
            imposibilidad de usar el sitio, de la confianza en su contenido o de la conducta de
            terceros. Nada en estos términos excluye responsabilidades que no puedan excluirse
            conforme a la ley.
          </p>
        </section>

        <section>
          <h2>9. Modificaciones y terminación</h2>
          <p>
            Podemos modificar, suspender o cerrar el sitio, o actualizar estos términos en
            cualquier momento. Publicaremos la versión vigente en esta página con su fecha de
            actualización; el uso continuado del sitio después de los cambios implica su
            aceptación. Podemos restringir el acceso a usuarios que incumplan estas condiciones.
          </p>
        </section>

        <section>
          <h2>10. Ley aplicable y contacto</h2>
          <p>
            Estos términos se rigen por las leyes aplicables en el lugar desde el que se opera el
            sitio, sin perjuicio de las normas imperativas de protección al consumidor o de
            protección de datos de tu país de residencia. Cualquier controversia se someterá a los
            tribunales competentes según la legislación aplicable.
          </p>
          <p>
            Para consultas sobre estos términos escríbenos a{" "}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> o visita la página de{" "}
            <Link href="/contacto">Contacto</Link>.
          </p>
          <p className="legal-note">
            Estos términos son una base informativa para el lanzamiento y no constituyen asesoría
            legal. Si operas desde una jurisdicción con requisitos específicos, conviene revisarlos
            con un profesional.
          </p>
        </section>
      </LegalPage>
    </AdWrapperLayout>
  );
}
