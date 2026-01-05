'use server';

/**
 * @fileOverview A recipe ingredient importer AI agent.
 *
 * - importRecipeIngredients - A function that handles the recipe ingredient extraction process.
 * - ImportRecipeIngredientsInput - The input type for the importRecipeIngredients function.
 * - ImportRecipeIngredientsOutput - The return type for the importRecipeIngredients function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ImportRecipeIngredientsInputSchema = z.object({
  recipeUrl: z.string().describe('The URL of the recipe to import.'),
});
export type ImportRecipeIngredientsInput = z.infer<typeof ImportRecipeIngredientsInputSchema>;

const ImportRecipeIngredientsOutputSchema = z.object({
  ingredients: z.array(z.string()).describe('The list of ingredients extracted from the recipe.'),
});
export type ImportRecipeIngredientsOutput = z.infer<typeof ImportRecipeIngredientsOutputSchema>;

export async function importRecipeIngredients(input: ImportRecipeIngredientsInput): Promise<ImportRecipeIngredientsOutput> {
  return importRecipeIngredientsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'importRecipeIngredientsPrompt',
  input: {schema: ImportRecipeIngredientsInputSchema},
  output: {schema: ImportRecipeIngredientsOutputSchema},
  prompt: `You are a recipe ingredient extraction expert. Extract the ingredients from the recipe at the following URL. Return only the ingredients list. Do not include any other information.

URL: {{{recipeUrl}}}`,
});

const importRecipeIngredientsFlow = ai.defineFlow(
  {
    name: 'importRecipeIngredientsFlow',
    inputSchema: ImportRecipeIngredientsInputSchema,
    outputSchema: ImportRecipeIngredientsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
