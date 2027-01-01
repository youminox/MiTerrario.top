import type { Metadata } from "next";
import Link from "next/link";
import {
  getFeaturedInformationalArticles,
  getFeaturedTransactionalArticlesWithImages,
  getPublishedArticleIndex,
} from "@/lib/articles";
import { CLUSTERS, LEGAL_OWNER, SITE_DOMAIN, SITE_NAME, SITE_URL } from "@/lib/site";
import { SUBTYPE_LABELS } from "@/lib/types";
import RavelTerrariumScrollFilm from "@/components/home/RavelTerrariumScrollFilm";
import RavelTerrariumShowcaseSection from "@/components/home/RavelTerrariumShowcaseSection";
import AmazonHomeShowcase from "@/components/home/AmazonHomeShowcase";
import TerrariumSubstrateCalculator from "@/components/TerrariumSubstrateCalculator";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `${SITE_DOMAIN} — Guía de Terrarios Decorativos, Calculadora de Sustrato y Comparativas`,
  description:
    "Guía especializada en español en la creación y mantenimiento de terrarios decorativos para interiores. Calculadora de sustrato, piedras, carbón y arena según tu recipiente, guías de plantas, humedad y luz LED, y comparativas reales en Amazon.",
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    title: `${SITE_DOMAIN} — Terrarios Decorativos, Calculadora de Sustrato y Guías Amazon`,
    description:
      "Calcula el sustrato, drenaje y arena exactos de tu terrario y descubre comparativas de urnas de vidrio, kits DIY, luces LED y herramientas en miniatura.",
  },
};

const HOME_FAQS = [
  {
    q: "¿Cuánto sustrato, grava y carbón activado necesita un terrario cerrado?",
    a: "Como regla botánica fiable, el conjunto de capas base debe ocupar entre el 22% y el 28% de la altura interior del recipiente: aproximadamente un tercio para el falso fondo de arcilla expandida (LECA) o grava fina, una fina capa de malla separadora más carbón activado hortícola y la mitad superior para sustrato tropical aireado. Usa nuestra calculadora superior para obtener litros y gramos exactos según tu recipiente.",
  },
  {
    q: "¿Qué plantas sobreviven mejor dentro de un terrario cerrado o eterno?",
    a: "Funcionan de maravilla las especies tropicales compactas que aman la humedad alta (75%–90%) y crecen lento: Fittonia (planta mosaico), Ficus pumila, mini helechos como Nephrolepis o Pteris, Soleirolia soleirolii (lágrimas de bebé), Pilea glauca, Peperomia prostrata y musgos vivos. Evita siempre cactus y suculentas en recipientes herméticos porque la condensación pudre sus raíces.",
  },
  {
    q: "¿Dónde debo colocar mi terrario y necesito una luz LED especial?",
    a: "Colócalo siempre con mucha luz natural indirecta y jamás bajo sol directo, ya que el cristal genera efecto lupa y puede superar los 40 °C en minutos. Si está en una oficina, pasillo o salón poco luminoso, una lámpara LED de espectro completo blanca natural (4000K–5000K) con base de bambú o temporizador durante 8–10 horas al día mantiene los colores vibrantes.",
  },
  {
    q: "¿Es normal que se empañe el cristal o salga algo de moho blanco al principio?",
    a: "Una ligera condensación fina al amanecer y al atardecer que desaparece al mediodía es señal de un ciclo del agua sano. Si el vidrio gotea las 24 horas o aparece pelusa blanca durante las primeras semanas de ciclado, abre la tapa 12–24 horas para ventilar el exceso de agua, retira el foco con un bastoncillo y evita pulverizar de nuevo hasta que la superficie recupere equilibrio.",
  },
];

