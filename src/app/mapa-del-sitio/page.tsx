import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticleIndex } from "@/lib/articles";
import { CLUSTERS, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Mapa del Sitio`,
  description: `Índice HTML completo de páginas, categorías y artículos publicados activos en ${SITE_DOMAIN}.`,
  alternates: { canonical: `${SITE_URL}/mapa-del-sitio/` },
};

export default function MapaDelSitioPage() {
  const published = getPublishedArticleIndex();

  return (
    <section className="bg-[#ece0d8] pb-20 pt-28 sm:pt-32">
      <div className="wrap max-w-5xl space-y-10">
        <header className="rounded-[2rem] bg-[#100d0c] p-8 text-[#ece0d8] sm:p-12">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            Índice HTML Rastreable
          </span>
          <h1 className="mt-4 font-black tracking-[-0.05em] text-white text-4xl sm:text-6xl">
            Mapa del sitio.
          </h1>
          <p className="mt-4 text-base text-[#ece0d8]/80">
            Acceso directo a la portada, calculadora, categorías temáticas y los{" "}
            <strong>{published.length}</strong> artículos publicados activos en {SITE_DOMAIN}.
          </p>
        </header>

        <div className="rounded-[2rem] border border-[#100d0c]/15 bg-white p-7 sm:p-10">
          <h2 className="ravel-h text-2xl sm:text-3xl">Páginas Principales y Legales.</h2>
          <ul className="mt-4 grid gap-2.5 sm:grid-cols-2 md:grid-cols-3 text-sm font-bold">
            <li><Link href="/" className="hover:text-[#c8101a]">Inicio ({SITE_DOMAIN})</Link></li>
            <li><Link href="/calculadora-terrario/" className="hover:text-[#c8101a]">Calculadora de Sustrato y Materiales</Link></li>
            <li><Link href="/guias/" className="hover:text-[#c8101a]">Archivo de Guías y Comparativas</Link></li>
            <li><Link href="/carlos-eden-lingan-borja/" className="hover:text-[#c8101a]">Propietario: Carlos Eden Lingan Borja</Link></li>
            <li><Link href="/sobre-nosotros/" className="hover:text-[#c8101a]">Sobre Nosotros y Metodología</Link></li>
            <li><Link href="/aviso-de-afiliados/" className="hover:text-[#c8101a]">Aviso de Afiliados de Amazon</Link></li>
            <li><Link href="/politica-de-privacidad/" className="hover:text-[#c8101a]">Política de Privacidad</Link></li>
            <li><Link href="/terminos-y-condiciones/" className="hover:text-[#c8101a]">Términos y Condiciones</Link></li>
            <li><Link href="/aviso-legal/" className="hover:text-[#c8101a]">Aviso Legal y Contacto</Link></li>
          </ul>
        </div>

        <div className="space-y-6">
          {CLUSTERS.map((cluster) => {
            const items = published.filter((a) => a.cluster === cluster.id);
            return (
              <div
                key={cluster.id}
                className="rounded-[2rem] border border-[#100d0c]/15 bg-white p-7 sm:p-9"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="ravel-h text-2xl sm:text-3xl">
                    <Link href={`/categoria/${cluster.id}/`} className="hover:text-[#c8101a]">
                      {cluster.name}.
                    </Link>
                  </h2>
                  <span className="rounded-full bg-[#ece0d8] px-3 py-1 font-mono text-xs font-bold">
                    {items.length} artículos activos
                  </span>
                </div>
                <ul className="mt-4 grid gap-2 sm:grid-cols-2 text-sm">
                  {items.map((item) => (
                    <li key={item.slug}>
                      <Link
                        href={`/${item.slug}/`}
                        className="font-semibold text-[#100d0c]/85 hover:text-[#c8101a] hover:underline"
                      >
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
