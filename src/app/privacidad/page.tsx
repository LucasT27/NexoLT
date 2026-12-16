import type { Metadata } from 'next';
import Link from 'next/link';
import { PageBand } from '@/components/site/page-band';
import { AAIP_LEGEND, dataController, PRIVACY_PATH, PRIVACY_UPDATED } from '@/content/legal';
import { openGraphBase } from '@/lib/metadata';

const title = 'Privacidad · SDT';
const description = 'Qué datos pide el formulario de contacto, para qué se usan y cómo pedir verlos, corregirlos o borrarlos.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: PRIVACY_PATH },
  openGraph: { ...openGraphBase, title, description, url: PRIVACY_PATH }
};

/** The privacy notice for the contact form (Ley 25.326 art. 6, Res. AAIP 14/2018). */
export default function PrivacidadPage() {
  const { name, taxId, address, email } = dataController;
  const howToAsk = email ? (
    <>
      escribí a <a href={`mailto:${email}`}>{email}</a> o usá el <Link href="/contacto">formulario de contacto</Link>
    </>
  ) : (
    <>
      usá el <Link href="/contacto">formulario de contacto</Link>
    </>
  );

  return (
    <>
      <PageBand headingId="privacidad-title" kicker="privacidad" title="Privacidad" intro={description} />
      <section className="legal section" aria-labelledby="privacidad-title">
        <div className="shell legal__body">
          <h2>Quién es responsable</h2>
          <p>Los datos del formulario los recibe y los guarda SDT.</p>
          {name || taxId || address || email ? (
            <ul>
              {name ? <li>Responsable: {name}</li> : null}
              {taxId ? <li>CUIT: {taxId}</li> : null}
              {address ? <li>Domicilio: {address}</li> : null}
              {email ? <li>Email para temas de privacidad: {email}</li> : null}
            </ul>
          ) : null}

          <h2>Qué datos se piden</h2>
          <p>
            Nombre, email y mensaje son obligatorios: sin ellos no se puede responder la consulta. «¿Qué te pasa?» es
            opcional. Además se guarda desde qué página o enlace llegaste al formulario, si lo indica la dirección.
          </p>

          <h2>Para qué se usan</h2>
          <p>
            Solo para responder tu consulta y, si seguís adelante, preparar una propuesta. No se usan para publicidad, no
            se venden y no se ceden a nadie.
          </p>

          <h2>Quién más los recibe</h2>
          <p>
            El formulario se envía a través de Formspree, Inc., un servicio de Estados Unidos que reenvía la consulta por
            email. El sitio está alojado en Netlify, Inc., también de Estados Unidos, que guarda registros técnicos de cada
            visita, como la dirección IP. Al enviar el formulario aceptás esa transferencia a Estados Unidos.
          </p>

          <h2>Cuánto tiempo se guardan</h2>
          <p>Mientras dure la conversación y hasta dos años después del último contacto. Después se borran.</p>

          <h2>Tus derechos</h2>
          <p>
            Podés pedir ver tus datos sin costo cada seis meses, y pedir que se corrijan, se actualicen o se borren. Para
            hacerlo, {howToAsk}. El acceso se responde dentro de los diez días corridos y una corrección o un borrado
            dentro de los cinco días hábiles.
          </p>

          <h2>Cookies</h2>
          <p>El sitio no usa cookies ni herramientas de análisis.</p>

          <p className="legal__aaip">{AAIP_LEGEND}</p>
          <p className="legal__updated">Última actualización: {PRIVACY_UPDATED}.</p>
        </div>
      </section>
    </>
  );
}
