import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Aviso Legal y Contacto`,
  description: `Datos identificativos del titular legal y canales oficiales de contacto de ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
};

export default function AvisoLegalPage() {
  return (
    <section className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8] sm:p-12">
          <h1 className="font-black tracking-[-0.05em] text-white text-4xl sm:text-5xl">
            Aviso Legal y Contacto.
          </h1>
          <p className="mt-3 text-sm text-[#ece0d8]/75">
            Identificación del titular y canal directo de atención de {SITE_DOMAIN}
          </p>
        </header>

        <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/15 bg-white p-7 sm:p-10 text-[16px] leading-[1.7] text-[#100d0c]/90">
          <h2 className="ravel-h text-2xl">Datos del titular del sitio web.</h2>
          <ul className="space-y-2 rounded-2xl bg-[#f7efe9] p-5 text-sm font-semibold">
            <li>
              <strong>Dominio:</strong> {SITE_DOMAIN} ({SITE_URL})
            </li>
            <li>
              <strong>Propietario y responsable editorial:</strong>{" "}
              <Link href="/carlos-eden-lingan-borja/" className="font-black text-[#c8101a] underline">
                {LEGAL_OWNER.name}
              </Link>
            </li>
            <li>
              <strong>Domicilio:</strong> {LEGAL_OWNER.address}
            </li>
            <li>
              <strong>Correo electrónico oficial:</strong>{" "}
              <a href={`mailto:${LEGAL_OWNER.email}`} className="font-black text-[#0a2a9c] underline">
                {LEGAL_OWNER.email}
              </a>
            </li>
          </ul>

          <h2 className="ravel-h text-2xl">Contacto directo.</h2>
          <p>
            Si necesitas resolver dudas sobre alguno de nuestros análisis, reportar una errata o
            realizar una consulta legal o de privacidad, puedes escribir directamente a{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-black text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
            . Respondemos personalmente cada mensaje en orden de llegada.
          </p>
        </div>
      </div>
    </section>
  );
}
