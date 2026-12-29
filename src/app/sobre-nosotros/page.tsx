import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Sobre Nosotros y Metodología Editorial`,
  description: `Conoce cómo investigamos, comparamos y verificamos urnas de vidrio, sustratos, kits DIY, luces LED y accesorios en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function SobreNosotrosPage() {
  return (
    <section className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8] sm:p-12">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            Metodología Editorial E-E-A-T
          </span>
          <h1 className="mt-4 font-black tracking-[-0.05em] text-white text-4xl sm:text-6xl">
            Cómo evaluamos en {SITE_DOMAIN}.
          </h1>
          <p className="mt-4 text-base text-[#ece0d8]/80">
            Proyecto editorial independiente propiedad de{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-black text-white underline">
              {LEGAL_OWNER.name}
            </Link>{" "}
            ({LEGAL_OWNER.address}), dedicado a la creación, paisajismo y mantenimiento de terrarios
            decorativos de plantas para interiores.
          </p>
        </header>

        <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/15 bg-white p-7 sm:p-10 text-[17px] leading-[1.7] text-[#100d0c]/90">
          <h2 className="ravel-h text-3xl">Nuestro método de análisis de productos.</h2>
          <p>
            Antes de publicar cualquier análisis o comparativa de terrarios de cristal, sustratos,
            luces LED o herramientas en miniatura en Amazon España y Amazon USA/Latam, contrastamos
            cinco criterios verificables:
          </p>
          <ul className="list-disc space-y-2 pl-6 text-base">
            <li>
              <strong>Estanqueidad y materiales reales:</strong> grosor del vidrio, soldadura de
              estaño/cobre frente a vidrio soplado de una pieza, tipo de cierre (corcho, junta de
              goma o bisagra) y resistencia real a la humedad continua.
            </li>
            <li>
              <strong>Física de sustratos y drenaje:</strong> granulometría de arcilla expandida
              (LECA), porosidad de sustratos volcánicos, limpieza de fibra larga en musgo Sphagnum y
              ausencia de fertilizantes químicos dañinos en biosferas cerradas.
            </li>
            <li>
              <strong>Espectro lumínico y calor:</strong> temperatura de color Kelvin natural
              (4000K–6000K), índice CRI, disipación térmica para no sobrecalentar recipientes
              cerrados y temporización automática.
            </li>
            <li>
              <strong>Resistencia a la oxidación en herramientas:</strong> acero inoxidable o
              carbonizado de 27 a 48 cm, precisión de puntas y alcance real en damajuanas.
            </li>
            <li>
              <strong>Transparencia frente a inconvenientes:</strong> cada ficha destaca tanto los
              puntos fuertes como las limitaciones reales de uso y perfiles de comprador para los
              que no merece la pena el producto.
            </li>
          </ul>

          <h2 className="ravel-h pt-4 text-3xl">Independencia y actualización continua.</h2>
          <p>
            No aceptamos pagos de marcas para alterar rankings ni inventamos calificaciones de
            estrellas artificiales. Nuestro sostenimiento proviene de publicidad limpia (Google
            AdSense) y comisiones del Programa de Afiliados de Amazon sin coste extra para el
            lector. Si detectas un error técnico o deseas sugerir una mejora, escríbenos a{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-black text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
