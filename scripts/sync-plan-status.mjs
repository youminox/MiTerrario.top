#!/usr/bin/env node
/**
 * Syncs status ("completed" | "pending") in data/seo-plan.json against existing files in src/content/articles/.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
let completed = 0;
for (const item of plan) {
  const exists = fs.existsSync(path.join(ARTICLES_DIR, `${item.slug}.json`));
  item.status = exists ? "completed" : "pending";
  if (exists) completed++;
}

const compact = "[\n" + plan.map((x) => JSON.stringify(x)).join(",\n") + "\n]\n";
fs.writeFileSync(PLAN_PATH, compact, "utf8");
console.log(`Synced data/seo-plan.json: ${completed}/${plan.length} completed.`);
