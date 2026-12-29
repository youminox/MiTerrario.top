#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for MiTerrario.top
 * STRICT SAFETY RULES:
 * 1. ONLY runs for items with type === "transactional" AND requiresImage === true.
 * 2. HARD CEILING: MAX_TOTAL_IMAGES = 20 across the entire project. Refuses any API call once 20 images exist.
 * 3. Calls Supabase Edge Function `miterrario-images` (gpt-image-2.5-flare, quality="low", output_format="webp").
 * 4. Compresses via `sharp` to strictly < 100 KB (< 102,400 bytes) at 840x560 and logs unique specs in data/used-image-prompts.json.
 *
 * Usage:
 *   node scripts/generate-image.mjs --slug <slug>
 *   node scripts/generate-image.mjs --all-required
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/miterrario-images";
const TOKEN = process.env.MITERRARIO_IMG_TOKEN || "miterrario-img-2026";
const MAX_BYTES = 100 * 1024;
export const MAX_TOTAL_IMAGES = 20;

const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

const CAMERA_ANGLES = [
  "35mm eye-level editorial framing showcasing glass facets and lush multi-layer moss interior",
  "50mm three-quarter perspective on a warm solid oak sideboard near a sunlit linen curtain",
  "85mm shallow depth-of-field close-up emphasizing condensation beads, Fittonia leaves, and dark soil strata",
  "45-degree elevated tabletop perspective showing open terrarium, drainage pebbles, and miniature tools",
  "clean side-profile studio-natural shot revealing the 5 distinct strata through crystal-clear glass",
  "tight macro still life highlighting porous volcanic rock cavities, moist green cushion moss, and fine mist",
  "overhead 60-degree flat-lay on a clean slate botanical potting workbench with neatly arranged materials",
  "low architectural angle emphasizing a tall geometric Wardian glass roof and metal mullions",
  "wide horizontal Scandinavian living room desk framing with a glowing full-spectrum bamboo LED grow light",
  "intimate close-up of sleek matte-black stainless steel aquascaping tweezers positioning miniature fern roots",
];

const LIGHTINGS = [
  "soft morning window daylight filtering through sheer linen curtains with crisp glass specular highlights",
  "warm late-afternoon golden-hour sunbeams grazing lush green foliage and amber clay pebbles",
  "bright diffused Nordic overcast daylight giving neutral true-to-life botanical greens without harsh glare",
  "clean studio skylight inside a minimalist indoor urban jungle loft",
  "subtle warm-white 4000K overhead full-spectrum LED glow illuminating dewdrops inside glass",
  "balanced side window illumination sculpting deep texture on Dragon Stone and moist dark substrate",
  "airy bright conservatory light reflecting softly across brass frames and clear apothecary glass",
];

const SETTINGS = [
  "minimalist Scandinavian oak console table against a warm limewash plaster wall",
  "sunlit urban apartment bookshelf with ceramic pots and natural linen accents in bokeh",
  "clean dark slate potting bench inside a bright botanical hobby workshop",
  "warm walnut home-office desk beside a bright north-facing window",
  "modern concrete windowsill overlooking blurred city greenery outside",
  "bright white marble kitchen island prepared for a DIY closed terrarium build",
  "cozy travertine coffee table in a contemporary biophilic living room",
  "rustic reclaimed wood potting table with clean glass jars and natural twine",
  "sleek minimalist credenza in a quiet sunlit reading corner",
  "natural travertine shelf bathed in soft indirect Mediterranean morning light",
];

const PALETTES = [
  "emerald cushion moss, matte black tin frame, warm cream plaster, terracotta LECA pebbles",
  "deep forest fern greens, crimson-veined Fittonia, warm natural cork, crystal clear glass",
  "charcoal activated carbon, rich espresso coco soil, sunlit honey oak, soft sage foliage",
  "warm brushed brass mullions, pale sandy silica, muted olive succulent rosettes, linen white",
  "volcanic dark slate, bright fresh Sphagnum moss gold-green, crisp cool white glass reflections",
  "natural bamboo wood, clean anodized aluminum, vibrant emerald moss, warm neutral travertine",
  "aged bronze mister sheen, deep cobalt water droplets, rich moss velvet, dark walnut table",
  "earthy ochre Dragon Stone, gnarled amber Spider Wood, velvety dark green moss, soft ivory light",
];

