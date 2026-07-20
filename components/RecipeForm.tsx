"use client";

import { useState } from "react";

interface RecipeFormProps {
  onSubmit: (url: string) => void;
  loading: boolean;
}

export function RecipeForm({ onSubmit, loading }: RecipeFormProps) {
  const [url, setUrl] = useState("");

  return (
    <form
      className="flex w-full max-w-xl flex-col gap-3 sm:flex-row"
      onSubmit={(e) => {
        e.preventDefault();
        if (url.trim()) onSubmit(url.trim());
      }}
    >
      <input
        type="url"
        required
        placeholder="Paste a recipe link"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        className="flex-1 rounded-md border border-line bg-paper-raised px-4 py-3 text-sm text-ink shadow-sm placeholder:text-ink-muted focus:border-rust focus:outline-none focus:ring-1 focus:ring-rust"
      />
      <button
        type="submit"
        disabled={loading}
        className="flex items-center justify-center gap-2 rounded-md bg-rust px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rust-deep disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading && (
          <svg
            className="h-4 w-4 animate-spin"
            viewBox="0 0 24 24"
            fill="none"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        )}
        {loading ? "Fetching…" : "Get recipe"}
      </button>
    </form>
  );
}
