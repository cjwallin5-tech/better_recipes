import type { Recipe } from "@/types/recipe";
import { getPageMeta } from "@/lib/recipe/pageContent";
import { extractSchemaOrgRecipe } from "@/lib/recipe/schemaOrgRecipe";

export class RecipeNotFoundError extends Error {}

/**
 * Extracts a normalized Recipe from already-fetched page HTML using only
 * deterministic parsing of schema.org structured data (JSON-LD/microdata).
 * No AI involved.
 */
export async function extractRecipe(html: string, sourceUrl: string): Promise<Recipe> {
  const meta = getPageMeta(html, sourceUrl);

  const structured = extractSchemaOrgRecipe(html, sourceUrl);
  if (!structured) {
    throw new RecipeNotFoundError(
      "Couldn't find recipe data on that page. This tool reads the schema.org recipe data sites publish for search engines, so pages that don't publish it (or hide it behind JavaScript/logins) won't work."
    );
  }

  return {
    title: structured.title ?? meta.title ?? "Untitled recipe",
    description: structured.description,
    image: structured.image ?? meta.image,
    author: structured.author,
    sourceUrl,
    siteName: meta.siteName,
    prepTime: structured.prepTime,
    cookTime: structured.cookTime,
    totalTime: structured.totalTime,
    servings: structured.servings,
    ingredients: structured.ingredients,
    instructions: structured.instructions,
  };
}
