"use client";

import { useEffect, useMemo, useState } from "react";
import type { ArticleProduct } from "@/lib/types";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundle,
  fetchAmazonSearch,
  fetchAmazonVariations,
  formatAmazonTimestamp,
  type AmazonLiveProduct,
  type AmazonLiveVariation,
} from "@/lib/amazon-creators-client";
import AmazonProductCard from "@/components/AmazonProductCard";
import AmazonButton from "@/components/AmazonButton";

interface AmazonLiveComparisonBlockProps {
  products: ArticleProduct[];
  compact?: boolean;
  showRank?: boolean;
  singleProductMode?: boolean;
}

interface VariationState {
  dimensions: string[];
  variations: AmazonLiveVariation[];
}

export default function AmazonLiveComparisonBlock({
  products,
  compact = false,
  showRank = true,
  singleProductMode = false,
}: AmazonLiveComparisonBlockProps) {
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [liveItemsByAsin, setLiveItemsByAsin] = useState<Record<string, AmazonLiveProduct>>({});
  const [liveSearches, setLiveSearches] = useState<Record<string, AmazonLiveProduct[]>>({});
  const [variationsByAsin, setVariationsByAsin] = useState<Record<string, VariationState>>({});
  const [hasLiveData, setHasLiveData] = useState(false);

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

  const productSignature = useMemo(
    () => products.map((p) => `${p.asinES || ""}|${p.queryES}`).join(";;"),
    [products]
  );

  useEffect(() => {
    let cancelled = false;

    if (region !== "ES" || products.length === 0) {
      setHasLiveData(false);
      return;
    }

    async function loadLive() {
      const asins = products.map((p) => p.asinES || "").filter(Boolean);
      const searchQueries = products
        .filter((p) => !p.asinES && p.queryES)
        .map((p) => p.queryES);

      const firstAsin = products[0]?.asinES || undefined;
      const bundle = await fetchAmazonBundle({
        asins,
        searchQueries,
        variationAsin: firstAsin,
        country: "ES",
      });

      if (cancelled) return;

      setLiveItemsByAsin(bundle.items);
      setLiveSearches(bundle.searches);
      setHasLiveData(bundle.live);

      const nextVars: Record<string, VariationState> = {};
      if (firstAsin && bundle.variations.length > 0) {
        nextVars[firstAsin] = {
          dimensions: bundle.dimensions,
          variations: bundle.variations,
        };
      }

      // Resolve primary ASINs for variations (top product, or up to 2 products)
      const resolvedTopAsins: string[] = [];
      for (let i = 0; i < Math.min(products.length, singleProductMode ? 1 : 2); i++) {
        const p = products[i];
        const live =
          (p.asinES && bundle.items[p.asinES]) ||
          bundle.searches[p.queryES]?.find((x) => x.in_stock) ||
          bundle.searches[p.queryES]?.[0] ||
          null;
        if (live?.asin && !nextVars[live.asin]) {
          resolvedTopAsins.push(live.asin);
        }
      }

      if (resolvedTopAsins.length > 0) {
        const varResults = await Promise.all(
          resolvedTopAsins.map(async (asin) => ({
            asin,
            res: await fetchAmazonVariations(asin, "ES"),
          }))
        );
        if (cancelled) return;
        for (const { asin, res } of varResults) {
          if (res.variations.length > 1) {
            nextVars[asin] = {
              dimensions: res.dimensions,
              variations: res.variations,
            };
          }
        }
      }

      if (Object.keys(nextVars).length > 0) {
        setVariationsByAsin((prev) => ({ ...prev, ...nextVars }));
      }

      // If any ASIN-bound product is out of stock and didn't have search alternatives, fetch them
      const oosProducts = products.filter(
        (p) => p.asinES && bundle.items[p.asinES]?.is_out_of_stock && !bundle.searches[p.queryES]
      );
      if (oosProducts.length > 0) {
        const altEntries = await Promise.all(
          oosProducts.slice(0, 3).map(async (p) => ({
            q: p.queryES,
            results: await fetchAmazonSearch(p.queryES, 3, "ES"),
          }))
        );
        if (cancelled) return;
        setLiveSearches((prev) => {
          const updated = { ...prev };
          for (const entry of altEntries) {
            updated[entry.q] = entry.results;
          }
          return updated;
        });
      }
    }

    loadLive();
    return () => {
      cancelled = true;
    };
  }, [region, productSignature, singleProductMode, products]);

  const resolvedRows = useMemo(() => {
    return products.map((product) => {
      if (region !== "ES") {
        return {
          product,
          liveItem: null as AmazonLiveProduct | null,
          alternatives: [] as AmazonLiveProduct[],
          variations: [] as AmazonLiveVariation[],
          variationDimensions: [] as string[],
        };
      }
      const searchHits = liveSearches[product.queryES] || [];
      const liveItem =
        (product.asinES && liveItemsByAsin[product.asinES]) ||
        searchHits.find((item) => item.in_stock && !item.is_out_of_stock) ||
        searchHits[0] ||
        null;
      const varEntry = liveItem?.asin ? variationsByAsin[liveItem.asin] : undefined;

      return {
        product,
        liveItem,
        alternatives: searchHits,
        variations: varEntry?.variations || [],
        variationDimensions: varEntry?.dimensions || [],
      };
    });
  }, [products, region, liveItemsByAsin, liveSearches, variationsByAsin]);

  const latestFetchedAt = useMemo(() => {
    if (region !== "ES") return null;
    for (const row of resolvedRows) {
      if (row.liveItem?.price_display && row.liveItem?.fetched_at) {
        return formatAmazonTimestamp(row.liveItem.fetched_at);
      }
    }
    return null;
  }, [region, resolvedRows]);

  const anyLivePrice = useMemo(
    () => region === "ES" && resolvedRows.some((r) => Boolean(r.liveItem?.price_display)),
    [region, resolvedRows]
  );

  if (products.length === 0) return null;

  return (
    <div className="space-y-5">
      {/* Control Bar: Live Region Status + View Toggle (Tarjetas / Tabla Comparativa) */}
      {products.length >= 2 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#100d0c]/12 bg-white/80 px-4 py-3">
          <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[#100d0c]/75">
            {region === "ES" && hasLiveData ? (
              <>
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
                <span>Amazon.es · Catálogo en directo</span>
              </>
            ) : region === "ES" ? (
              <span>Amazon España (EUR)</span>
            ) : (
              <span>Amazon USA / Latam</span>
            )}
          </div>

          <div
            role="group"
            aria-label="Cambiar vista de comparación"
            className="inline-flex rounded-full border border-[#100d0c]/15 bg-[#ece0d8] p-1 text-xs font-black"
          >
            <button
              type="button"
              onClick={() => setViewMode("cards")}
              className={`rounded-full px-3.5 py-1.5 transition-colors ${
                viewMode === "cards"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/75 hover:text-[#100d0c]"
              }`}
            >
              Tarjetas
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`rounded-full px-3.5 py-1.5 transition-colors ${
                viewMode === "table"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/75 hover:text-[#100d0c]"
              }`}
            >
              Tabla Comparativa
            </button>
          </div>
        </div>
      )}

      {viewMode === "cards" ? (
        <div className="space-y-6">
          {resolvedRows.map((row, idx) => (
            <AmazonProductCard
              key={row.product.name}
              product={row.product}
              rankIndex={showRank ? idx : undefined}
              compact={compact}
              region={region}
              liveItem={row.liveItem}
              alternatives={row.alternatives}
              variations={row.variations}
              variationDimensions={row.variationDimensions}
            />
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-[#100d0c]/15 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead className="bg-[#100d0c] text-[#ece0d8]">
                <tr>
                  <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">Modelo</th>
                  <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">Ideal para</th>
                  <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">
                    Especificación
                  </th>
                  {anyLivePrice && (
                    <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase">
                      Amazon.es
                    </th>
                  )}
                  <th className="px-4 py-3.5 font-mono text-xs font-bold uppercase text-right">
                    Enlace
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#100d0c]/10">
                {resolvedRows.map((row, idx) => {
                  const img =
                    region === "ES"
                      ? row.liveItem?.image_medium_url || row.liveItem?.image_large_url || null
                      : null;
                  const specText =
                    row.product.dimensionsSpec ||
                    row.product.materialSpec ||
                    row.product.ecosystemSpec ||
                    row.product.keySpecs?.[0] ||
                    "—";
                  return (
                    <tr key={row.product.name} className="hover:bg-[#faf5f2]">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          {img && (
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#100d0c]/10 bg-white p-1.5">
                              <img
                                src={img}
                                alt={row.product.name}
                                loading="lazy"
                                className="max-h-full max-w-full object-contain"
                              />
                            </div>
                          )}
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              {showRank && (
                                <span className="font-mono text-xs font-black text-[#c8101a]">
                                  #{idx + 1}
                                </span>
                              )}
                              {row.product.badge && (
                                <span className="rounded-full bg-[#c8101a]/12 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#c8101a]">
                                  {row.product.badge}
                                </span>
                              )}
                            </div>
                            <p className="mt-1 font-black text-[#100d0c]">{row.product.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="max-w-[220px] px-4 py-4 text-xs leading-relaxed text-[#100d0c]/80">
                        {row.product.bestFor}
                      </td>
                      <td className="px-4 py-4 font-mono text-xs text-[#100d0c]/80">{specText}</td>
                      {anyLivePrice && (
                        <td className="px-4 py-4">
                          {row.liveItem?.price_display ? (
                            <div className="space-y-1">
                              <div className="flex items-baseline gap-1.5">
                                <span className="font-black text-[#100d0c]">
                                  {row.liveItem.price_display}
                                </span>
                                {row.liveItem.list_price_display &&
                                  row.liveItem.list_price_display !==
                                    row.liveItem.price_display && (
                                    <span className="text-[11px] text-[#100d0c]/45 line-through">
                                      {row.liveItem.list_price_display}
                                    </span>
                                  )}
                              </div>
                              <div className="flex flex-wrap items-center gap-1">
                                {typeof row.liveItem.savings_percentage === "number" &&
                                  row.liveItem.savings_percentage >= 3 && (
                                    <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                                      -{row.liveItem.savings_percentage}%
                                    </span>
                                  )}
                                {row.liveItem.is_out_of_stock ? (
                                  <span className="font-mono text-[10px] font-bold text-amber-800">
                                    Sin stock
                                  </span>
                                ) : (
                                  row.liveItem.in_stock && (
                                    <span className="font-mono text-[10px] font-bold text-emerald-700">
                                      ✓ En stock
                                    </span>
                                  )
                                )}
                              </div>
                            </div>
                          ) : (
                            <span className="text-xs text-[#100d0c]/55">Consultar</span>
                          )}
                        </td>
                      )}
                      <td className="px-4 py-4 text-right">
                        <AmazonButton
                          queryES={row.product.queryES}
                          queryUS={row.product.queryUS}
                          asinES={row.liveItem?.asin || row.product.asinES}
                          asinUS={row.product.asinUS}
                          hrefOverride={region === "ES" ? row.liveItem?.detail_page_url : null}
                          productName={row.product.name}
                          label="Ver oferta"
                          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-[#c8101a] px-4 py-2 text-xs font-black text-white transition-colors hover:bg-[#a90c15]"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {anyLivePrice && latestFetchedAt && (
            <p className="border-t border-[#100d0c]/10 bg-[#faf6f3] px-4 py-2.5 text-[11px] text-[#100d0c]/65">
              Precios y disponibilidad de Amazon.es consultados el {latestFetchedAt}. Los precios
              pueden cambiar en Amazon.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
