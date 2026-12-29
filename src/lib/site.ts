export const SITE_DOMAIN = "MiTerrario.top";
export const SITE_NAME = "MiTerrario.top";
export const SITE_URL = "https://miterrario.top";
export const SITE_TAGLINE =
  "Guía Especializada en Terrarios Decorativos de Interior, Calculadora de Sustrato y Comparativas Amazon";
export const LAUNCH_DATE_ISO = "2026-12-29";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";

export const LEGAL_OWNER = {
  name: "CARLOS EDEN LINGAN BORJA",
  shortName: "Charlie Lingan",
  address: "Lima, Peru",
  email: "info@charlielingan.com",
  officialSite: "https://charlielingan.com",
} as const;

export interface ClusterDefinition {
  id: string;
  name: string;
  shortName: string;
  description: string;
  accent: string;
  icon: string;
}

export const CLUSTERS: ClusterDefinition[] = [
  {
    id: "terrarios-de-vidrio",
    name: "Terrarios y Urnas de Vidrio",
    shortName: "Terrarios de Vidrio",
    description:
      "Análisis técnicos, marcas y rankings de urnas geométricas soldadas en latón y negro, cajas Wardian victorianas, ecosistemas automatizados biOrb AIR, cúpulas cloche y tarros herméticos para terrarios eternos.",
    accent: "#c8101a",
    icon: "🏺",
  },
  {
    id: "sustratos-y-kits",
    name: "Sustratos, Drenaje, Musgos y Kits DIY",
    shortName: "Sustratos y Kits",
    description:
      "Kits completos de montaje paso a paso, mezclas aireadas ABG y SYBASoil, sustrato volcánico Fluval Stratum, musgo Sphagnum de Nueva Zelanda Besgrow, carbón activado hortícola y falso fondo LECA.",
    accent: "#7a4a00",
    icon: "🌱",
  },
  {
    id: "iluminacion-led",
    name: "Iluminación LED para Terrarios",
    shortName: "Iluminación LED",
    description:
      "Bases de bambú con LED integrado Hiro Aquatics, lámparas premium ONF Flat Nano+ y Chihiros C II, bombillas cerámicas Full Spectrum SANSI, barras lineales Barrina T5 y fotoperiodo en interiores sin ventana.",
    accent: "#0a2a9c",
    icon: "💡",
  },
  {
    id: "herramientas-terrario",
    name: "Herramientas de Jardinería en Miniatura",
    shortName: "Herramientas Mini",
    description:
      "Pinzas largas de acero quirúrgico (27 a 48 cm), tijeras curvas y en onda para poda de precisión, espátulas niveladoras de arena, sets Fluval y Dennerle, kits telescópicos para damajuanas y tapetes de montaje.",
    accent: "#100d0c",
    icon: "✂️",
  },
  {
    id: "humedad-y-accesorios",
    name: "Control de Humedad, Riego y Mantenimiento",
    shortName: "Humedad y Riego",
    description:
      "Pulverizadores de niebla continua Flairosol, atomizadores vintage Haws y T4U, mini termohigrómetros Bluetooth Govee y ThermoPro, manejo de condensación, prevención de moho y rescate de terrarios.",
    accent: "#0a2a9c",
    icon: "💧",
  },
  {
    id: "decoracion-y-plantas",
    name: "Paisajismo, Rocas, Maderas y Plantas",
    shortName: "Plantas y Paisajismo",
    description:
      "Guías de Fittonias, helechos mini, Ficus pumila, musgos vivos y Tillandsias, packs botánicos DECOALIVE y Costa Farms, Roca Dragón (Ohko), Roca Seiryu, raíces Spider Wood y diseño biofílico en miniatura.",
    accent: "#7a4a00",
    icon: "🪨",
  },
];

export function getClusterById(id: string): ClusterDefinition | undefined {
  return CLUSTERS.find((c) => c.id === id);
}
