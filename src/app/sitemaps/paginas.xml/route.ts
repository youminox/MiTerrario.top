import { getPublishedArticleIndex } from "@/lib/articles";
import { CLUSTERS, LAUNCH_DATE_ISO, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export function GET() {
  const published = getPublishedArticleIndex();
  const latest = published.reduce(
    (max, a) => (a.releaseAt > max ? a.releaseAt : max),
    LAUNCH_DATE_ISO
  );

  const staticUrls: { loc: string; lastmod: string; priority: string }[] = [
    { loc: `${SITE_URL}/`, lastmod: latest, priority: "1.0" },
    { loc: `${SITE_URL}/calculadora-terrario/`, lastmod: LAUNCH_DATE_ISO, priority: "0.9" },
    { loc: `${SITE_URL}/guias/`, lastmod: latest, priority: "0.8" },
    { loc: `${SITE_URL}/mapa-del-sitio/`, lastmod: latest, priority: "0.6" },
    { loc: `${SITE_URL}/carlos-eden-lingan-borja/`, lastmod: LAUNCH_DATE_ISO, priority: "0.7" },
    { loc: `${SITE_URL}/sobre-nosotros/`, lastmod: LAUNCH_DATE_ISO, priority: "0.6" },
    { loc: `${SITE_URL}/aviso-de-afiliados/`, lastmod: LAUNCH_DATE_ISO, priority: "0.4" },
    { loc: `${SITE_URL}/politica-de-privacidad/`, lastmod: LAUNCH_DATE_ISO, priority: "0.4" },
    { loc: `${SITE_URL}/terminos-y-condiciones/`, lastmod: LAUNCH_DATE_ISO, priority: "0.4" },
    { loc: `${SITE_URL}/aviso-legal/`, lastmod: LAUNCH_DATE_ISO, priority: "0.4" },
    ...CLUSTERS.map((c) => {
      const cLatest = published
        .filter((a) => a.cluster === c.id)
        .reduce((max, a) => (a.releaseAt > max ? a.releaseAt : max), LAUNCH_DATE_ISO);
      return {
        loc: `${SITE_URL}/categoria/${c.id}/`,
        lastmod: cLatest,
        priority: "0.85",
      };
    }),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticUrls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <priority>${u.priority}</priority>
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
