"use client";

import { useMemo, useState } from "react";
import { removeRecipe } from "@/lib/savedRecipes";
import { useSavedRecipes } from "@/lib/useSavedRecipes";
import { RecipeResult } from "@/components/recipe/RecipeResult";

export default function SavedPage() {
  const saved = useSavedRecipes();
  const recipes = useMemo(
    () => [...saved].sort((a, b) => b.savedAt.localeCompare(a.savedAt)),
    [saved]
  );
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-12">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
          Saved recipes
        </h1>
        <p className="mt-2 text-ink-muted">
          Kept on this device — {recipes.length}{" "}
          {recipes.length === 1 ? "recipe" : "recipes"}.
        </p>
      </div>

      {recipes.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-line p-10 text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sage-tint text-sage">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              className="h-5 w-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 3.75A1.75 1.75 0 0 1 7.75 2h8.5A1.75 1.75 0 0 1 18 3.75V21l-6-4-6 4V3.75Z"
              />
            </svg>
          </span>
          <p className="text-sm text-ink-muted">
            Nothing saved yet. Import a recipe and use &ldquo;Save recipe&rdquo;
            to keep it here.
          </p>
        </div>
      )}

      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {recipes.map((recipe) => (
          <li
            key={recipe.id}
            className={
              openId === recipe.id
                ? "rounded-lg border border-line bg-paper-raised shadow-sm sm:col-span-2"
                : "rounded-lg border border-line bg-paper-raised shadow-sm transition hover:border-rust/40"
            }
          >
            <div className="flex items-center gap-4 p-4">
              {recipe.image ? (
                // eslint-disable-next-line @next/next/no-img-element -- image domains are arbitrary user-supplied sites
                <img
                  src={recipe.image}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-14 w-14 shrink-0 rounded-md object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md bg-sage-tint text-sage">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.5}
                    className="h-6 w-6"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8 3v7a2 2 0 0 0 2 2v9M8 3v7a2 2 0 0 1-2 2v9M8 3h0M16 3v18M16 3c-2 0-3 2-3 5s1 4 3 4"
                    />
                  </svg>
                </span>
              )}
              <button
                type="button"
                onClick={() =>
                  setOpenId((current) => (current === recipe.id ? null : recipe.id))
                }
                className="min-w-0 flex-1 text-left"
              >
                <p className="truncate font-display font-semibold text-ink">
                  {recipe.title}
                </p>
                <p className="truncate text-sm text-ink-muted">
                  {recipe.siteName ?? recipe.sourceUrl}
                </p>
              </button>
              <button
                type="button"
                onClick={() => removeRecipe(recipe.id)}
                aria-label="Remove recipe"
                className="shrink-0 rounded-md border border-line p-2 text-ink-muted transition hover:border-rust hover:text-rust-deep"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  className="h-4 w-4"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 7h12M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-8 0 .5 12.5A2 2 0 0 0 9.5 21h5a2 2 0 0 0 2-1.5L17 7"
                  />
                </svg>
              </button>
            </div>
            {openId === recipe.id && (
              <div className="animate-fade-in-up border-t border-line p-4">
                <RecipeResult recipe={recipe} />
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
