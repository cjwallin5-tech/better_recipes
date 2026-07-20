import type { RecipeInstructionGroup } from "@/types/recipe";

export function InstructionList({ groups }: { groups: RecipeInstructionGroup[] }) {
  return (
    <div className="flex flex-col gap-6">
      {groups.map((group, groupIndex) => (
        <div key={groupIndex}>
          {group.name && (
            <h3 className="mb-2 font-display font-semibold text-ink">{group.name}</h3>
          )}
          <ol className="flex flex-col gap-3">
            {group.steps.map((step, stepIndex) => (
              <li key={stepIndex} className="flex gap-3 text-sm text-ink">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-sm border border-line font-display text-xs font-semibold text-rust">
                  {stepIndex + 1}
                </span>
                <span className="pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}
