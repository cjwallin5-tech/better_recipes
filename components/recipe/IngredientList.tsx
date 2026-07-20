"use client";

import { useState } from "react";

export function IngredientList({ ingredients }: { ingredients: string[] }) {
  const [checked, setChecked] = useState<Set<number>>(new Set());

  function toggle(index: number) {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  return (
    <ul className="flex flex-col gap-2">
      {ingredients.map((ingredient, index) => (
        <li key={index}>
          <label className="flex cursor-pointer items-start gap-3 text-sm text-ink">
            <input
              type="checkbox"
              checked={checked.has(index)}
              onChange={() => toggle(index)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded-sm border-line text-rust focus:ring-rust"
            />
            <span className={checked.has(index) ? "text-ink-muted line-through" : ""}>
              {ingredient}
            </span>
          </label>
        </li>
      ))}
    </ul>
  );
}
