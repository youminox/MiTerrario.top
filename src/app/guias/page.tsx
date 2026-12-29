import type { Metadata } from "next";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Todas las Guías y Comparativas de Terrarios`,
  description: `Archivo editorial completo de ${SITE_DOMAIN}: rankings de terrarios de cristal, kits DIY, sustratos, luces LED, herramientas en miniatura y guías de cuidado.`,
  alternates: { canonical: `${SITE_URL}/guias/` },
};

export default function GuiasPage() {
  const articles = getPublishedArticleIndex();
  return (
    <ClusterHubView
      title="Todas las guías y comparativas."
      description="Explora todas las comparativas comerciales de productos reales en Amazon y nuestras guías botánicas paso a paso sobre plantas, sustratos, condensación, iluminación LED y paisajismo interior."
      articles={articles}
      basePath="/guias/"
      currentPage={1}
      pageSize={24}
    />
  );
}
