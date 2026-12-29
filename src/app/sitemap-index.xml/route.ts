import { getPublishedArticleIndex } from "@/lib/articles";
import { CLUSTERS, LAUNCH_DATE_ISO, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export function GET() {
  const published = getPublishedArticleIndex();
  const latestByCluster = new Map<string, string>();
  for (const a of published) {
    const prev = latestByCluster.get(a.cluster) || LAUNCH_DATE_ISO;
    if (a.releaseAt > prev) latestByCluster.set(a.cluster, a.releaseAt);
  }

  const globalLatest = published.reduce(
    (max, a) => (a.releaseAt > max ? a.releaseAt : max),
    LAUNCH_DATE_ISO
  );

  const entries: { loc: string; lastmod: string }[] = [
    { loc: `${SITE_URL}/sitemaps/paginas.xml`, lastmod: globalLatest },
    ...CLUSTERS.filter((c) => published.some((a) => a.cluster === c.id)).map((c) => ({
      loc: `${SITE_URL}/sitemaps/${c.id}.xml`,
      lastmod: latestByCluster.get(c.id) || LAUNCH_DATE_ISO,
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (e) => `  <sitemap>
    <loc>${e.loc}</loc>
    <lastmod>${e.lastmod}</lastmod>
  </sitemap>`
  )
  .join("\n")}
</sitemapindex>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
    },
  });
}
