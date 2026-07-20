import type { Recipe } from "@/types/recipe";

export function RecipeMeta({ recipe }: { recipe: Recipe }) {
  const items = [
    { label: "Prep", value: recipe.prepTime },
    { label: "Cook", value: recipe.cookTime },
    { label: "Total", value: recipe.totalTime },
    { label: "Servings", value: recipe.servings },
  ].filter((item) => item.value);

  if (items.length === 0) return null;

  return (
    <dl className="flex flex-wrap gap-x-6 gap-y-2 border-y border-line py-4">
      {items.map((item) => (
        <div key={item.label} className="flex flex-col">
          <dt className="text-xs uppercase tracking-wide text-ink-muted">{item.label}</dt>
          <dd className="text-sm font-medium text-ink">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
