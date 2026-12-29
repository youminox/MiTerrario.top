# MiTerrario.top

Guía especializada en español sobre la creación, paisajismo y mantenimiento de terrarios decorativos de plantas para interiores. Incluye una portada interactiva inspirada en **Ravel Scroll Film** adaptada al universo botánico en cristal (escenario fijado `700svh` a 60fps con curva cúbica monótona de Hermite, riel rotatorio derecho e hilo carmesí SVG auto-dibujable), una **Calculadora Interactiva de Sustrato, Drenaje y Arena** y **300 artículos SEO verificados** con monetización geolocalizada en Amazon España (`charlielingan-21`) y Amazon USA/Latinoamérica (`charlielingan-20`).

## Arquitectura Técnica y Contenido
- **Framework:** Next.js 16 (App Router) + React 19 + Tailwind CSS v4 + Lenis + Vercel ISR (`revalidate = 86400`, capa `server-only`).
- **Calculadora de Sustrato y Materiales (`/calculadora-terrario/` y Home `#calculadora`):** Cálculo volumétrico exacto por forma del recipiente (cilindro/frasco, esfera/globo, urna rectangular, cubo, prisma geométrico/cúpula) y tipo de ecosistema (cerrado tropical 5 capas, abierto suculentas/cactus, wabi-kusa) con litros y gramos reales de arcilla expandida (LECA), grava, carbón activado hortícola, musgo Sphagnum, sustrato, arena de sílice y recorte de malla separadora.
- **300 Artículos Únicos (0% Canibalización · 6 Clusters):**
  - **150 artículos transaccionales** (`10 top-ranking`, `49 single-product`, `27 brand`, `48 product-type`, `16 vs-comparison`) con mínimo estricto de `1,100` palabras, tablas técnicas reales, pros/contras y tarjetas Amazon (`rel="nofollow sponsored"`).
  - **150 artículos informativos** enfocados en tendencias reales de búsqueda en español (plantas tropicales de interior, *Fittonia*, *Pilea*, *Ficus pumila*, musgos vivos, capas y sustrato ABG, iluminación LED/PPFD, condensación, moho blanco, rescate de terrarios y paisajismo Iwagumi) con mínimo estricto de `850` palabras y `0` imágenes.
- **Imágenes WebP (`< 100 KB`):** Exactamente **20 fotografías realistas** (`840×560`, `gpt-image-2.5-flare`, `quality: "low"`, `output_format: "webp"`) asignadas exclusivamente a los 20 artículos transaccionales estrella de la Ola Inicial para la galería visual de la Home.
- **Bóveda ISR en Vercel (`revalidate = 86400`, costo `$0 USD`):** **60 artículos activos el Día 1 (20%)** + **240 artículos en bóveda (80%)** liberándose automáticamente en goteo diario uniforme (`2/día`, `60/mes` = `20%` mensual) durante 120 días en orden Round-Robin entre los 6 clusters.
- **Chat IA en Español (`gpt-4o-mini`) + Rastreo Global de Clics Amazon (`0 ms` bloqueo):** conectado a Supabase (`miterrario-chat`, `miterrario_chat_clicks`) y gestionable desde `charlielingan.com/es/admin`.
- **Google AdSense & Legal E-E-A-T:** Auto Ads limpio (`ca-pub-1070738569472471`), `public/ads.txt`, políticas legales completas, `/mapa-del-sitio/` y página oficial de propietario `/carlos-eden-lingan-borja/`.

## Comandos Útiles
- `npm run build` — Compilación de producción Next.js 16
- `node scripts/validate-seo-plan.mjs` — Auditoría anti-canibalización y calendario ISR de `data/seo-plan.json`
- `node scripts/validate-articles.mjs --require-all` — Validación SEO, extensión mínima, tablas, productos Amazon y 0 clichés en los 300 artículos
- `node scripts/audit-site.mjs` — Auditoría técnica integral (300 artículos, 20 WebP `< 100 KB`, Amazon, click tracker, AdSense, Footer, `/carlos-eden-lingan-borja/` y `server-only`)
- `node scripts/manage_vault.mjs status` — Estado de artículos activos vs bóveda y calendario mensual
- `node scripts/manage_vault.mjs release --count 10` — Adelantar manualmente un lote de bóveda
- `node scripts/generate-image.mjs --all-required` — Pipeline de imágenes con tope estricto de 20

Propiedad de **CARLOS EDEN LINGAN BORJA** (Lima, Peru · `info@charlielingan.com`).
