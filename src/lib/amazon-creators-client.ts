import { AMAZON_TAG_ES, AMAZON_TAG_US, type AmazonRegion } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

export interface AmazonLiveProduct {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at: string;
}

export interface AmazonLiveVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleRequest {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string;
  country?: AmazonRegion;
  partnerTag?: string;
}

export interface AmazonBundleResult {
  ok: boolean;
  live: boolean;
  country: AmazonRegion;
  partner_tag: string;
  items: Record<string, AmazonLiveProduct>;
  searches: Record<string, AmazonLiveProduct[]>;
  dimensions: string[];
  variations: AmazonLiveVariation[];
  reason?: string;
}

export interface AmazonVariationsResult {
  ok: boolean;
  live: boolean;
  dimensions: string[];
  variations: AmazonLiveVariation[];
  reason?: string;
}

const MEMORY_TTL_MS = 15 * 60 * 1000;
const MAX_ASINS_PER_CALL = 10;
const MAX_QUERIES_PER_CALL = 6;
const ASIN_RE = /^[A-Z0-9]{10}$/;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const itemCache = new Map<string, CacheEntry<AmazonLiveProduct>>();
const searchCache = new Map<string, CacheEntry<AmazonLiveProduct[]>>();
const variationCache = new Map<string, CacheEntry<{ dimensions: string[]; variations: AmazonLiveVariation[] }>>();
const inflightRequests = new Map<string, Promise<unknown>>();

function getCached<T>(map: Map<string, CacheEntry<T>>, key: string): T | undefined {
  const entry = map.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    map.delete(key);
    return undefined;
  }
  return entry.value;
}

