"use client";

import { useState } from "react";
import { RecipeForm } from "@/components/RecipeForm";
import { RecipeResult } from "@/components/recipe/RecipeResult";
import type { Recipe } from "@/types/recipe";

export default function Home() {
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(url: string) {
    setLoading(true);
    setError(null);
    setRecipe(null);
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }
      setRecipe(data as Recipe);
    } catch {
      setError("Something went wrong. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-full flex-col items-center gap-10 px-4 py-16">
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-line bg-paper-raised text-rust shadow-sm">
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
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
          Just the recipe
        </h1>
        <p className="max-w-md text-ink-muted">
          Paste a link to a recipe from any site and get the ingredients and
          steps — no life story or ads.
        </p>
      </div>

      <RecipeForm onSubmit={handleSubmit} loading={loading} />

      {error && (
        <p className="w-full max-w-xl animate-fade-in-up rounded-md border border-rust/30 bg-rust/5 px-4 py-3 text-center text-sm text-rust-deep">
          {error}
        </p>
      )}

      {recipe && (
        <div className="w-full max-w-3xl animate-fade-in-up">
          <RecipeResult recipe={recipe} />
        </div>
      )}
    </div>
  );
}
