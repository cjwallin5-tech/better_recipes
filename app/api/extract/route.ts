import { NextResponse } from "next/server";
import { safeFetchHtml } from "@/lib/safeFetch";
import { extractRecipe, RecipeNotFoundError } from "@/lib/recipe/extractRecipe";

export async function POST(request: Request) {
  let url: unknown;
  try {
    ({ url } = await request.json());
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (typeof url !== "string" || !url.trim()) {
    return NextResponse.json({ error: "Please provide a recipe URL." }, { status: 400 });
  }

  let html: string;
  let finalUrl: string;
  try {
    ({ html, finalUrl } = await safeFetchHtml(url.trim()));
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch that page.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  try {
    const recipe = await extractRecipe(html, finalUrl);
    return NextResponse.json(recipe);
  } catch (err) {
    if (err instanceof RecipeNotFoundError) {
      return NextResponse.json({ error: err.message }, { status: 422 });
    }
    console.error("extractRecipe failed", err);
    const message = err instanceof Error ? err.message : "Something went wrong while reading that page.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
