"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import AmazonButton from "@/components/AmazonButton";

type VesselShape = "cylinder" | "sphere" | "rectangular" | "cube" | "geometric";
type EcosystemType = "closed-tropical" | "open-succulent" | "wabi-kusa";

const SHAPE_OPTIONS: { id: VesselShape; label: string; hint: string }[] = [
  { id: "cylinder", label: "Cilindro / Frasco", hint: "Tarro Fido, damajuana o vaso" },
  { id: "sphere", label: "Esfera / Globo", hint: "biOrb AIR, pecera bola o aerium" },
  { id: "rectangular", label: "Urna Rectangular", hint: "Caja Wardian o vitrina de mesa" },
  { id: "cube", label: "Cubo de Vidrio", hint: "Nano cubo minimalista" },
  { id: "geometric", label: "Prisma / Cúpula", hint: "NCYP casa, pirámide o cloche" },
];

const ECO_OPTIONS: { id: EcosystemType; label: string; desc: string }[] = [
  {
    id: "closed-tropical",
    label: "Cerrado Tropical (Eterno · 5 capas)",
    desc: "Fittonias, helechos mini, musgo vivo, Ficus pumila y humedad alta (75–90%).",
  },
  {
    id: "open-succulent",
    label: "Abierto Suculentas / Cactus",
    desc: "Haworthia, Echeveria mini y sustrato ultradrenante 75% mineral sin encharcar.",
  },
  {
    id: "wabi-kusa",
    label: "Wabi-Kusa / Bol de Musgo",
    desc: "Sustrato volcánico poroso tipo Fluval Stratum o Akadama con musgos emergidos.",
  },
];

