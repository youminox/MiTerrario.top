"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundle,
  formatAmazonTimestamp,
  type AmazonLiveProduct,
} from "@/lib/amazon-creators-client";
import AmazonButton from "@/components/AmazonButton";

interface ShowcaseStarItem {
  id: string;
  name: string;
  badge: string;
  subtitle: string;
  reviewSlug: string;
  queryES: string;
  queryUS: string;
}

const STAR_TERRARIUM_PRODUCTS: ShowcaseStarItem[] = [
  {
    id: "ncyp-casa",
    name: "NCYP Casa Invernadero Geométrico 24 cm",
    badge: "Urna Estrella",
    subtitle: "Cristal soldado con puerta abatible para Fittonias, helechos y musgos.",
    reviewSlug: "/ncyp-casa-invernadero-geometrico-puerta-analisis/",
    queryES: "NCYP terrario cristal casa geometrica",
    queryUS: "NCYP geometric glass terrarium house",
  },
  {
    id: "besgrow-spagmoss",
    name: "Besgrow Spagmoss AAA (Nueva Zelanda)",
    badge: "Musgo Top",
    subtitle: "Fibra larga limpia para barrera de humedad y mezclas ABG aireadas.",
    reviewSlug: "/besgrow-spagmoss-musgo-sphagnum-analisis/",
    queryES: "Besgrow Spagmoss AAA 100g musgo sphagnum",
    queryUS: "Besgrow Spagmoss New Zealand Sphagnum Moss AAA 100g",
  },
  {
    id: "flairosol-mister",
    name: "Flairosol Original 300 ml Niebla Fina",
    badge: "Humedad Pro",
    subtitle: "Microniebla continua sin encharcar el sustrato ni aplastar musgos.",
    reviewSlug: "/flairosol-original-pulverizador-niebla-analisis/",
    queryES: "Flairosol Original 300ml pulverizador niebla continua",
    queryUS: "Flairosol Original 300ml continuous mist spray bottle",
  },
  {
    id: "fluval-tools",
    name: "Fluval Plant Aquascaping Tool Set",
    badge: "Herramientas Mini",
    subtitle: "Pinzas largas, tijeras de poda y espátula de acero inoxidable.",
    reviewSlug: "/fluval-plant-aquascaping-tool-set-analisis/",
    queryES: "Fluval Plant Aquascaping Tool Set",
    queryUS: "Fluval Plant Aquascaping Tool Set",
  },
];

export default function AmazonHomeShowcase() {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [searches, setSearches] = useState<Record<string, AmazonLiveProduct[]>>({});
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (region !== "ES") return;
    fetchAmazonBundle({
      searchQueries: STAR_TERRARIUM_PRODUCTS.map((p) => p.queryES),
      country: "ES",
    }).then((res) => {
      if (!cancelled && res.ok) {
        setSearches(res.searches);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [region]);

  let fetchedAtLabel: string | null = null;
  let anyLivePrice = false;

  const cards = STAR_TERRARIUM_PRODUCTS.map((item) => {
    const hits = region === "ES" ? searches[item.queryES] || [] : [];
    const live = hits.find((h) => h.in_stock && !h.is_out_of_stock) || hits[0] || null;
    if (region === "ES" && live?.price_display) {
      anyLivePrice = true;
      if (!fetchedAtLabel && live.fetched_at) {
        fetchedAtLabel = formatAmazonTimestamp(live.fetched_at);
      }
    }
    return { item, live };
  });

  return (
    <section
      id="vitrina-amazon"
      className="relative z-10 border-t border-[#100d0c]/10 bg-[#f4ebe4] py-16 sm:py-20"
    >
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#100d0c] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#ece0d8]">
              {anyLivePrice && (
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
              )}
              Selección Esencial · {region === "ES" ? "Amazon España" : "Amazon USA / Latam"}
            </span>
            <h2 className="ravel-h mt-4 text-4xl sm:text-5xl">
              4 imprescindibles para montar tu terrario.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#100d0c]/80">
              Urna de cristal, musgo Sphagnum de barrera, pulverizador de niebla fina y kit de
              herramientas en acero inoxidable probados en nuestras guías de MiTerrario.top.
            </p>
          </div>
          <Link href="/guias/" className="more">
            Explorar rankings completos
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ item, live }) => {
            const img =
              region === "ES" && !brokenImages[item.id]
                ? live?.image_large_url || live?.image_medium_url || null
                : null;
            const showLivePrice = Boolean(region === "ES" && live?.price_display);
            const showDiscount = Boolean(
              showLivePrice &&
                typeof live?.savings_percentage === "number" &&
                live.savings_percentage >= 3
            );
            const showListPrice = Boolean(
              showLivePrice &&
                live?.list_price_display &&
                live.list_price_display !== live.price_display
            );

            return (
              <article
                key={item.id}
                className="group flex flex-col justify-between rounded-3xl border border-[#100d0c]/15 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c8101a]/50 hover:shadow-xl"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex rounded-full bg-[#c8101a]/12 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#c8101a]">
                      {item.badge}
                    </span>
                    {showLivePrice && live?.in_stock && !live?.is_out_of_stock && (
                      <span className="font-mono text-[10px] font-bold text-emerald-700">
                        ✓ En stock
                      </span>
                    )}
                    {region === "ES" && live?.is_out_of_stock && (
                      <span className="font-mono text-[10px] font-bold text-amber-800">
                        Sin stock
                      </span>
                    )}
                  </div>

                  {img && (
                    <div className="mt-4 flex h-40 w-full items-center justify-center overflow-hidden rounded-2xl border border-[#100d0c]/8 bg-white p-3">
                      <img
                        src={img}
                        alt={live?.title || item.name}
                        loading="lazy"
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                  )}

                  <h3 className="mt-4 text-lg font-black leading-snug tracking-[-0.03em] text-[#100d0c]">
                    {item.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#100d0c]/75">
                    {item.subtitle}
                  </p>

                  {showLivePrice && (
                    <div className="mt-3 flex flex-wrap items-baseline gap-2">
                      <span className="text-xl font-black text-[#100d0c]">
                        {live?.price_display}
                      </span>
                      {showListPrice && (
                        <span className="text-xs text-[#100d0c]/45 line-through">
                          {live?.list_price_display}
                        </span>
                      )}
                      {showDiscount && (
                        <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                          -{live?.savings_percentage}%
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-5 flex flex-col gap-2 pt-3 border-t border-[#100d0c]/8">
                  <AmazonButton
                    queryES={item.queryES}
                    queryUS={item.queryUS}
                    asinES={live?.asin}
                    hrefOverride={region === "ES" ? live?.detail_page_url : null}
                    productName={item.name}
                    label="Ver en Amazon"
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-[#c8101a] px-4 py-2 text-xs font-black text-white transition-colors hover:bg-[#a90c15]"
                  />
                  <Link
                    href={item.reviewSlug}
                    className="text-center font-mono text-[11px] font-bold text-[#100d0c]/70 hover:text-[#c8101a]"
                  >
                    Leer análisis completo →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {anyLivePrice && fetchedAtLabel && (
          <p className="mt-6 text-xs text-[#100d0c]/60">
            Precios y disponibilidad de Amazon.es actualizados el {fetchedAtLabel}. Sujeto a cambios
            en Amazon.
          </p>
        )}
      </div>
    </section>
  );
}
