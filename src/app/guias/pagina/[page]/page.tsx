import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticleIndex } from "@/lib/articles";
import { SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>;
}): Promise<Metadata> {
  const { page } = await params;
  const pageNum = Number(page);
  if (!Number.isInteger(pageNum) || pageNum < 2) {
    return { title: "Página no encontrada", robots: { index: false, follow: false } };
  }

  return {
    title: `Guías y Comparativas — Página ${pageNum}`,
    description: `Archivo editorial de ${SITE_DOMAIN}, página ${pageNum}.`,
    alternates: { canonical: `${SITE_URL}/guias/pagina/${pageNum}/` },
    robots: { index: true, follow: true },
  };
}

export default async function GuiasPaginatedPage({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  const pageNum = Number(page);
  if (!Number.isInteger(pageNum) || pageNum < 2) notFound();

  const articles = getPublishedArticleIndex();
  const totalPages = Math.max(1, Math.ceil(articles.length / 24));
  if (pageNum > totalPages) notFound();

  return (
    <ClusterHubView
      title="Todas las guías y comparativas."
      description="Archivo editorial completo con todas las comparativas y guías publicadas activas en MiTerrario.top."
      articles={articles}
      basePath="/guias/"
      currentPage={pageNum}
      pageSize={24}
    />
  );
}
