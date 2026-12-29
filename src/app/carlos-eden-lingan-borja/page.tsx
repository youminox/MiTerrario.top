import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `${LEGAL_OWNER.name} (${LEGAL_OWNER.shortName}) — Propietario y Fundador`,
  description: `Perfil oficial y declaración de titularidad de ${LEGAL_OWNER.name} (${LEGAL_OWNER.shortName}), fundador y responsable editorial de ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/carlos-eden-lingan-borja/` },
  openGraph: {
    type: "profile",
    locale: "es_ES",
    url: `${SITE_URL}/carlos-eden-lingan-borja/`,
    title: `${LEGAL_OWNER.name} — Propietario de ${SITE_DOMAIN}`,
    description: `Responsable editorial y fundador de ${SITE_DOMAIN}, guía especializada en terrarios decorativos para interiores.`,
  },
};

export default function CarlosEdenLinganBorjaPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      name: LEGAL_OWNER.name,
      alternateName: LEGAL_OWNER.shortName,
      email: `mailto:${LEGAL_OWNER.email}`,
      homeLocation: {
        "@type": "Place",
        name: LEGAL_OWNER.address,
      },
      url: `${SITE_URL}/carlos-eden-lingan-borja/`,
      sameAs: [LEGAL_OWNER.officialSite],
      worksFor: {
        "@type": "Organization",
        name: SITE_DOMAIN,
        url: `${SITE_URL}/`,
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <section className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
        <div className="wrap max-w-4xl space-y-10">
          <header className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8] sm:p-12">
            <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
              Propietario Legal y Responsable Editorial
            </span>
            <h1
              className="mt-5 font-black tracking-[-0.05em] text-white"
              style={{ fontSize: "clamp(34px, 5.2vw, 62px)", lineHeight: 0.94 }}
            >
              {LEGAL_OWNER.name}.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#ece0d8]/82">
              Fundador, propietario legal y responsable editorial de <strong>{SITE_DOMAIN}</strong>,
              con domicilio en {LEGAL_OWNER.address}. Esta página acredita con total transparencia la
              titularidad, autoría y compromiso editorial del proyecto ante nuestros lectores,
              Google AdSense y el Programa de Afiliados de Amazon.
            </p>
          </header>

          <div className="space-y-8 rounded-[2rem] border border-[#100d0c]/15 bg-white p-7 shadow-sm sm:p-10">
            <section className="space-y-4">
              <h2 className="ravel-h text-3xl sm:text-4xl">
                Por qué creé {SITE_DOMAIN}: la visión editorial de Charlie Lingan.
              </h2>
              <p className="text-[17px] leading-[1.7] text-[#100d0c]/90">
                Montar un terrario decorativo para interiores y lograr que prospere durante años sin
                moho, sin exceso de condensación y sin raíces ahogadas suele despertar dudas muy
                concretas: cuánta grava o arcilla expandida poner en el falso fondo, qué mezcla de
                sustrato y carbón activado conviene según la urna, qué especies resisten un ambiente
                cerrado y qué lámparas LED o herramientas en miniatura valen realmente la pena. Creé{" "}
                <strong>{SITE_DOMAIN}</strong> con el propósito real de ayudar a cada lector a
                resolver esas dudas prácticas y tomar mejores decisiones de compra mediante guías
                claras y comparativas honestas.
              </p>
              <p className="text-[17px] leading-[1.7] text-[#100d0c]/90">
                Además de analizar productos reales de marcas referentes como NCYP, biOrb AIR, H.
                Potter, Besgrow, SYBASoil, Fluval, Hiro Aquatics, SANSI, Barrina, ONF, Chihiros y
                Flairosol, hemos construido una{" "}
                <Link href="/calculadora-terrario/" className="font-bold text-[#c8101a] underline">
                  Calculadora de Sustrato y Materiales para Terrarios
                </Link>{" "}
                que calcula al milímetro las cantidades exactas de drenaje, carbón activado, musgo,
                arena y sustrato según las dimensiones y forma de tu recipiente de cristal.
              </p>
            </section>

            <section className="space-y-4 border-t border-[#100d0c]/10 pt-8">
              <h2 className="ravel-h text-3xl sm:text-4xl">
                Trayectoria y respaldo empresarial.
              </h2>
              <p className="text-[17px] leading-[1.7] text-[#100d0c]/90">
                Mi trabajo como fundador y editor independiente se apoya en años de experiencia
                construyendo proyectos digitales, operaciones comerciales y marcas enfocadas en
                aportar soluciones prácticas y verificables. Como referencia profesional, he
                desarrollado y dirigido iniciativas como <strong>You Minox</strong>,{" "}
                <strong>Venzzio</strong> y <strong>Proflimsa</strong>, aplicando a cada proyecto la
                misma exigencia de calidad, rigor técnico y claridad hacia el usuario.
              </p>
              <p className="text-[17px] leading-[1.7] text-[#100d0c]/90">
                Si deseas conocer más sobre mi recorrido profesional, publicaciones y otros proyectos
                en marcha, puedes visitar mi sitio web oficial en{" "}
                <a
                  href="https://charlielingan.com"
                  className="font-black text-[#c8101a] underline decoration-2 underline-offset-4 hover:text-[#100d0c]"
                >
                  charlielingan.com
                </a>
                .
              </p>
            </section>

            <section className="space-y-4 border-t border-[#100d0c]/10 pt-8">
              <h2 className="ravel-h text-3xl sm:text-4xl">
                Contacto directo y compromiso con los lectores.
              </h2>
              <p className="text-[17px] leading-[1.7] text-[#100d0c]/90">
                Si tienes dudas sobre el montaje de tu terrario, consultas sobre algún producto o
                deseas comunicarte directamente conmigo por cualquier tema editorial o legal de{" "}
                {SITE_DOMAIN}, puedes escribirme directamente al correo{" "}
                <a
                  href={`mailto:${LEGAL_OWNER.email}`}
                  className="font-black text-[#0a2a9c] underline underline-offset-4 hover:text-[#c8101a]"
                >
                  {LEGAL_OWNER.email}
                </a>
                .
              </p>

              <div className="grid gap-4 pt-2 sm:grid-cols-3">
                <div className="rounded-2xl bg-[#f5ede7] p-4">
                  <p className="font-mono text-[11px] font-bold uppercase text-[#c8101a]">
                    Titular Legal
                  </p>
                  <p className="mt-1 text-sm font-black text-[#100d0c]">{LEGAL_OWNER.name}</p>
                </div>
                <div className="rounded-2xl bg-[#f5ede7] p-4">
                  <p className="font-mono text-[11px] font-bold uppercase text-[#c8101a]">
                    Domicilio
                  </p>
                  <p className="mt-1 text-sm font-black text-[#100d0c]">{LEGAL_OWNER.address}</p>
                </div>
                <div className="rounded-2xl bg-[#f5ede7] p-4">
                  <p className="font-mono text-[11px] font-bold uppercase text-[#c8101a]">
                    Correo Directo
                  </p>
                  <p className="mt-1 text-sm font-black text-[#100d0c]">{LEGAL_OWNER.email}</p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </section>
    </>
  );
}
