import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-[75vh] items-center bg-[#ece0d8] pb-20 pt-32">
      <div className="wrap max-w-2xl text-center">
        <span className="inline-flex rounded-full bg-[#c8101a] px-4 py-1 font-mono text-xs font-bold uppercase tracking-wider text-white">
          Error 404
        </span>
        <h1 className="ravel-h mt-5 text-5xl sm:text-7xl">Página no encontrada.</h1>
        <p className="mt-5 text-base leading-relaxed text-[#100d0c]/75">
          El artículo o categoría que buscas no existe o todavía no se encuentra disponible.
          Puedes explorar nuestra calculadora de sustrato o el catálogo de guías activas.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/" className="btn text-base">
            Volver a la portada
          </Link>
          <Link
            href="/calculadora-terrario/"
            className="inline-flex min-h-[56px] items-center justify-center rounded-full border-2 border-[#100d0c] px-7 text-base font-black text-[#100d0c] hover:bg-[#100d0c] hover:text-white"
          >
            Ir a la Calculadora
          </Link>
        </div>
      </div>
    </section>
  );
}
