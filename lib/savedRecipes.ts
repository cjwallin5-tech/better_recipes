import type { Recipe, SavedRecipe } from "@/types/recipe";

const STORAGE_KEY = "kept-recipes:saved";
const listeners = new Set<() => void>();

const EMPTY: SavedRecipe[] = [];

let cache: SavedRecipe[] = EMPTY;
let hydrated = false;

function readFromStorage(): SavedRecipe[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function ensureHydrated(): void {
  if (hydrated || typeof window === "undefined") return;
  cache = readFromStorage();
  hydrated = true;
}

function commit(recipes: SavedRecipe[]): void {
  cache = recipes;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
  listeners.forEach((listener) => listener());
}

/** Subscribes to changes in saved recipes, for use with useSyncExternalStore. */
export function subscribe(callback: () => void): () => void {
  ensureHydrated();
  listeners.add(callback);

  function onStorage() {
    cache = readFromStorage();
    callback();
  }
  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

/** Stable snapshot for useSyncExternalStore — same reference until a mutation occurs. */
export function getSnapshot(): SavedRecipe[] {
  ensureHydrated();
  return cache;
}

export function getServerSnapshot(): SavedRecipe[] {
  return EMPTY;
}

export function findSavedByUrl(sourceUrl: string): SavedRecipe | undefined {
  ensureHydrated();
  return cache.find((r) => r.sourceUrl === sourceUrl);
}

export function saveRecipe(recipe: Recipe): SavedRecipe {
  ensureHydrated();
  const existing = findSavedByUrl(recipe.sourceUrl);
  if (existing) return existing;

  const saved: SavedRecipe = {
    ...recipe,
    id: crypto.randomUUID(),
    savedAt: new Date().toISOString(),
  };
  commit([...cache, saved]);
  return saved;
}

export function removeRecipe(id: string): void {
  ensureHydrated();
  commit(cache.filter((r) => r.id !== id));
}