function setCached<T>(map: Map<string, CacheEntry<T>>, key: string, value: T): void {
  map.set(key, { value, expiresAt: Date.now() + MEMORY_TTL_MS });
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

function dedupePromise<T>(key: string, factory: () => Promise<T>): Promise<T> {
  const existing = inflightRequests.get(key) as Promise<T> | undefined;
  if (existing) return existing;
  const p = factory().finally(() => {
    inflightRequests.delete(key);
  });
  inflightRequests.set(key, p);
  return p;
}

async function postAmazonProducts<T>(payload: Record<string, unknown>): Promise<T | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchAmazonBundle(
  request: AmazonBundleRequest
): Promise<AmazonBundleResult> {
  const country: AmazonRegion = request.country === "US" ? "US" : "ES";
  const partnerTag =
    request.partnerTag || (country === "ES" ? AMAZON_TAG_ES : AMAZON_TAG_US);

  // Strict Hybrid Mode: Creators API live catalog is active for ES only.
  if (country !== "ES") {
    return {
      ok: true,
      live: false,
      country,
      partner_tag: partnerTag,
      items: {},
      searches: {},
      dimensions: [],
      variations: [],
    };
  }

  const cleanAsins = Array.from(
    new Set(
      (request.asins || [])
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  );

  const cleanQueries = Array.from(
    new Set(
      (request.searchQueries || [])
        .map((q) => String(q || "").trim())
        .filter(Boolean)
    )
  );

  const cleanVarAsin =
    request.variationAsin && ASIN_RE.test(request.variationAsin.trim().toUpperCase())
      ? request.variationAsin.trim().toUpperCase()
      : "";

  const items: Record<string, AmazonLiveProduct> = {};
  const searches: Record<string, AmazonLiveProduct[]> = {};
  let dimensions: string[] = [];
  let variations: AmazonLiveVariation[] = [];

  const missingAsins: string[] = [];
  for (const asin of cleanAsins) {
    const hit = getCached(itemCache, `${country}:${asin}`);
    if (hit) items[asin] = hit;
    else missingAsins.push(asin);
  }

  const missingQueries: string[] = [];
  for (const q of cleanQueries) {
    const hit = getCached(searchCache, `${country}:${q.toLowerCase()}`);
    if (hit) searches[q] = hit;
    else missingQueries.push(q);
  }

  let needVarAsin = cleanVarAsin;
  if (cleanVarAsin) {
    const hit = getCached(variationCache, `${country}:${cleanVarAsin}`);
    if (hit) {
      dimensions = hit.dimensions;
      variations = hit.variations;
      needVarAsin = "";
    }
  }

  if (missingAsins.length === 0 && missingQueries.length === 0 && !needVarAsin) {
    const hasLive =
      Object.keys(items).length > 0 ||
      Object.values(searches).some((list) => list.length > 0) ||
      variations.length > 0;
    return {
      ok: true,
      live: hasLive,
      country,
      partner_tag: partnerTag,
      items,
      searches,
      dimensions,
      variations,
    };
  }

  const asinChunks = chunkArray(missingAsins, MAX_ASINS_PER_CALL);
  const queryChunks = chunkArray(missingQueries, MAX_QUERIES_PER_CALL);
  const batchCount = Math.max(asinChunks.length, queryChunks.length, needVarAsin ? 1 : 0);

  const batchPromises: Promise<void>[] = [];
  for (let i = 0; i < batchCount; i++) {
    const batchAsins = asinChunks[i] || [];
    const batchQueries = queryChunks[i] || [];
    const batchVarAsin = i === 0 ? needVarAsin : "";

    const dedupeKey = `bundle:${country}:${partnerTag}:${batchAsins.join(",")}|${batchQueries.join("||")}|${batchVarAsin}`;

    batchPromises.push(
      dedupePromise(dedupeKey, () =>
        postAmazonProducts<{
          ok?: boolean;
          live?: boolean;
          items?: Record<string, AmazonLiveProduct>;
          searches?: Record<string, AmazonLiveProduct[]>;
          dimensions?: string[];
          variations?: AmazonLiveVariation[];
        }>({
          action: "bundle",
          country,
          partner_tag: partnerTag,
          asins: batchAsins,
          search_queries: batchQueries,
          ...(batchVarAsin ? { variation_asin: batchVarAsin } : {}),
        })
      ).then((data) => {
        if (!data?.ok) return;
        if (data.items && typeof data.items === "object") {
          for (const [asin, prod] of Object.entries(data.items)) {
            if (prod?.asin) {
              items[asin] = prod;
              setCached(itemCache, `${country}:${asin}`, prod);
            }
          }
        }
        if (data.searches && typeof data.searches === "object") {
          for (const [q, list] of Object.entries(data.searches)) {
            const safeList = Array.isArray(list) ? list : [];
            searches[q] = safeList;
            setCached(searchCache, `${country}:${q.toLowerCase()}`, safeList);
            for (const prod of safeList) {
              if (prod?.asin) {
                setCached(itemCache, `${country}:${prod.asin}`, prod);
              }
            }
          }
        }
        if (batchVarAsin) {
          const dims = Array.isArray(data.dimensions) ? data.dimensions : [];
          const vars = Array.isArray(data.variations) ? data.variations : [];
          dimensions = dims;
          variations = vars;
          setCached(variationCache, `${country}:${batchVarAsin}`, {
            dimensions: dims,
            variations: vars,
          });
        }
      })
    );
  }

  await Promise.all(batchPromises);

  const hasLive =
    Object.keys(items).length > 0 ||
    Object.values(searches).some((list) => list.length > 0) ||
    variations.length > 0;

  return {
    ok: true,
    live: hasLive,
    country,
    partner_tag: partnerTag,
    items,
    searches,
    dimensions,
    variations,
  };
}

export async function fetchAmazonVariations(
  asin: string,
  country: AmazonRegion = "ES"
): Promise<AmazonVariationsResult> {
  const cleanAsin = String(asin || "").trim().toUpperCase();
  if (country !== "ES" || !ASIN_RE.test(cleanAsin)) {
    return { ok: true, live: false, dimensions: [], variations: [] };
  }

  const cached = getCached(variationCache, `${country}:${cleanAsin}`);
  if (cached) {
    return {
      ok: true,
      live: cached.variations.length > 0,
      dimensions: cached.dimensions,
      variations: cached.variations,
    };
  }

  const key = `variations:${country}:${cleanAsin}`;
  const data = await dedupePromise(key, () =>
    postAmazonProducts<{
      ok?: boolean;
      live?: boolean;
      dimensions?: string[];
      variations?: AmazonLiveVariation[];
      reason?: string;
    }>({
      action: "variations",
      country,
      partner_tag: AMAZON_TAG_ES,
      asin: cleanAsin,
    })
  );

  const dimensions = Array.isArray(data?.dimensions) ? data.dimensions : [];
  const variations = Array.isArray(data?.variations) ? data.variations : [];
  if (data?.ok) {
    setCached(variationCache, `${country}:${cleanAsin}`, { dimensions, variations });
  }

  return {
    ok: Boolean(data?.ok),
    live: variations.length > 0,
    dimensions,
    variations,
    reason: data?.reason,
  };
}

export async function fetchAmazonSearch(
  keywords: string,
  limit = 3,
  country: AmazonRegion = "ES"
): Promise<AmazonLiveProduct[]> {
  const cleanQ = String(keywords || "").trim();
  if (country !== "ES" || !cleanQ) return [];

  const cached = getCached(searchCache, `${country}:${cleanQ.toLowerCase()}`);
  if (cached) return cached.slice(0, limit);

  const key = `search:${country}:${cleanQ.toLowerCase()}:${limit}`;
  const data = await dedupePromise(key, () =>
    postAmazonProducts<{
      ok?: boolean;
      results?: AmazonLiveProduct[];
    }>({
      action: "search",
      country,
      partner_tag: AMAZON_TAG_ES,
      keywords: cleanQ,
      limit,
    })
  );

  const results = Array.isArray(data?.results) ? data.results : [];
  if (data?.ok) {
    setCached(searchCache, `${country}:${cleanQ.toLowerCase()}`, results);
  }
  return results.slice(0, limit);
}

export function formatAmazonTimestamp(iso?: string | null): string | null {
  if (!iso) return null;
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return null;
  }
}
