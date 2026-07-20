"use client";

import type { Recipe } from "@/types/recipe";
import { removeRecipe, saveRecipe } from "@/lib/savedRecipes";
import { useSavedRecipes } from "@/lib/useSavedRecipes";

export function SaveButton({ recipe }: { recipe: Recipe }) {
  const saved = useSavedRecipes();
  const match = saved.find((r) => r.sourceUrl === recipe.sourceUrl);

  function toggle() {
    if (match) removeRecipe(match.id);
    else saveRecipe(recipe);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className={
        match
          ? "flex shrink-0 items-center gap-1.5 rounded-md border border-rust bg-rust/10 px-4 py-2 text-sm font-medium text-rust-deep transition hover:bg-rust/15"
          : "flex shrink-0 items-center gap-1.5 rounded-md border border-line px-4 py-2 text-sm font-medium text-ink transition hover:border-rust hover:text-rust-deep"
      }
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill={match ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={1.5}
        className="h-4 w-4"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M6 3.75A1.75 1.75 0 0 1 7.75 2h8.5A1.75 1.75 0 0 1 18 3.75V21l-6-4-6 4V3.75Z"
        />
      </svg>
      {match ? "Saved" : "Save recipe"}
    </button>
  );
}
