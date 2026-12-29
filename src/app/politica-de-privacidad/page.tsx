import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Política de Privacidad`,
  description: `Política de privacidad, tratamiento de datos, cookies, Google AdSense y enlaces de Amazon en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/politica-de-privacidad/` },
};

export default function PoliticaPrivacidadPage() {
  return (
    <section className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8] sm:p-12">
          <h1 className="font-black tracking-[-0.05em] text-white text-4xl sm:text-5xl">
            Política de Privacidad.
          </h1>
          <p className="mt-3 text-sm text-[#ece0d8]/75">
            Última actualización: 29 de diciembre de 2026 · {SITE_DOMAIN}
          </p>
        </header>

        <div className="space-y-5 rounded-[2rem] border border-[#100d0c]/15 bg-white p-7 sm:p-10 text-[16px] leading-[1.7] text-[#100d0c]/90">
          <h2 className="ravel-h text-2xl">1. Responsable del tratamiento.</h2>
          <p>
            El presente sitio web <strong>{SITE_DOMAIN}</strong> es propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-black text-[#c8101a] underline">
              {LEGAL_OWNER.name}
            </Link>
            , con domicilio en {LEGAL_OWNER.address} y correo electrónico de contacto{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>

          <h2 className="ravel-h text-2xl">2. Datos que recopilamos y finalidad.</h2>
          <p>
            Navegar por {SITE_DOMAIN} y utilizar la calculadora de terrarios no requiere registro ni
            entrega de datos personales. Si utilizas nuestro asistente de chat en línea, se almacena
            el historial de la conversación asociado a un identificador técnico anónimo del navegador
            con el único fin de responder a tus consultas y mejorar nuestras guías. También
            registramos métricas agregadas y anónimas de clics salientes hacia tiendas asociadas.
          </p>

          <h2 className="ravel-h text-2xl">3. Publicidad (Google AdSense) y Cookies.</h2>
          <p>
            Este sitio utiliza Google AdSense para mostrar anuncios relevantes. Google y sus socios
            publicitarios pueden utilizar cookies para publicar anuncios basados en visitas previas
            del usuario a este u otros sitios web. Puedes gestionar tus preferencias de anuncios
            personalizados directamente desde la configuración de anuncios de Google.
          </p>

          <h2 className="ravel-h text-2xl">4. Enlaces de terceros y Amazon Afiliados.</h2>
          <p>
            Nuestros artículos contienen enlaces salientes hacia Amazon.es y Amazon.com. Al salir de{" "}
            {SITE_DOMAIN}, el tratamiento de tus datos y cookies pasa a regirse por las políticas de
            privacidad propias de Amazon.
          </p>

          <h2 className="ravel-h text-2xl">5. Derechos del usuario.</h2>
          <p>
            Puedes ejercer tus derechos de acceso, rectificación, supresión u oposición escribiendo
            en cualquier momento a{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-black text-[#0a2a9c] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
