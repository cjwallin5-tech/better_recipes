import * as cheerio from "cheerio";
import type { AnyNode } from "domhandler";
import type { RecipeInstructionGroup } from "@/types/recipe";
import { formatDuration } from "@/lib/recipe/duration";

type Scope = cheerio.Cheerio<AnyNode>;

export interface StructuredRecipe {
  title?: string;
  description?: string;
  image?: string;
  author?: string;
  prepTime?: string;
  cookTime?: string;
  totalTime?: string;
  servings?: string;
  ingredients: string[];
  instructions: RecipeInstructionGroup[];
}

/**
 * Deterministically pulls a Recipe out of a page's schema.org structured data
 * (JSON-LD, preferred, falling back to microdata). No AI involved: this is the
 * same machine-readable data recipe sites publish for Google's rich results.
 */
export function extractSchemaOrgRecipe(html: string, sourceUrl: string): StructuredRecipe | null {
  const $ = cheerio.load(html);

  const jsonLdNode = findRecipeJsonLdNode($);
  if (jsonLdNode) {
    const recipe = recipeFromJsonLd(jsonLdNode, sourceUrl);
    if (isUsable(recipe)) return recipe;
  }

  const microdataScope = findRecipeMicrodataScope($);
  if (microdataScope) {
    const recipe = recipeFromMicrodata($, microdataScope, sourceUrl);
    if (isUsable(recipe)) return recipe;
  }

  return null;
}

function isUsable(recipe: StructuredRecipe): boolean {
  return recipe.ingredients.length > 0 && recipe.instructions.length > 0;
}

// ---------- JSON-LD ----------

function findRecipeJsonLdNode($: cheerio.CheerioAPI): Record<string, unknown> | null {
  const nodes: Record<string, unknown>[] = [];

  $('script[type="application/ld+json"]').each((_, el) => {
    const raw = $(el).contents().text()?.trim();
    if (!raw) return;
    try {
      nodes.push(...flattenJsonLd(JSON.parse(raw)));
    } catch {
      // malformed JSON-LD block; skip it
    }
  });

  return nodes.find(isRecipeType) ?? null;
}

function flattenJsonLd(value: unknown): Record<string, unknown>[] {
  if (Array.isArray(value)) return value.flatMap(flattenJsonLd);
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const nested = Array.isArray(obj["@graph"]) ? flattenJsonLd(obj["@graph"]) : [];
    return [obj, ...nested];
  }
  return [];
}

function isRecipeType(node: Record<string, unknown>): boolean {
  const type = node["@type"];
  const types = Array.isArray(type) ? type : [type];
  return types.some((t) => typeof t === "string" && t.toLowerCase() === "recipe");
}

function recipeFromJsonLd(node: Record<string, unknown>, sourceUrl: string): StructuredRecipe {
  return {
    title: getString(node.name),
    description: getString(node.description),
    image: getImageUrl(node.image, sourceUrl),
    author: getAuthor(node.author),
    prepTime: formatDuration(node.prepTime),
    cookTime: formatDuration(node.cookTime),
    totalTime: formatDuration(node.totalTime),
    servings: getYield(node.recipeYield ?? node.yield),
    ingredients: normalizeIngredients(node.recipeIngredient ?? node.ingredients),
    instructions: normalizeInstructions(node.recipeInstructions),
  };
}

// ---------- Microdata ----------

function findRecipeMicrodataScope($: cheerio.CheerioAPI): Scope | null {
  const scope = $('[itemscope][itemtype*="Recipe" i]').first();
  return scope.length ? scope : null;
}

function microdataValues($: cheerio.CheerioAPI, scope: Scope, prop: string): string[] {
  return scope
    .find(`[itemprop="${prop}"]`)
    .map((_, el) => {
      const $el = $(el);
      const value = $el.attr("content") ?? $el.attr("datetime") ?? $el.text();
      return stripHtml(value ?? "");
    })
    .get()
    .filter(Boolean);
}

function microdataValue($: cheerio.CheerioAPI, scope: Scope, prop: string): string | undefined {
  return microdataValues($, scope, prop)[0];
}

function microdataImage($: cheerio.CheerioAPI, scope: Scope, sourceUrl: string): string | undefined {
  const el = scope.find('[itemprop="image"]').first();
  const raw = el.attr("content") ?? el.attr("src") ?? el.text().trim();
  return raw ? resolveUrl(raw, sourceUrl) : undefined;
}

function recipeFromMicrodata(
  $: cheerio.CheerioAPI,
  scope: Scope,
  sourceUrl: string
): StructuredRecipe {
  const instructionLines = microdataValues($, scope, "recipeInstructions");

  return {
    title: microdataValue($, scope, "name"),
    description: microdataValue($, scope, "description"),
    image: microdataImage($, scope, sourceUrl),
    author: microdataValue($, scope, "author"),
    prepTime: formatDuration(microdataValue($, scope, "prepTime")),
    cookTime: formatDuration(microdataValue($, scope, "cookTime")),
    totalTime: formatDuration(microdataValue($, scope, "totalTime")),
    servings: getYield(microdataValue($, scope, "recipeYield")),
    ingredients: microdataValues($, scope, "recipeIngredient"),
    instructions: instructionLines.length
      ? [{ steps: instructionLines.map(stripBulletOrNumber) }]
      : [],
  };
}

