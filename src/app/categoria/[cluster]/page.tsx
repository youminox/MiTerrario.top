import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClusterHubView from "@/components/ClusterHubView";
import { getPublishedArticlesByCluster } from "@/lib/articles";
import { CLUSTERS, getClusterById, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export function generateStaticParams() {
  return CLUSTERS.map((c) => ({ cluster: c.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cluster: string }>;
}): Promise<Metadata> {
  const { cluster: clusterId } = await params;
  const cluster = getClusterById(clusterId);
  if (!cluster) return { title: "Categoría no encontrada", robots: { index: false, follow: false } };

  const canonical = `${SITE_URL}/categoria/${cluster.id}/`;
  return {
    title: `${cluster.name} — Guías y Comparativas`,
    description: cluster.description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      locale: "es_ES",
      url: canonical,
      title: cluster.name,
      description: cluster.description,
    },
  };
}

export default async function ClusterPage({
  params,
}: {
  params: Promise<{ cluster: string }>;
}) {
  const { cluster: clusterId } = await params;
  const cluster = getClusterById(clusterId);
  if (!cluster) notFound();

  const articles = getPublishedArticlesByCluster(cluster.id);
  return (
    <ClusterHubView
      cluster={cluster}
      title={cluster.name}
      description={cluster.description}
      articles={articles}
      basePath={`/categoria/${cluster.id}/`}
      currentPage={1}
      pageSize={24}
    />
  );
}
