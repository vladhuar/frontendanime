import type { Metadata } from "next";
import Link from "next/link";

import AdWrapperLayout from "@/components/layout/AdWrapperLayout";
import LegalPage from "@/components/legal/LegalPage";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";

const PAGE_PATH = "/contacto";
const TITLE = "Contacto";
const DESCRIPTION =
  "Escríbenos para reportar errores del catálogo, sugerencias, prensa, publicidad o solicitudes legales en Animwhere.";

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

export default function ContactoPage() {
  return (
    <AdWrapperLayout>
      <LegalPage
        eyebrow="Ayuda"
        title="Contacto"
        description={`¿Encontraste un error, quieres sugerir una mejora o necesitas hablar con el equipo de ${SITE_NAME}? Este es el canal directo.`}
        showUpdated={false}
      >
        <section>
          <h2>Escríbenos</h2>
          <p>
            Nuestro correo público es{" "}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Puedes escribirnos desde tu
            cliente de correo habitual o pulsar el botón:
          </p>
          <p>
            <a
              href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Consulta desde ${SITE_NAME}`)}`}
              className="legal-button"
            >
              Enviar correo a {CONTACT_EMAIL}
            </a>
          </p>
        </section>

        <section>
          <h2>¿Sobre qué puedes escribirnos?</h2>
          <ul>
            <li>
              <strong>Errores de disponibilidad o doblaje:</strong> lo más rápido es usar el botón
              «Reportar doblaje» o «Reportar dónde verlo» en la ficha del anime. Si el problema es
              con todo un título o una plataforma, también puedes escribirnos.
            </li>
            <li>
              <strong>Correcciones de noticias:</strong> indícanos el enlace de la noticia y la
              corrección concreta con una fuente verificable.
            </li>
            <li>
              <strong>Sugerencias y herramientas:</strong> ideas para el buscador, Tier List, Top
              3x3 o nuevas funciones.
            </li>
            <li>
              <strong>Prensa, colaboraciones o publicidad:</strong> cuéntanos quién eres y qué
              propones.
            </li>
            <li>
              <strong>Privacidad, cookies o retiro de contenido:</strong> revisa primero las
              políticas de <Link href="/privacidad">Privacidad</Link> y{" "}
              <Link href="/cookies">Cookies</Link>, o los <Link href="/terminos">Términos</Link>{" "}
              para propiedad intelectual.
            </li>
            <li>
              <strong>Problemas técnicos:</strong> describe qué intentabas hacer, en qué página y
              qué navegador o dispositivo usas.
            </li>
          </ul>
        </section>

        <section>
          <h2>Para responderte más rápido</h2>
          <ul>
            <li>Incluye la URL o el nombre exacto del anime o noticia.</li>
            <li>Si aplica, adjunta una captura de pantalla.</li>
            <li>
              No nos envíes contraseñas, datos de pago ni información sensible: no la necesitamos
              para atender tu consulta.
            </li>
          </ul>
          <p>
            Procuramos responder en un plazo de 2 a 3 días hábiles. Ten en cuenta que el correo es
            atendido por un equipo pequeño.
          </p>
        </section>
      </LegalPage>
    </AdWrapperLayout>
  );
}
