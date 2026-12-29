import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Términos y Condiciones`,
  description: `Condiciones generales de uso, propiedad intelectual y exención de responsabilidad de ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TerminosCondicionesPage() {
  return (
    <section className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8] sm:p-12">
          <h1 className="font-black tracking-[-0.05em] text-white text-4xl sm:text-5xl">
            Términos y Condiciones.
          </h1>
          <p className="mt-3 text-sm text-[#ece0d8]/75">
            {SITE_DOMAIN} · Propiedad de {LEGAL_OWNER.name}
          </p>
        </header>

        <div className="space-y-5 rounded-[2rem] border border-[#100d0c]/15 bg-white p-7 sm:p-10 text-[16px] leading-[1.7] text-[#100d0c]/90">
          <h2 className="ravel-h text-2xl">1. Objeto y titularidad.</h2>
          <p>
            El acceso y uso del sitio web <strong>{SITE_DOMAIN}</strong>, propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-black text-[#c8101a] underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            ({LEGAL_OWNER.address}), atribuye la condición de usuario e implica la aceptación plena
            de los presentes Términos y Condiciones.
          </p>

          <h2 className="ravel-h text-2xl">2. Naturaleza informativa de las guías y calculadora.</h2>
          <p>
            Todos los cálculos de volumen de sustrato, drenaje, carbón activado, musgo y arena, así
            como las guías de cuidado de plantas y comparativas de productos de {SITE_DOMAIN},
            tienen carácter orientativo e informativo. Las condiciones ambientales de cada vivienda
            (luz, temperatura y calidad del agua) pueden requerir ajustes prácticos particulares.
          </p>

          <h2 className="ravel-h text-2xl">3. Propiedad intelectual.</h2>
          <p>
            Los textos, estructura editorial, calculadora interactiva, gráficos y código fuente de{" "}
            {SITE_DOMAIN} están protegidos por la normativa de propiedad intelectual. Queda
            prohibida su reproducción o redistribución masiva sin autorización escrita del titular.
          </p>

          <h2 className="ravel-h text-2xl">4. Relación con tiendas externas.</h2>
          <p>
            {SITE_DOMAIN} no vende productos directamente ni gestiona envíos, garantías o
            devoluciones. Cualquier compra efectuada tras seguir un enlace de afiliado se realiza
            directamente en la plataforma de Amazon bajo sus propios términos de venta.
          </p>

          <h2 className="ravel-h text-2xl">5. Contacto.</h2>
          <p>
            Para cualquier consulta sobre estas condiciones, escribe a{" "}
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
