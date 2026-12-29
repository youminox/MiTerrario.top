import type { Metadata } from "next";
import Link from "next/link";
import TerrariumSubstrateCalculator from "@/components/TerrariumSubstrateCalculator";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Calculadora de Sustrato, Piedras y Arena para Terrarios`,
  description:
    "Calcula gratis los litros y gramos exactos de grava o arcilla expandida (LECA), carbón activado, musgo Sphagnum, sustrato y arena según las medidas de tu terrario.",
  alternates: { canonical: `${SITE_URL}/calculadora-terrario/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/calculadora-terrario/`,
    title: `Calculadora de Sustrato y Materiales para Terrarios | ${SITE_DOMAIN}`,
    description:
      "Herramienta volumétrica exacta para frascos cilíndricos, esferas, cubos, urnas rectangulares y terrarios geométricos.",
  },
};

export default function CalculadoraTerrarioPage() {
  return (
    <div className="pt-20">
      <TerrariumSubstrateCalculator />

      <section className="bg-[#ece0d8] py-16">
        <div className="wrap max-w-4xl space-y-6">
          <h2 className="ravel-h text-3xl sm:text-5xl">
            Cómo interpretar los resultados de la calculadora.
          </h2>
          <p className="text-[17px] leading-[1.7] text-[#100d0c]/88">
            Un terrario sano depende tanto de la proporción entre capas como de la elección de las
            plantas. Si la capa de falso fondo es demasiado delgada, el agua sobrante queda en
            contacto directo con las raíces y desencadena pudrición bacteriana; si es excesiva,
            restas espacio vertical al follaje. Nuestra herramienta aplica densidades reales
            (arcilla expandida LECA a ~420 g/L, grava de río a ~1,450 g/L, carbón hortícola a ~380
            g/L y sustrato tropical aireado a ~580 g/L) para que compres exactamente lo necesario.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <Link href="/mejores-sustratos-terrarios-cerrados/" className="btn text-base">
              Ver mejores sustratos
            </Link>
            <Link href="/mejores-kits-hacer-terrario-eterno/" className="more">
              Explorar kits DIY completos
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