export default function HomePage() {
  const published = getPublishedArticleIndex();
  const featuredWithPhotos = getFeaturedTransactionalArticlesWithImages(20);
  const featuredInfos = getFeaturedInformationalArticles(8);

  const countByCluster = new Map<string, number>();
  for (const a of published) {
    countByCluster.set(a.cluster, (countByCluster.get(a.cluster) || 0) + 1);
  }

  const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: SITE_DOMAIN,
        inLanguage: "es",
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        founder: {
          "@type": "Person",
          name: LEGAL_OWNER.name,
          alternateName: LEGAL_OWNER.shortName,
          url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeSchema) }}
      />

      {/* 1. Ravel-Style Pinned Scroll-Scrubbed Botanical Film (700svh) + Fixed Right Rail */}
      <RavelTerrariumScrollFilm />

      {/* 2. Ravel-Style 2-Row Showcase + Self-Drawing Continuous Crimson Botanical Thread */}
      <RavelTerrariumShowcaseSection />

      {/* 3. Interactive Terrarium Substrate, Drainage, Sand & Materials Calculator */}
      <TerrariumSubstrateCalculator />

      {/* 3B. Live Amazon ES / Hybrid Star Terrarium Products Showcase */}
      <AmazonHomeShowcase />

      {/* 4. Mandatory Visual Gallery: EXCLUSIVELY the 20 Day-1 Transactional Articles with Real WebP Photos */}
      {featuredWithPhotos.length > 0 && (
        <section
          id="analisis-visuales"
          className="relative z-10 scroll-mt-24 bg-[#ece0d8] py-16 sm:py-24"
        >
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Rankings y Modelos Estrella · Selección Visual
                </span>
                <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
                  Comparativas con foto real.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
                  Los 20 análisis comerciales clave de nuestra guía: rankings pilares y pruebas
                  técnicas de urnas NCYP y biOrb AIR 60, musgo Besgrow, sustrato SYBASoil, luces LED
                  Hiro Aquatics y ONF Flat Nano+, herramientas Fluval, pulverizadores Flairosol y
                  Roca Dragón en Amazon España y USA/Latam.
                </p>
              </div>
              <Link href="/guias/" className="more">
                Ver catálogo completo ({published.length})
              </Link>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredWithPhotos.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${item.slug}/`}
                  data-reveal=""
                  className="group flex flex-col overflow-hidden rounded-3xl border border-[#100d0c]/15 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/50 hover:shadow-xl"
                >
                  <div className="overflow-hidden bg-[#e0d4ce]">
                    <img
                      src={item.image!}
                      alt={item.imageAlt || item.title}
                      width={item.imageWidth || 840}
                      height={item.imageHeight || 560}
                      loading="lazy"
                      className="aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <span className="inline-flex w-fit rounded-full bg-[#c8101a]/12 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#c8101a]">
                      {item.transactionalSubtype
                        ? SUBTYPE_LABELS[item.transactionalSubtype]
                        : "Comparativa"}
                    </span>
                    <h3 className="mt-2.5 text-lg font-black leading-snug tracking-[-0.03em] text-[#100d0c] transition-colors group-hover:text-[#c8101a]">
                      {item.title}
                    </h3>
                    <p className="mt-2 flex-1 text-xs leading-relaxed text-[#100d0c]/75 line-clamp-2">
                      {item.metaDescription}
                    </p>
                    <span className="mt-3 font-mono text-[11px] font-bold text-[#c8101a]">
                      Ver análisis →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. 6 Thematic Clusters Explorer */}
      <section className="relative z-10 border-t border-[#100d0c]/10 bg-[#f4ebe4] py-16 sm:py-24">
        <div className="wrap">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full bg-[#100d0c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
              Arquitectura Temática · 6 Silos
            </span>
            <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">Explora por categoría.</h2>
            <p className="mt-4 text-base leading-relaxed text-[#100d0c]/80">
              Cada categoría combina rankings comerciales verificados en Amazon con guías
              botánicas paso a paso para dominar sustratos, luz, humedad y diseño en miniatura.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CLUSTERS.map((cluster) => {
              const count = countByCluster.get(cluster.id) || 0;
              return (
                <Link
                  key={cluster.id}
                  href={`/categoria/${cluster.id}/`}
                  data-reveal=""
                  className="group flex flex-col justify-between rounded-3xl border border-[#100d0c]/15 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/50 hover:shadow-lg"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-3xl" aria-hidden="true">
                        {cluster.icon}
                      </span>
                      <span className="rounded-full bg-[#ece0d8] px-3 py-1 font-mono text-xs font-bold text-[#100d0c]">
                        {count} activas
                      </span>
                    </div>
                    <h3 className="mt-4 text-2xl font-black tracking-[-0.03em] text-[#100d0c] group-hover:text-[#c8101a]">
                      {cluster.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#100d0c]/75">
                      {cluster.description}
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1 text-xs font-black text-[#c8101a]">
                    Explorar guías del silo →
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Trending Informational Guides */}
      {featuredInfos.length > 0 && (
        <section className="relative z-10 bg-[#ece0d8] py-16 sm:py-24">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <span className="inline-flex rounded-full bg-[#0a2a9c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  Tendencias Botánicas · Guías Técnicas
                </span>
                <h2 className="ravel-h mt-4 text-4xl sm:text-6xl">
                  Aprende a mantener tu ecosistema vivo.
                </h2>
              </div>
              <Link href="/guias/" className="more">
                Explorar todas las guías
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredInfos.map((info) => (
                <Link
                  key={info.slug}
                  href={`/${info.slug}/`}
                  data-reveal=""
                  className="group flex flex-col rounded-3xl border border-[#100d0c]/15 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#0a2a9c]/50 hover:shadow-lg"
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                    <span className="font-bold uppercase text-[#0a2a9c]">Guía práctica</span>
                    <span className="text-[#100d0c]/55">{info.readTime}</span>
                  </div>
                  <h3 className="mt-3 text-lg font-black leading-snug tracking-[-0.03em] text-[#100d0c] group-hover:text-[#0a2a9c]">
                    {info.title}
                  </h3>
                  <p className="mt-2 flex-1 text-xs leading-relaxed text-[#100d0c]/75 line-clamp-3">
                    {info.metaDescription}
                  </p>
                  <span className="mt-4 text-xs font-black text-[#100d0c] group-hover:text-[#c8101a]">
                    Leer guía completa →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. E-E-A-T Editorial Methodology & Home FAQs */}
      <section className="relative z-10 border-t border-[#100d0c]/12 bg-white py-16 sm:py-24">
        <div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <span className="inline-flex rounded-full bg-[#7a4a00]/12 px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#7a4a00]">
              Cómo Evaluamos Productos
            </span>
            <h2 className="ravel-h text-4xl sm:text-5xl">
              Rigor botánico, cero relleno.
            </h2>
            <p className="text-base leading-relaxed text-[#100d0c]/80">
              En <strong>{SITE_DOMAIN}</strong> contrastamos grosor y sellado de cada urna,
              porosidad y pH de los sustratos, espectro PPFD/CRI real de las luces LED y durabilidad
              del acero en ambientes húmedos. Nunca recomendamos productos ficticios ni inventamos
              valoraciones artificiales.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/sobre-nosotros/" className="btn text-base">
                Nuestra metodología
              </Link>
              <Link
                href="/carlos-eden-lingan-borja/"
                className="inline-flex min-h-[56px] items-center justify-center rounded-full border-2 border-[#100d0c] px-6 text-base font-black text-[#100d0c] hover:bg-[#100d0c] hover:text-white"
              >
                Sobre el fundador
              </Link>
            </div>
          </div>

          <div className="space-y-3 lg:col-span-7">
            {HOME_FAQS.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-2xl border border-[#100d0c]/15 bg-[#f7efe9] p-5 open:border-[#c8101a]/50 open:bg-white"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-black text-[#100d0c]">
                  <span>{faq.q}</span>
                  <span className="text-[#c8101a] transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[#100d0c]/80">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