function loadUsedPrompts() {
  if (!fs.existsSync(USED_PROMPTS_PATH)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveUsedPrompts(list) {
  fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(list, null, 2) + "\n", "utf8");
}

function countExistingImages() {
  if (!fs.existsSync(OUT_DIR)) return 0;
  return fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length;
}

async function compressUnderLimit(inputBuf, outPath) {
  let quality = 80;
  let width = 840;
  let height = 560;

  let buf = await sharp(inputBuf)
    .resize(width, height, { fit: "cover", position: "center" })
    .webp({ quality, effort: 6 })
    .toBuffer();

  while (buf.length >= MAX_BYTES && quality > 38) {
    quality -= 6;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality, effort: 6 })
      .toBuffer();
  }

  if (buf.length >= MAX_BYTES) {
    width = 760;
    height = 506;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality: 52, effort: 6 })
      .toBuffer();
  }

  fs.writeFileSync(outPath, buf);
  return { bytes: buf.length, width, height, quality };
}

async function generateOne(item, idx, usedList) {
  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outPath)) {
    const sz = fs.statSync(outPath).size;
    if (sz > 0 && sz < MAX_BYTES) {
      console.log(`[SKIP] ${item.slug}.webp already exists (${(sz / 1024).toFixed(1)} KB)`);
      return;
    }
  }

  const existingCount = countExistingImages();
  if (existingCount >= MAX_TOTAL_IMAGES) {
    throw new Error(
      `HARD CAP REACHED: ${existingCount}/${MAX_TOTAL_IMAGES} images already exist. Refusing API call.`
    );
  }

  if (item.type !== "transactional" || item.requiresImage !== true) {
    throw new Error(`REFUSED: ${item.slug} is not transactional with requiresImage=true.`);
  }

  const angle = CAMERA_ANGLES[idx % CAMERA_ANGLES.length];
  const lighting = LIGHTINGS[(idx * 3 + 1) % LIGHTINGS.length];
  const setting = SETTINGS[(idx * 7 + 2) % SETTINGS.length];
  const palette = PALETTES[(idx * 5 + 3) % PALETTES.length];

  const prompt = `${item.uniqueVisualBrief}. Camera angle: ${angle}. Setting: ${setting}. Lighting: ${lighting}. Color palette: ${palette}. Photorealistic DSLR editorial botanical photography, zero text, zero logos, zero watermarks, no animals or reptiles.`;

  console.log(`[GEN ${existingCount + 1}/${MAX_TOTAL_IMAGES}] ${item.slug}...`);
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-miterrario-token": TOKEN,
    },
    body: JSON.stringify({
      slug: item.slug,
      prompt,
      size: "landscape",
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok || !data?.b64_json) {
    throw new Error(`API error for ${item.slug}: ${JSON.stringify(data)}`);
  }

  const rawBuf = Buffer.from(data.b64_json, "base64");
  const meta = await compressUnderLimit(rawBuf, outPath);
  if (meta.bytes >= MAX_BYTES) {
    throw new Error(`Compressed image ${item.slug}.webp still >= 100 KB (${meta.bytes} B)`);
  }

  const record = {
    slug: item.slug,
    subject: item.uniqueVisualBrief,
    cameraAngle: angle,
    setting,
    lighting,
    palette,
    model: "gpt-image-2.5-flare",
    quality: "low",
    width: meta.width,
    height: meta.height,
    bytes: meta.bytes,
    createdAt: new Date().toISOString(),
  };

  const existingIdx = usedList.findIndex((x) => x.slug === item.slug);
  if (existingIdx >= 0) usedList[existingIdx] = record;
  else usedList.push(record);
  saveUsedPrompts(usedList);

  console.log(
    `[OK] ${item.slug}.webp saved (${(meta.bytes / 1024).toFixed(1)} KB, ${meta.width}x${meta.height}, q=${meta.quality})`
  );
}

async function main() {
  const args = process.argv.slice(2);
  const allRequired = args.includes("--all-required");
  const slugIdx = args.indexOf("--slug");
  const targetSlug = slugIdx >= 0 ? args[slugIdx + 1] : null;

  if (!allRequired && !targetSlug) {
    console.error("Usage: node scripts/generate-image.mjs --slug <slug> | --all-required");
    process.exit(1);
  }

  const plan = JSON.parse(fs.readFileSync(SEO_PLAN_PATH, "utf8"));
  const requiredItems = plan.filter((p) => p.type === "transactional" && p.requiresImage === true);
  if (requiredItems.length > MAX_TOTAL_IMAGES) {
    throw new Error(`Plan has ${requiredItems.length} requiresImage items (> ${MAX_TOTAL_IMAGES})`);
  }

  const usedList = loadUsedPrompts();

  if (targetSlug) {
    const idx = requiredItems.findIndex((p) => p.slug === targetSlug);
    if (idx < 0) {
      throw new Error(`Slug "${targetSlug}" not found among requiresImage=true transactional items.`);
    }
    await generateOne(requiredItems[idx], idx, usedList);
    return;
  }

  for (let i = 0; i < requiredItems.length; i++) {
    await generateOne(requiredItems[i], i, usedList);
  }

  console.log(`DONE: ${countExistingImages()}/${MAX_TOTAL_IMAGES} WebP images ready (< 100 KB).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
