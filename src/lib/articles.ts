import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { ArticleCardDTO, ArticleData, SeoStatus, TransactionalSubtype } from "@/lib/types";
import { LAUNCH_DATE_ISO } from "@/lib/site";

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const INDEX_FILE = path.join(ROOT, "data", "article-index.json");
const PUBLIC_DIR = path.join(ROOT, "public");
const MAX_IMAGE_BYTES = 100 * 1024;

export function getTodayIso(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/**
 * Evaluates dynamically whether an article is currently published & indexable.
 * - Day-1 "indexed" articles are always published.
 * - Scheduled "vault" articles unlock automatically once todayIso >= releaseAt
 *   (unless paused via VAULT_DRIP_DISABLED="true" or VAULT_PAUSE_UNTIL="YYYY-MM-DD").
 */
export function isArticlePublished(
  article: { seoStatus?: SeoStatus; releaseAt?: string },
  now: Date | string = new Date()
): boolean {
  const todayIso = typeof now === "string" ? now.slice(0, 10) : getTodayIso(now);
  const status = article.seoStatus ?? "indexed";
  if (status === "indexed") return true;
  if (status !== "vault" || !article.releaseAt) return false;
  if (process.env.VAULT_DRIP_DISABLED === "true") return false;
  const pauseUntil = (process.env.VAULT_PAUSE_UNTIL || "").trim();
  if (pauseUntil && todayIso < pauseUntil) return false;
  return todayIso >= article.releaseAt;
}

function hasValidLocalWebp(imgPath?: string | null): boolean {
  if (!imgPath || typeof imgPath !== "string") return false;
  const clean = imgPath.replace(/^\/+/, "");
  const abs = path.join(PUBLIC_DIR, clean);
  if (!fs.existsSync(abs)) return false;
  try {
    const stat = fs.statSync(abs);
    return stat.size > 0 && stat.size < MAX_IMAGE_BYTES;
  } catch {
    return false;
  }
}

let cachedRawIndex: ArticleCardDTO[] | null = null;

function normalizeIndexEntry(a: Partial<ArticleCardDTO> & { slug: string }): ArticleCardDTO {
  const type = a.type === "transactional" ? "transactional" : "informational";
  const validImage =
    type === "transactional" && a.requiresImage && hasValidLocalWebp(a.image)
      ? a.image || null
      : null;
  const releaseAt = a.releaseAt || a.publishedAt || LAUNCH_DATE_ISO;
  return {
    slug: a.slug,
    type,
    transactionalSubtype:
      type === "transactional"
        ? ((a.transactionalSubtype as TransactionalSubtype) || "top-ranking")
        : null,
    cluster: a.cluster || "terrarios-de-vidrio",
    title: a.title || a.slug,
    metaDescription: a.metaDescription || "",
    primaryKeyword: a.primaryKeyword || a.title || a.slug,
    wordCount: a.wordCount || 0,
    requiresImage: Boolean(a.requiresImage && validImage),
    image: validImage,
    imageWidth: validImage ? a.imageWidth || 840 : null,
    imageHeight: validImage ? a.imageHeight || 560 : null,
    imageAlt: validImage ? a.imageAlt || a.title || a.slug : null,
    readTime: a.readTime || `${Math.max(4, Math.ceil((a.wordCount || 1100) / 210))} min de lectura`,
    seoStatus: a.seoStatus === "vault" ? "vault" : "indexed",
    releaseAt,
    publishedAt: a.publishedAt || releaseAt,
    updatedAt: a.updatedAt || releaseAt,
  };
}

export function getAllArticleIndex(): ArticleCardDTO[] {
  if (cachedRawIndex) return cachedRawIndex;

  if (fs.existsSync(INDEX_FILE)) {
    try {
      const raw = JSON.parse(fs.readFileSync(INDEX_FILE, "utf8")) as ArticleCardDTO[];
      if (Array.isArray(raw) && raw.length > 0) {
        cachedRawIndex = raw.map(normalizeIndexEntry);
        return cachedRawIndex;
      }
    } catch {
      // fall through
    }
  }

  if (!fs.existsSync(ARTICLES_DIR)) return [];
  const files = fs
    .readdirSync(ARTICLES_DIR)
    .filter((f) => f.endsWith(".json"))
    .sort();

  const list: ArticleCardDTO[] = [];
  for (const file of files) {
    try {
      const parsed = JSON.parse(
        fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8")
      ) as ArticleData;
      if (parsed && parsed.slug) {
        list.push(normalizeIndexEntry(parsed));
      }
    } catch {
      // ignore invalid
    }
  }
  cachedRawIndex = list;
  return cachedRawIndex;
}

export function getPublishedArticleIndex(now: Date = new Date()): ArticleCardDTO[] {
  return getAllArticleIndex().filter((a) => isArticlePublished(a, now));
}

export function getPublishedArticlesByCluster(
  clusterId: string,
  now: Date = new Date()
): ArticleCardDTO[] {
  return getPublishedArticleIndex(now)
    .filter((a) => a.cluster === clusterId)
    .sort((a, b) => {
      if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
      if (a.type !== b.type) return a.type === "transactional" ? -1 : 1;
      return b.releaseAt.localeCompare(a.releaseAt);
    });
}

export function getFeaturedTransactionalArticlesWithImages(
  limit = 20,
  now: Date = new Date()
): ArticleCardDTO[] {
  return getPublishedArticleIndex(now)
    .filter((a) => a.type === "transactional" && a.requiresImage && Boolean(a.image))
    .slice(0, limit);
}

export function getFeaturedInformationalArticles(
  limit = 8,
  now: Date = new Date()
): ArticleCardDTO[] {
  return getPublishedArticleIndex(now)
    .filter((a) => a.type === "informational")
    .slice(0, limit);
}

export function getAllArticleSlugs(): string[] {
  return getAllArticleIndex().map((a) => a.slug);
}

export function getArticleBySlug(slug: string): ArticleData | null {
  const safe = slug.replace(/[^a-z0-9-]/gi, "");
  if (!safe || safe !== slug) return null;
  const fp = path.join(ARTICLES_DIR, `${safe}.json`);
  if (!fs.existsSync(fp)) return null;
  try {
    const parsed = JSON.parse(fs.readFileSync(fp, "utf8")) as ArticleData;
    const validImg =
      parsed.type === "transactional" &&
      parsed.requiresImage &&
      hasValidLocalWebp(parsed.image)
        ? parsed.image
        : null;
    return {
      ...parsed,
      requiresImage: Boolean(parsed.requiresImage && validImg),
      image: validImg,
      imageWidth: validImg ? parsed.imageWidth || 840 : null,
      imageHeight: validImg ? parsed.imageHeight || 560 : null,
      imageAlt: validImg ? parsed.imageAlt || parsed.title : null,
    };
  } catch {
    return null;
  }
}

export function getDynamicRelatedArticles(
  article: { slug: string; cluster: string; type: "informational" | "transactional"; relatedSlugs?: string[] },
  limit = 6,
  now: Date = new Date()
): ArticleCardDTO[] {
  const published = getPublishedArticleIndex(now);
  const bySlug = new Map(published.map((a) => [a.slug, a]));
  const picked: ArticleCardDTO[] = [];
  const seen = new Set<string>([article.slug]);

  for (const s of article.relatedSlugs || []) {
    const hit = bySlug.get(s);
    if (hit && !seen.has(hit.slug)) {
      picked.push(hit);
      seen.add(hit.slug);
    }
    if (picked.length >= limit) return picked;
  }

  // Same-cluster complementary articles (transactional <-> informational first)
  const sameCluster = published.filter((a) => a.cluster === article.cluster && !seen.has(a.slug));
  sameCluster.sort((a, b) => {
    const aDiff = a.type !== article.type ? 0 : 1;
    const bDiff = b.type !== article.type ? 0 : 1;
    if (aDiff !== bDiff) return aDiff - bDiff;
    if (a.requiresImage !== b.requiresImage) return a.requiresImage ? -1 : 1;
    return b.releaseAt.localeCompare(a.releaseAt);
  });

  for (const item of sameCluster) {
    picked.push(item);
    seen.add(item.slug);
    if (picked.length >= limit) return picked;
  }

  // Fill from other clusters if needed
  for (const item of published) {
    if (!seen.has(item.slug)) {
      picked.push(item);
      seen.add(item.slug);
    }
    if (picked.length >= limit) break;
  }

  return picked;
}
