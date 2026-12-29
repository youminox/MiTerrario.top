"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export default function RavelTerrariumShowcaseSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const visual1Ref = useRef<HTMLDivElement | null>(null);
  const visual2Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const path = pathRef.current;
    const svg = svgRef.current;
    if (!section || !path || !svg) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let totalLen = 0;
    let secTop = 0;
    let secHeight = 1;
    let rafId = 0;

    function buildThread() {
      if (!section || !path || !svg || !visual1Ref.current || !visual2Ref.current) return;
      const rect = section.getBoundingClientRect();
      const W = rect.width;
      const H = rect.height;
      secTop = rect.top + window.scrollY;
      secHeight = Math.max(1, H);

      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const strokeW = Math.max(5, W * 0.0065);
      path.setAttribute("stroke-width", strokeW.toFixed(2));

      const isMobile = W <= 760;
      const startX = isMobile ? W - 9 : W - 26;

      const r1 = visual1Ref.current.getBoundingClientRect();
      const r2 = visual2Ref.current.getBoundingClientRect();
      const p1 = { x: r1.left - rect.left + r1.width / 2, y: r1.top - rect.top + r1.height / 2 };
      const p2 = { x: r2.left - rect.left + r2.width / 2, y: r2.top - rect.top + r2.height / 2 };

      const pts: { x: number; y: number }[] = isMobile
        ? [
            { x: startX, y: 0 },
            p1,
            { x: startX, y: p1.y + (p2.y - p1.y) * 0.45 },
            p2,
            { x: startX, y: H },
          ]
        : [
            { x: startX, y: 0 },
            p1,
            p2,
            { x: W * 0.5, y: H },
          ];

      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const m = (b.y - a.y) * 0.55;
        d += ` C ${a.x.toFixed(1)} ${(a.y + m).toFixed(1)}, ${b.x.toFixed(1)} ${(b.y - m).toFixed(
          1
        )}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      }

      path.setAttribute("d", d);
      totalLen = path.getTotalLength();
      path.style.strokeDasharray = `${totalLen}`;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
      } else {
        updateDash();
      }
    }

    function updateDash() {
      if (!path || totalLen <= 0) return;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
        return;
      }
      const prog = clamp((window.scrollY + window.innerHeight * 0.72 - secTop) / secHeight, 0, 1);
      path.style.strokeDashoffset = `${(totalLen * (1 - prog)).toFixed(1)}`;
    }

    function onScroll() {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateDash);
    }

    buildThread();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", buildThread, { passive: true });
    window.addEventListener("load", buildThread, { passive: true });
    document.fonts?.ready.then(buildThread).catch(() => {});

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", buildThread);
      window.removeEventListener("load", buildThread);
    };
  }, []);

  return (
    <section id="urnas" ref={sectionRef}>
      {/* Self-drawing Continuous Crimson Botanical Thread */}
      <svg id="yarn" ref={svgRef} aria-hidden="true">
        <path
          ref={pathRef}
          fill="none"
          stroke="#c8101a"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="showcase-inner">
        <h2 className="ravel-h" style={{ fontSize: "clamp(46px, 8.6vw, 160px)" }}>
          Dos mundos.
          <br />
          Un solo cristal.
        </h2>

        {/* Row 1: Closed Self-Sustaining Terrarium */}
        <article id="urnas-cerradas" className="row">
          <div ref={visual1Ref} className="row-visual">
            <svg
              viewBox="0 0 600 600"
              width="1000"
              height="1000"
              className="h-auto w-full max-w-[520px] drop-shadow-[0_24px_38px_rgba(16,13,12,0.18)]"
              role="img"
              aria-label="Ilustración técnica de un terrario cerrado eterno en frasco de cristal con tapa de corcho y cinco capas de drenaje, carbón activado, musgo y plantas tropicales"
            >
              <rect
                x="44"
                y="64"
                width="512"
                height="472"
                rx="34"
                fill="#f7efe8"
                stroke="#100d0c"
                strokeWidth="5"
              />
              {/* Cork Lid */}
              <rect x="215" y="102" width="170" height="46" rx="10" fill="#a8794f" stroke="#100d0c" strokeWidth="5" />
              {/* Glass Vessel */}
              <path
                d="M210 148 L390 148 C448 168 468 238 468 320 C468 418 430 474 378 486 L222 486 C170 474 132 418 132 320 C132 238 152 168 210 148 Z"
                fill="#ffffff"
                fillOpacity="0.65"
                stroke="#100d0c"
                strokeWidth="6"
              />
              {/* LECA drainage layer */}
              <path d="M168 430 L432 430 C418 465 396 479 374 483 L226 483 C204 479 182 465 168 430 Z" fill="#8a5a3a" />
              {/* Charcoal filtration seam */}
              <rect x="155" y="406" width="290" height="24" rx="6" fill="#181513" />
              {/* Tropical soil mound */}
              <path d="M144 370 Q300 328 456 372 L446 408 L154 408 Z" fill="#523826" />
              {/* Moss & Fittonia interior */}
              <ellipse cx="235" cy="352" rx="68" ry="26" fill="#32593a" />
              <ellipse cx="355" cy="356" rx="74" ry="24" fill="#46734d" />
              <path d="M300 345 C270 295 250 250 278 228 C302 252 305 292 300 345 Z" fill="#24472c" />
              <path d="M300 345 C332 292 355 248 328 224 C306 250 298 292 300 345 Z" fill="#366640" />
              <circle cx="298" cy="316" r="14" fill="#c8101a" />
              {/* Condensation droplets */}
              <circle cx="194" cy="242" r="7" fill="#0a2a9c" fillOpacity="0.45" />
              <circle cx="212" cy="212" r="5" fill="#0a2a9c" fillOpacity="0.35" />
              <circle cx="408" cy="252" r="8" fill="#0a2a9c" fillOpacity="0.45" />
              <circle cx="388" cy="214" r="5" fill="#0a2a9c" fillOpacity="0.35" />

              <rect x="172" y="498" width="256" height="32" rx="16" fill="#100d0c" />
              <text
                x="300"
                y="519"
                textAnchor="middle"
                fill="#ece0d8"
                fontSize="14"
                fontWeight="900"
                fontFamily="monospace"
              >
                CICLO CERRADO · 5 CAPAS
              </text>
            </svg>
          </div>

          <div className="row-copy">
            <h3>El Eterno.</h3>
            <p>
              Biosferas cerradas con corcho, junta hermética o control automatizado como el biOrb
              AIR 60. Reciclan su propia humedad durante meses para cuidar musgos vivos, Fittonias
              y mini helechos con mantenimiento mínimo.
            </p>
            <div className="mt-7 flex flex-wrap gap-4">
              <Link href="/mejores-terrarios-cerrados-eternos/" className="btn text-base">
                Ver terrarios cerrados
              </Link>
              <a href="#calculadora" className="more">
                Calcular capas exactas
              </a>
            </div>
          </div>
        </article>

        {/* Row 2: Geometric Wardian Prism */}
        <article id="urnas-geometricas" className="row">
          <div
            ref={visual2Ref}
            className="row-visual row-second-visual"
            style={{ order: 2 }}
          >
            <svg
              viewBox="0 0 600 600"
              width="1000"
              height="1000"
              className="h-auto w-full max-w-[520px] drop-shadow-[0_24px_38px_rgba(16,13,12,0.18)]"
              role="img"
              aria-label="Ilustración técnica de un terrario geométrico estilo casa Wardian en vidrio y estructura de cobre y estaño negro"
            >
              <rect
                x="44"
                y="64"
                width="512"
                height="472"
                rx="34"
                fill="#100d0c"
                stroke="#100d0c"
                strokeWidth="5"
              />
              {/* Warm ochre architectural glow */}
              <path
                d="M44 395 Q190 340 310 380 T556 360 L556 536 L44 536 Z"
                fill="#7a4a00"
                fillOpacity="0.45"
              />
              {/* Geometric Wardian Greenhouse */}
              <polygon
                points="300,118 456,225 456,456 144,456 144,225"
                fill="#ece0d8"
                fillOpacity="0.12"
                stroke="#ece0d8"
                strokeWidth="6"
                strokeLinejoin="round"
              />
              <line x1="144" y1="225" x2="456" y2="225" stroke="#ece0d8" strokeWidth="4" />
              <line x1="300" y1="118" x2="300" y2="225" stroke="#ece0d8" strokeWidth="4" />
              <line x1="238" y1="225" x2="238" y2="456" stroke="#ece0d8" strokeWidth="3.5" />
              <line x1="362" y1="225" x2="362" y2="456" stroke="#ece0d8" strokeWidth="3.5" />

              {/* Interior mineral substrate & succulents */}
              <polygon points="150,404 450,404 450,450 150,450" fill="#c79a6b" />
              <polygon points="150,378 450,378 450,406 150,406" fill="#7a4a00" />
              <polygon points="315,378 355,286 402,315 415,378" fill="#8f7054" />
              <circle cx="240" cy="354" r="34" fill="#4f7a56" />
              <circle cx="240" cy="354" r="18" fill="#75a37b" />
              <circle cx="300" cy="112" r="13" fill="#c8101a" />

              <rect x="165" y="486" width="270" height="32" rx="16" fill="#c8101a" />
              <text
                x="300"
                y="507"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="14"
                fontWeight="900"
                fontFamily="monospace"
              >
                GEOMÉTRICO · WARDIAN CASE
              </text>
            </svg>
          </div>

          <div
            className="row-copy row-second-copy"
            style={{ paddingLeft: "clamp(0px, 5vw, 90px)" }}
          >
            <h3>El Prisma.</h3>
            <p>
              Urnas geométricas soldadas a mano de NCYP y cajas Wardian clásicas de H. Potter con
              puerta abatible. Ideales para paisajismo interior luminoso, suculentas enanas,
              Tillandsias y esculturas botánicas de salón.
            </p>
            <div className="mt-7 flex flex-wrap gap-4">
              <Link href="/mejores-terrarios-de-cristal-interior/" className="btn text-base">
                Ver ranking de urnas
              </Link>
              <Link href="/categoria/terrarios-de-vidrio/" className="more">
                Explorar marcas
              </Link>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
