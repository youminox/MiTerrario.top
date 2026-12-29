import { getPublishedArticlesByCluster } from "@/lib/articles";
import { getClusterById, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function GET(
  _req: Request,
  context: { params: Promise<{ cluster: string }> }
) {
  const { cluster: raw } = await context.params;
  const clusterId = raw.replace(/\.xml$/i, "");
  const cluster = getClusterById(clusterId);

  if (!cluster) {
    return new Response("Not Found", { status: 404 });
  }

  const articles = getPublishedArticlesByCluster(cluster.id);

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${articles
  .map(
    (a) => `  <url>
    <loc>${SITE_URL}/${a.slug}/</loc>
    <lastmod>${a.releaseAt}</lastmod>
    <priority>${a.type === "transactional" ? "0.85" : "0.75"}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
    },
  });
}
