import type { Recipe } from "@/types/recipe";
import { RecipeMeta } from "@/components/recipe/RecipeMeta";
import { IngredientList } from "@/components/recipe/IngredientList";
import { InstructionList } from "@/components/recipe/InstructionList";
import { SaveButton } from "@/components/recipe/SaveButton";

export function RecipeResult({ recipe }: { recipe: Recipe }) {
  return (
    <article className="flex w-full max-w-3xl flex-col gap-6 rounded-xl border border-line bg-paper-raised p-6 shadow-sm sm:p-8">
      {recipe.image ? (
        // eslint-disable-next-line @next/next/no-img-element -- image domains are arbitrary user-supplied sites
        <img
          src={recipe.image}
          alt={recipe.title}
          referrerPolicy="no-referrer"
          className="max-h-80 w-full rounded-lg object-cover"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      ) : (
        <div className="flex h-40 w-full items-center justify-center rounded-lg bg-sage-tint text-sage">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            className="h-10 w-10"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8 3v7a2 2 0 0 0 2 2v9M8 3v7a2 2 0 0 1-2 2v9M8 3h0M16 3v18M16 3c-2 0-3 2-3 5s1 4 3 4"
            />
          </svg>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-ink">{recipe.title}</h2>
          <a
            href={recipe.sourceUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="text-sm text-rust hover:underline"
          >
            {recipe.siteName ?? recipe.sourceUrl}
          </a>
          {recipe.description && (
            <p className="mt-3 text-sm text-ink-muted">{recipe.description}</p>
          )}
        </div>
        <SaveButton recipe={recipe} />
      </div>

      <RecipeMeta recipe={recipe} />

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-[minmax(0,240px)_1fr]">
        <section>
          <h3 className="mb-3 font-display text-lg font-semibold text-ink">Ingredients</h3>
          <IngredientList ingredients={recipe.ingredients} />
        </section>
        <section>
          <h3 className="mb-3 font-display text-lg font-semibold text-ink">Instructions</h3>
          <InstructionList groups={recipe.instructions} />
        </section>
      </div>
    </article>
  );
}