export default function TerrariumSubstrateCalculator() {
  const [shape, setShape] = useState<VesselShape>("cylinder");
  const [ecosystem, setEcosystem] = useState<EcosystemType>("closed-tropical");
  const [diameterCm, setDiameterCm] = useState<number>(20);
  const [depthCm, setDepthCm] = useState<number>(18);
  const [heightCm, setHeightCm] = useState<number>(26);
  const [basePct, setBasePct] = useState<number>(25);

  const calc = useMemo(() => {
    const d = Math.max(6, Math.min(120, Number(diameterCm) || 20));
    const dep = Math.max(6, Math.min(120, Number(depthCm) || 18));
    const h = Math.max(8, Math.min(120, Number(heightCm) || 26));
    const fillRatio = Math.max(0.16, Math.min(0.36, (Number(basePct) || 25) / 100));

    let totalCm3 = 0;
    let baseAreaCm2 = 0;

    if (shape === "cylinder") {
      const r = d / 2;
      baseAreaCm2 = Math.PI * r * r;
      totalCm3 = baseAreaCm2 * h;
    } else if (shape === "sphere") {
      const r = d / 2;
      totalCm3 = (4 / 3) * Math.PI * r * r * r;
      // Effective cross section around bottom 25% of sphere
      const hCap = d * fillRatio;
      const rCap = Math.sqrt(Math.max(1, 2 * r * hCap - hCap * hCap));
      baseAreaCm2 = Math.PI * rCap * rCap;
    } else if (shape === "rectangular") {
      baseAreaCm2 = d * dep;
      totalCm3 = baseAreaCm2 * h;
    } else if (shape === "cube") {
      baseAreaCm2 = d * d;
      totalCm3 = d * d * d;
    } else {
      // Geometric house / cloche (~0.84 prismatic fill efficiency)
      baseAreaCm2 = d * dep * 0.88;
      totalCm3 = baseAreaCm2 * h * 0.84;
    }

    const totalLiters = totalCm3 / 1000;
    const baseHeightCm = (shape === "sphere" ? d : shape === "cube" ? d : h) * fillRatio;
    const layerVolumeLiters =
      shape === "sphere"
        ? ((Math.PI * baseHeightCm * baseHeightCm * (3 * (d / 2) - baseHeightCm)) / 3) / 1000
        : (baseAreaCm2 * baseHeightCm) / 1000;

    // Layer proportions by ecosystem
    const split =
      ecosystem === "closed-tropical"
        ? { drainage: 0.32, charcoal: 0.08, sphagnum: 0.1, substrate: 0.44, sand: 0.06 }
        : ecosystem === "open-succulent"
        ? { drainage: 0.35, charcoal: 0.05, sphagnum: 0, substrate: 0.45, sand: 0.15 }
        : { drainage: 0.25, charcoal: 0.07, sphagnum: 0.12, substrate: 0.5, sand: 0.06 };

    const drainageL = layerVolumeLiters * split.drainage;
    const charcoalL = layerVolumeLiters * split.charcoal;
    const sphagnumL = layerVolumeLiters * split.sphagnum;
    const substrateL = layerVolumeLiters * split.substrate;
    const sandL = layerVolumeLiters * split.sand;

    // Realistic bulk densities (g per liter)
    const lecaGrams = Math.round(drainageL * 420); // LECA expanded clay ~420 g/L
    const riverGravelGrams = Math.round(drainageL * 1450); // Fine river gravel ~1,450 g/L
    const charcoalGrams = Math.max(15, Math.round(charcoalL * 380));
    const charcoalSpoons = Math.max(1, Math.round(charcoalGrams / 10));
    const sphagnumDryGrams = split.sphagnum > 0 ? Math.max(8, Math.round(sphagnumL * 75)) : 0;
    const substrateGrams = Math.round(substrateL * (ecosystem === "open-succulent" ? 950 : 580));
    const sandGrams = Math.round(sandL * 1500);
    const meshAreaCm2 = Math.round(baseAreaCm2 * 1.08);
    const meshSideCm = Math.ceil(Math.sqrt(meshAreaCm2));

    const minPlants = Math.max(1, Math.floor(baseAreaCm2 / 95));
    const maxPlants = Math.max(minPlants + 1, Math.ceil(baseAreaCm2 / 55));

    return {
      totalLiters: Number(totalLiters.toFixed(2)),
      baseHeightCm: Number(baseHeightCm.toFixed(1)),
      layerVolumeLiters: Number(layerVolumeLiters.toFixed(2)),
      drainageL: Number(drainageL.toFixed(2)),
      lecaGrams,
      riverGravelGrams,
      charcoalGrams,
      charcoalSpoons,
      sphagnumDryGrams,
      substrateL: Number(substrateL.toFixed(2)),
      substrateGrams,
      sandGrams,
      meshAreaCm2,
      meshSideCm,
      minPlants,
      maxPlants,
      drainageThicknessCm: Number((baseHeightCm * split.drainage).toFixed(1)),
      substrateThicknessCm: Number((baseHeightCm * split.substrate).toFixed(1)),
    };
  }, [shape, ecosystem, diameterCm, depthCm, heightCm, basePct]);

  return (
    <section id="calculadora" className="relative z-10 scroll-mt-24 bg-[#100d0c] py-16 text-[#ece0d8] sm:py-24">
      <div className="wrap">
        <div className="max-w-3xl">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            Herramienta Gratuita · Cálculo Volumétrico Exacto
          </span>
          <h2
            className="mt-4 font-black tracking-[-0.055em] text-white"
            style={{ fontSize: "clamp(36px, 5.4vw, 72px)", lineHeight: 0.92 }}
          >
            Calculadora de sustrato y materiales para tu terrario.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#ece0d8]/80">
            Introduce la forma y dimensiones en centímetros de tu frasco, esfera o urna geométrica
            para calcular al instante los litros y gramos exactos de arcilla expandida (LECA),
            piedras de drenaje, carbón activado, musgo Sphagnum, sustrato y arena decorativa sin
            desperdiciar material ni ahogar las raíces.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Controls Column */}
          <div className="space-y-6 rounded-[2rem] border border-white/12 bg-white/[0.05] p-6 sm:p-8 lg:col-span-5">
            {/* Step 1: Shape */}
            <div>
              <label className="block font-mono text-xs font-bold uppercase tracking-wider text-[#ff878e]">
                1. Forma del recipiente de cristal
              </label>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {SHAPE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setShape(opt.id)}
                    className={`rounded-2xl border px-3.5 py-2.5 text-left transition-all ${
                      shape === opt.id
                        ? "border-[#c8101a] bg-[#c8101a] text-white shadow-lg"
                        : "border-white/15 bg-white/5 text-[#ece0d8] hover:border-white/35"
                    }`}
                  >
                    <span className="block text-sm font-black">{opt.label}</span>
                    <span className="block text-[11px] opacity-75">{opt.hint}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Ecosystem */}
            <div>
              <label className="block font-mono text-xs font-bold uppercase tracking-wider text-[#ff878e]">
                2. Tipo de ecosistema
              </label>
              <div className="mt-3 space-y-2">
                {ECO_OPTIONS.map((eco) => (
                  <button
                    key={eco.id}
                    type="button"
                    onClick={() => setEcosystem(eco.id)}
                    className={`w-full rounded-2xl border px-4 py-3 text-left transition-all ${
                      ecosystem === eco.id
                        ? "border-[#ece0d8] bg-[#ece0d8] text-[#100d0c]"
                        : "border-white/15 bg-white/5 text-[#ece0d8] hover:border-white/35"
                    }`}
                  >
                    <span className="block text-sm font-black">{eco.label}</span>
                    <span className="mt-0.5 block text-xs opacity-80">{eco.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3: Dimensions */}
            <div className="space-y-4">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#ff878e]">
                3. Medidas interiores en centímetros (cm)
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="calc-d" className="block text-xs font-bold text-[#ece0d8]/85">
                    {shape === "cylinder" || shape === "sphere"
                      ? "Diámetro (cm)"
                      : shape === "cube"
                      ? "Lado del cubo (cm)"
                      : "Ancho frontal (cm)"}
                  </label>
                  <input
                    id="calc-d"
                    type="number"
                    min={6}
                    max={120}
                    value={diameterCm}
                    onChange={(e) => setDiameterCm(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-xl border border-white/20 bg-black/40 px-3.5 py-2.5 font-mono text-base font-bold text-white focus:border-[#c8101a] focus:outline-none"
                  />
                </div>

                {(shape === "rectangular" || shape === "geometric") && (
                  <div>
                    <label htmlFor="calc-dep" className="block text-xs font-bold text-[#ece0d8]/85">
                      Fondo / Profundidad (cm)
                    </label>
                    <input
                      id="calc-dep"
                      type="number"
                      min={6}
                      max={120}
                      value={depthCm}
                      onChange={(e) => setDepthCm(Number(e.target.value))}
                      className="mt-1.5 w-full rounded-xl border border-white/20 bg-black/40 px-3.5 py-2.5 font-mono text-base font-bold text-white focus:border-[#c8101a] focus:outline-none"
                    />
                  </div>
                )}

                {shape !== "sphere" && shape !== "cube" && (
                  <div>
                    <label htmlFor="calc-h" className="block text-xs font-bold text-[#ece0d8]/85">
                      Altura total (cm)
                    </label>
                    <input
                      id="calc-h"
                      type="number"
                      min={8}
                      max={120}
                      value={heightCm}
                      onChange={(e) => setHeightCm(Number(e.target.value))}
                      className="mt-1.5 w-full rounded-xl border border-white/20 bg-black/40 px-3.5 py-2.5 font-mono text-base font-bold text-white focus:border-[#c8101a] focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="calc-pct" className="block text-xs font-bold text-[#ece0d8]/85">
                    Altura de base ({basePct}%)
                  </label>
                  <input
                    id="calc-pct"
                    type="range"
                    min={18}
                    max={34}
                    step={1}
                    value={basePct}
                    onChange={(e) => setBasePct(Number(e.target.value))}
                    className="mt-3 w-full accent-[#c8101a]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Results Column */}
          <div className="space-y-6 rounded-[2rem] border border-[#100d0c]/15 bg-[#ece0d8] p-6 text-[#100d0c] sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#100d0c]/12 pb-5">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#c8101a]">
                  Receta exacta de montaje
                </p>
                <p className="mt-1 text-3xl font-black tracking-[-0.04em] sm:text-4xl">
                  Volumen total: {calc.totalLiters} L
                </p>
              </div>
              <div className="flex flex-wrap gap-2 font-mono text-xs font-bold">
                <span className="rounded-full bg-[#100d0c] px-3.5 py-1.5 text-[#ece0d8]">
                  Base total: {calc.baseHeightCm} cm ({calc.layerVolumeLiters} L)
                </span>
                <span className="rounded-full bg-[#c8101a]/12 px-3.5 py-1.5 text-[#c8101a]">
                  Plantas sugeridas: {calc.minPlants}–{calc.maxPlants} mini
                </span>
              </div>
            </div>

            {/* 5-Layer Visual Breakdown Cards */}
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#100d0c]/12 bg-white p-4">
                <p className="font-mono text-[11px] font-bold uppercase text-[#7a4a00]">
                  Capa 1 · Drenaje ({calc.drainageThicknessCm} cm)
                </p>
                <p className="mt-1 text-2xl font-black text-[#100d0c]">{calc.drainageL} L</p>
                <p className="mt-1 text-xs text-[#100d0c]/75">
                  <strong>{calc.lecaGrams} g</strong> de arcilla expandida (LECA) ligera o{" "}
                  <strong>{calc.riverGravelGrams} g</strong> de grava volcánica/río fina.
                </p>
              </div>

              <div className="rounded-2xl border border-[#100d0c]/12 bg-white p-4">
                <p className="font-mono text-[11px] font-bold uppercase text-[#0a2a9c]">
                  Capa 2 · Malla + Carbón Activado
                </p>
                <p className="mt-1 text-2xl font-black text-[#100d0c]">
                  {calc.charcoalGrams} g ({calc.charcoalSpoons} cdas)
                </p>
                <p className="mt-1 text-xs text-[#100d0c]/75">
                  Recorta malla geotextil o fibra de vidrio de{" "}
                  <strong>
                    {calc.meshSideCm} × {calc.meshSideCm} cm
                  </strong>{" "}
                  ({calc.meshAreaCm2} cm²).
                </p>
              </div>

              <div className="rounded-2xl border border-[#100d0c]/12 bg-white p-4">
                <p className="font-mono text-[11px] font-bold uppercase text-[#24472c]">
                  Capa 3 · Sustrato Principal ({calc.substrateThicknessCm} cm)
                </p>
                <p className="mt-1 text-2xl font-black text-[#100d0c]">
                  {calc.substrateL} L (~{calc.substrateGrams} g)
                </p>
                <p className="mt-1 text-xs text-[#100d0c]/75">
                  {ecosystem === "closed-tropical"
                    ? "Mezcla aireada ABG / SYBASoil (fibra de coco, corteza, pómez y humus suave)."
                    : ecosystem === "open-succulent"
                    ? "Sustrato 75% mineral con piedra pómez, akadama y perlita sin turba densa."
                    : "Sustrato volcánico granular tipo Fluval Stratum o Akadama de grano fino."}
                </p>
              </div>

              <div className="rounded-2xl border border-[#100d0c]/12 bg-white p-4">
                <p className="font-mono text-[11px] font-bold uppercase text-[#c8101a]">
                  Capa 4 · Musgo y Arena Decorativa
                </p>
                <p className="mt-1 text-2xl font-black text-[#100d0c]">
                  {calc.sphagnumDryGrams > 0 ? `${calc.sphagnumDryGrams} g musgo` : "Sin musgo"} ·{" "}
                  {calc.sandGrams} g arena
                </p>
                <p className="mt-1 text-xs text-[#100d0c]/75">
                  {calc.sphagnumDryGrams > 0
                    ? "Musgo Sphagnum seco hidratado para barrera de humedad + arena de sílice para senderos."
                    : "Arena de sílice y gravilla mineral superior para aislar el cuello de las suculentas."}
                </p>
              </div>
            </div>

            {/* Direct Affiliate Links for Calculated Materials */}
            <div className="rounded-2xl border border-[#100d0c]/15 bg-white p-5">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#100d0c]">
                Materiales exactos recomendados en Amazon para este montaje
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                <AmazonButton
                  queryES="SYBASoil sustrato terrario mezcla plantas tropicales"
                  queryUS="Soil Sunrise terrarium potting soil mix"
                  label="Sustrato para Terrario"
                />
                <AmazonButton
                  queryES="arcilla expandida arlita drenaje plantas carbón activado terrario"
                  queryUS="Zoo Med HydroBalls LECA horticultural charcoal terrarium"
                  label="LECA + Carbón Activado"
                />
                <AmazonButton
                  queryES="Besgrow musgo sphagnum nueva zelanda terrario"
                  queryUS="Besgrow Spagmoss New Zealand sphagnum moss"
                  label="Musgo Sphagnum"
                />
              </div>
              <p className="mt-3 text-xs text-[#100d0c]/65">
                ¿Quieres aprender el orden exacto de cada estrato? Lee nuestra guía{" "}
                <Link
                  href="/capas-terrario-cerrado-orden-grosor/"
                  className="font-black text-[#c8101a] underline"
                >
                  Las 5 capas de un terrario cerrado al milímetro →
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
