"use client";

import { useSyncExternalStore } from "react";
import { getServerSnapshot, getSnapshot, subscribe } from "@/lib/savedRecipes";
import type { SavedRecipe } from "@/types/recipe";

/** Live list of saved recipes, kept in sync with localStorage across components/tabs. */
export function useSavedRecipes(): SavedRecipe[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
