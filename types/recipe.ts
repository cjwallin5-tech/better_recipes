export interface Recipe {
  title: string;
  description?: string;
  image?: string;
  author?: string;
  sourceUrl: string;
  siteName?: string;
  prepTime?: string;
  cookTime?: string;
  totalTime?: string;
  servings?: string;
  ingredients: string[];
  instructions: RecipeInstructionGroup[];
}

export interface RecipeInstructionGroup {
  name?: string;
  steps: string[];
}

export interface SavedRecipe extends Recipe {
  id: string;
  savedAt: string;
}

export interface ExtractError {
  error: string;
}
