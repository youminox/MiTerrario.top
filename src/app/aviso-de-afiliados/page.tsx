import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Aviso de Afiliados de Amazon`,
  description: `Declaración oficial de participación de ${SITE_DOMAIN} en el Programa de Afiliados de Amazon España y Amazon Estados Unidos.`,
  alternates: { canonical: `${SITE_URL}/aviso-de-afiliados/` },
};

export default function AvisoAfiliadosPage() {
  return (
    <section className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8] sm:p-12">
          <h1 className="font-black tracking-[-0.05em] text-white text-4xl sm:text-5xl">
            Aviso de Afiliados de Amazon.
          </h1>
          <p className="mt-3 text-sm text-[#ece0d8]/75">
            Titular: {LEGAL_OWNER.name} · {LEGAL_OWNER.address} · {LEGAL_OWNER.email}
          </p>
        </header>

        <div className="space-y-5 rounded-[2rem] border border-[#100d0c]/15 bg-white p-7 sm:p-10 text-[16px] leading-[1.7] text-[#100d0c]/90">
          <p className="font-bold text-[#100d0c]">
            En calidad de Afiliado de Amazon, {SITE_DOMAIN} obtiene ingresos por las compras
            adscritas que cumplen los requisitos aplicables.
          </p>
          <p>
            <strong>{SITE_DOMAIN}</strong>, sitio web propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-black text-[#c8101a] underline">
              {LEGAL_OWNER.name}
            </Link>
            , domiciliado en {LEGAL_OWNER.address}, participa en el Programa de Afiliados de Amazon
            EU (Amazon.es) y Amazon Services LLC Associates Program (Amazon.com), programas de
            publicidad para afiliados diseñados para ofrecer a sitios web un modo de obtener
            comisiones por publicidad al enlazar productos disponibles en Amazon.
          </p>
          <p>
            Hacer clic en nuestros enlaces directos hacia Amazon España o Amazon Estados Unidos no
            incrementa en ningún caso el precio final del producto para el comprador. Todos los
            enlaces comerciales incluyen el atributo <code>rel=&quot;nofollow sponsored&quot;</code>{" "}
            en cumplimiento de las directrices de Google y del Acuerdo Operativo de Amazon.
          </p>
          <p>
            Amazon y el logotipo de Amazon son marcas comerciales de Amazon.com, Inc. o de sus
            filiales. Los precios y la disponibilidad de los productos están sujetos a cambios en
            tiempo real en el sitio web de Amazon; la información mostrada en Amazon al momento de
            la compra será siempre la aplicable.
          </p>
          <p>
            Para consultas relacionadas con este aviso, escribe a{" "}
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