// ---------- Field normalization shared by both formats ----------

function getString(value: unknown): string | undefined {
  if (typeof value === "string") return stripHtml(value) || undefined;
  if (Array.isArray(value)) {
    for (const v of value) {
      const s = getString(v);
      if (s) return s;
    }
    return undefined;
  }
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    return getString(obj.name) ?? getString(obj["@value"]);
  }
  return undefined;
}

function getAuthor(value: unknown): string | undefined {
  if (Array.isArray(value)) {
    const names = value.map(getAuthor).filter((n): n is string => Boolean(n));
    return names.length ? names.join(", ") : undefined;
  }
  if (typeof value === "string") return value.trim() || undefined;
  if (value && typeof value === "object") {
    return getString((value as Record<string, unknown>).name);
  }
  return undefined;
}

function findImageString(value: unknown): string | undefined {
  if (typeof value === "string") return value.trim() || undefined;
  if (Array.isArray(value)) {
    for (const v of value) {
      const s = findImageString(v);
      if (s) return s;
    }
    return undefined;
  }
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    return typeof obj.url === "string" ? obj.url : findImageString(obj.url);
  }
  return undefined;
}

function resolveUrl(raw: string, baseUrl: string): string {
  try {
    return new URL(raw, baseUrl).toString();
  } catch {
    return raw;
  }
}

function getImageUrl(value: unknown, baseUrl: string): string | undefined {
  const raw = findImageString(value);
  return raw ? resolveUrl(raw, baseUrl) : undefined;
}

function getYield(value: unknown): string | undefined {
  const candidates = (Array.isArray(value) ? value : [value])
    .filter((v): v is string | number => typeof v === "string" || typeof v === "number")
    .map(String);

  const withWords = candidates.find((c) => /[a-zA-Z]/.test(c));
  if (withWords) return withWords.trim();

  const withNumber = candidates.find((c) => /\d/.test(c));
  return withNumber ? `${withNumber.trim()} servings` : undefined;
}

function normalizeIngredients(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((v) => (typeof v === "string" ? stripHtml(v) : getString(v) ?? ""))
      .filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(/\r?\n+/)
      .map((s) => stripHtml(s))
      .filter(Boolean);
  }
  return [];
}

interface RawInstructionItem {
  "@type"?: string | string[];
  text?: unknown;
  name?: unknown;
  itemListElement?: unknown;
}

function isSection(item: unknown): item is RawInstructionItem {
  if (!item || typeof item !== "object") return false;
  const type = (item as RawInstructionItem)["@type"];
  const types = Array.isArray(type) ? type : [type];
  return types.some((t) => typeof t === "string" && t.toLowerCase() === "howtosection");
}

function stepText(item: unknown): string | undefined {
  if (typeof item === "string") return stripHtml(item) || undefined;
  if (item && typeof item === "object") {
    const obj = item as RawInstructionItem;
    return getString(obj.text) ?? getString(obj.name);
  }
  return undefined;
}

function stripBulletOrNumber(line: string): string {
  return line.replace(/^[-*••]\s*/, "").replace(/^\d+[.)]\s*/, "").trim();
}

function splitPlainTextSteps(text: string): string[] {
  const cleaned = stripHtml(text);
  const byLine = cleaned
    .split(/\r?\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (byLine.length > 1) return byLine.map(stripBulletOrNumber);

  // Single blob of text: fall back to splitting on sentence boundaries.
  return cleaned
    .split(/(?<=[.!?])\s+(?=[A-Z0-9])/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function normalizeInstructions(value: unknown): RecipeInstructionGroup[] {
  if (!value) return [];

  if (typeof value === "string") {
    const steps = splitPlainTextSteps(value);
    return steps.length ? [{ steps }] : [];
  }

  if (!Array.isArray(value)) return [];

  if (value.some(isSection)) {
    return value
      .map((item): RecipeInstructionGroup => {
        if (isSection(item)) {
          const steps = Array.isArray(item.itemListElement)
            ? (item.itemListElement.map(stepText).filter((s): s is string => Boolean(s)))
            : [];
          return { name: getString(item.name), steps };
        }
        const step = stepText(item);
        return { steps: step ? [step] : [] };
      })
      .filter((group) => group.steps.length > 0);
  }

  const steps = value.map(stepText).filter((s): s is string => Boolean(s));
  return steps.length ? [{ steps }] : [];
}

function stripHtml(value: string): string {
  if (!/[<>&]/.test(value)) return value.trim();
  try {
    return cheerio
      .load(`<div>${value}</div>`)("div")
      .text()
      .replace(/\s+/g, " ")
      .trim();
  } catch {
    return value.trim();
  }
}
