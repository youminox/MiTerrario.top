"use client";

import { useEffect, useState } from "react";
import type { ArticleProduct } from "@/lib/types";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  formatAmazonTimestamp,
  type AmazonLiveProduct,
  type AmazonLiveVariation,
} from "@/lib/amazon-creators-client";
import AmazonButton from "@/components/AmazonButton";

interface AmazonProductCardProps {
  product: ArticleProduct;
  rankIndex?: number;
  compact?: boolean;
  region?: AmazonRegion;
  liveItem?: AmazonLiveProduct | null;
  alternatives?: AmazonLiveProduct[];
  variations?: AmazonLiveVariation[];
  variationDimensions?: string[];
}

export default function AmazonProductCard({
  product,
  rankIndex,
  compact = false,
  region: regionProp,
  liveItem = null,
  alternatives = [],
  variations = [],
  variationDimensions = [],
}: AmazonProductCardProps) {
  const [detectedRegion, setDetectedRegion] = useState<AmazonRegion>(regionProp || "ES");
  const [selectedVariationAsin, setSelectedVariationAsin] = useState<string | null>(null);
  const [imgBroken, setImgBroken] = useState(false);

  useEffect(() => {
    if (regionProp) {
      setDetectedRegion(regionProp);
      return;
    }
    setDetectedRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") {
        setDetectedRegion(custom.detail);
      }
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, [regionProp]);

  const region = regionProp || detectedRegion;
  const isES = region === "ES";

  const activeVariation =
    isES && variations.length > 1 && selectedVariationAsin
      ? variations.find((v) => v.asin === selectedVariationAsin) || null
      : null;

  useEffect(() => {
    setImgBroken(false);
  }, [liveItem?.asin, selectedVariationAsin, region]);

  // Strict Hybrid Mode: live Amazon ES data ONLY when region === "ES" and live data exists
  const activeImage = isES
    ? activeVariation?.image_url ||
      liveItem?.image_large_url ||
      liveItem?.image_medium_url ||
      null
    : null;

  const activePriceDisplay = isES
    ? activeVariation
      ? activeVariation.price_display
      : liveItem?.price_display || null
    : null;

  const activeListPrice = isES
    ? activeVariation
      ? activeVariation.list_price_display
      : liveItem?.list_price_display || null
    : null;

  const activeSavingsPct = isES
    ? activeVariation
      ? activeVariation.savings_percentage
      : liveItem?.savings_percentage ?? null
    : null;

  const activeInStock = isES
    ? activeVariation
      ? activeVariation.in_stock
      : Boolean(liveItem?.in_stock)
    : false;

  const activeOutOfStock = isES
    ? activeVariation
      ? activeVariation.is_out_of_stock
      : Boolean(liveItem?.is_out_of_stock)
    : false;

  const activeHrefOverride = isES
    ? activeVariation?.detail_page_url || liveItem?.detail_page_url || null
    : null;

  const showLivePriceBlock = Boolean(isES && activePriceDisplay);
  const showDiscount = Boolean(
    showLivePriceBlock &&
      typeof activeSavingsPct === "number" &&
      activeSavingsPct >= 3
  );
  const showListPrice = Boolean(
    showLivePriceBlock && activeListPrice && activeListPrice !== activePriceDisplay
  );

  const fetchedLabel = isES ? formatAmazonTimestamp(liveItem?.fetched_at) : null;
  const inStockAlternatives = isES
    ? alternatives
        .filter((a) => a.in_stock && !a.is_out_of_stock && a.asin !== (activeVariation?.asin || liveItem?.asin))
        .slice(0, 2)
    : [];

  return (
    <article
      data-reveal=""
      className="group rounded-3xl border border-[#100d0c]/15 bg-white/90 p-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c8101a]/45 hover:shadow-xl sm:p-7"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        {/* HD Product Photo in Clean White Frame (only when live image arrives & loads cleanly) */}
        {activeImage && !imgBroken && (
          <a
            href={activeHrefOverride || undefined}
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className="mx-auto flex h-40 w-40 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#100d0c]/10 bg-white p-3 shadow-xs transition-transform duration-300 hover:scale-[1.03] sm:mx-0 sm:h-44 sm:w-44"
          >
            <img
              src={activeImage}
              alt={liveItem?.title || product.name}
              loading="lazy"
              onError={() => setImgBroken(true)}
              className="max-h-full max-w-full object-contain"
            />
          </a>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                {typeof rankIndex === "number" && (
                  <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-[#100d0c] px-2.5 font-mono text-xs font-bold text-[#ece0d8]">
                    #{rankIndex + 1}
                  </span>
                )}
                {product.badge && (
                  <span className="inline-flex rounded-full bg-[#c8101a]/12 px-3 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#c8101a]">
                    {product.badge}
                  </span>
                )}
                {showLivePriceBlock && activeInStock && !activeOutOfStock && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                    ✓ En stock
                  </span>
                )}
                {isES && activeOutOfStock && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-800 ring-1 ring-amber-300">
                    ⚠ Temporalmente sin stock
                  </span>
                )}
              </div>

              <h3 className="text-2xl font-black tracking-[-0.03em] text-[#100d0c] sm:text-[26px]">
                {product.name}
              </h3>
              <p className="text-sm font-semibold text-[#0a2a9c]">
                Ideal para: {product.bestFor}
              </p>

              {/* Strict Hybrid Live EUR Price Row (ES + live price_display ONLY) */}
              {showLivePriceBlock && (
                <div className="flex flex-wrap items-baseline gap-2.5 pt-1">
                  <span className="text-2xl font-black tracking-tight text-[#100d0c]">
                    {activePriceDisplay}
                  </span>
                  {showListPrice && (
                    <span className="text-sm font-semibold text-[#100d0c]/45 line-through">
                      {activeListPrice}
                    </span>
                  )}
                  {showDiscount && (
                    <span className="rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                      -{activeSavingsPct}%
                    </span>
                  )}
                </div>
              )}
            </div>

            <AmazonButton
              queryES={product.queryES}
              queryUS={product.queryUS}
              asinES={activeVariation?.asin || liveItem?.asin || product.asinES}
              asinUS={product.asinUS}
              hrefOverride={activeHrefOverride}
              productName={product.name}
              label="Ver en Amazon"
            />
          </div>

          {/* Interactive Variations Selector (GetVariations when variations.length > 1 in ES) */}
          {isES && variations.length > 1 && (
            <div className="mt-4 rounded-2xl border border-[#100d0c]/10 bg-[#faf6f3] p-3.5">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]/70">
                {variationDimensions.length > 0
                  ? `Variantes disponibles (${variationDimensions.join(" / ")})`
                  : "Formatos / variantes en Amazon.es"}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {variations.slice(0, 8).map((v) => {
                  const isSelected =
                    (activeVariation?.asin || liveItem?.asin) === v.asin;
                  return (
                    <button
                      key={v.asin}
                      type="button"
                      onClick={() => setSelectedVariationAsin(v.asin)}
                      className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                        isSelected
                          ? "bg-[#100d0c] text-[#ece0d8]"
                          : "border border-[#100d0c]/15 bg-white text-[#100d0c] hover:border-[#c8101a]"
                      }`}
                    >
                      <span>{v.label}</span>
                      {v.price_display && (
                        <span className="ml-1.5 opacity-80">· {v.price_display}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Out-of-Stock Amber Alert + Automatic In-Stock Alternatives via SearchItems */}
          {isES && activeOutOfStock && (
            <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50/90 p-4">
              <p className="text-xs font-black uppercase tracking-wider text-amber-900">
                Temporalmente sin stock en Amazon España
              </p>
              <p className="mt-1 text-xs leading-relaxed text-amber-900/85">
                Este modelo exacto figura sin disponibilidad inmediata ahora mismo. Puedes consultar
                vendedores alternativos o elegir una opción similar en stock:
              </p>
              {inStockAlternatives.length > 0 && (
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {inStockAlternatives.map((alt) => (
                    <a
                      key={alt.asin}
                      href={
                        alt.detail_page_url ||
                        `https://www.amazon.es/dp/${alt.asin}?tag=charlielingan-21`
                      }
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      className="flex items-center gap-3 rounded-xl border border-amber-200 bg-white p-2.5 transition-colors hover:border-[#c8101a]"
                    >
                      {(alt.image_medium_url || alt.image_large_url) && (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white p-1">
                          <img
                            src={alt.image_medium_url || alt.image_large_url || ""}
                            alt={alt.title || "Alternativa en stock"}
                            loading="lazy"
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-xs font-bold text-[#100d0c]">
                          {alt.title || alt.asin}
                        </p>
                        <div className="mt-1 flex items-center gap-2">
                          {alt.price_display && (
                            <span className="font-mono text-xs font-black text-[#c8101a]">
                              {alt.price_display}
                            </span>
                          )}
                          <span className="font-mono text-[10px] font-bold text-emerald-700">
                            ✓ En stock
                          </span>
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {(product.dimensionsSpec ||
        product.materialSpec ||
        product.ecosystemSpec ||
        product.lightOrMoistureSpec) && (
        <div className="mt-4 flex flex-wrap gap-2">
          {product.dimensionsSpec && (
            <span className="rounded-xl bg-[#f5ede7] px-3 py-1 font-mono text-xs font-bold text-[#100d0c]">
              Medidas: {product.dimensionsSpec}
            </span>
          )}
          {product.materialSpec && (
            <span className="rounded-xl bg-[#f5ede7] px-3 py-1 font-mono text-xs font-bold text-[#100d0c]">
              Material: {product.materialSpec}
            </span>
          )}
          {product.ecosystemSpec && (
            <span className="rounded-xl bg-[#f5ede7] px-3 py-1 font-mono text-xs font-bold text-[#100d0c]">
              Tipo: {product.ecosystemSpec}
            </span>
          )}
          {product.lightOrMoistureSpec && (
            <span className="rounded-xl bg-[#f5ede7] px-3 py-1 font-mono text-xs font-bold text-[#100d0c]">
              Microclima: {product.lightOrMoistureSpec}
            </span>
          )}
        </div>
      )}

      <p className="mt-4 text-[16px] leading-relaxed text-[#100d0c]/85">{product.analysis}</p>

      {!compact && product.keySpecs?.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {product.keySpecs.map((spec) => (
            <span
              key={spec}
              className="rounded-full border border-[#100d0c]/12 bg-[#faf6f3] px-3 py-1 text-xs font-semibold text-[#100d0c]/80"
            >
              {spec}
            </span>
          ))}
        </div>
      )}

      {!compact && (product.pros?.length > 0 || product.cons?.length > 0) && (
        <div className="mt-5 grid gap-4 border-t border-[#100d0c]/10 pt-5 sm:grid-cols-2">
          {product.pros?.length > 0 && (
            <div className="rounded-2xl bg-[#0a2a9c]/[0.05] p-4">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#0a2a9c]">
                Puntos fuertes
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-[#100d0c]/85">
                {product.pros.map((pro) => (
                  <li key={pro} className="flex gap-2">
                    <span className="font-black text-[#0a2a9c]">✓</span>
                    <span>{pro}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {product.cons?.length > 0 && (
            <div className="rounded-2xl bg-[#c8101a]/[0.05] p-4">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                Aspectos a valorar
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-[#100d0c]/85">
                {product.cons.map((con) => (
                  <li key={con} className="flex gap-2">
                    <span className="font-black text-[#c8101a]">–</span>
                    <span>{con}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#100d0c]/10 pt-4">
        <span className="text-xs text-[#100d0c]/60">
          {showLivePriceBlock && fetchedLabel
            ? `Precio y disponibilidad en Amazon.es al ${fetchedLabel}. Sujeto a cambios en Amazon.`
            : "Enlace directo geolocalizado · Comprueba disponibilidad y precio actualizado en Amazon."}
        </span>
        <AmazonButton
          queryES={product.queryES}
          queryUS={product.queryUS}
          asinES={activeVariation?.asin || liveItem?.asin || product.asinES}
          asinUS={product.asinUS}
          hrefOverride={activeHrefOverride}
          productName={product.name}
          label="Comprobar oferta"
        />
      </div>
    </article>
  );
}
