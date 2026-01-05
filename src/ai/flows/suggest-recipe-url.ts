'use server';

/**
 * @fileOverview An AI agent that suggests a recipe URL based on a text prompt.
 *
 * - suggestRecipeUrl - A function that suggests a recipe URL.
 * - SuggestRecipeUrlInput - The input type for the suggestRecipeUrl function.
 * - SuggestRecipeUrlOutput - The return type for the suggestRecipeUrl function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestRecipeUrlInputSchema = z.object({
  prompt: z.string().describe('The user\'s recipe request, e.g., "spaghetti carbonara".'),
});
export type SuggestRecipeUrlInput = z.infer<typeof SuggestRecipeUrlInputSchema>;

const SuggestRecipeUrlOutputSchema = z.object({
  url: z.string().url().describe('A single, high-quality URL for the requested recipe.'),
});
export type SuggestRecipeUrlOutput = z.infer<typeof SuggestRecipeUrlOutputSchema>;

export async function suggestRecipeUrl(input: SuggestRecipeUrlInput): Promise<SuggestRecipeUrlOutput> {
  return suggestRecipeUrlFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestRecipeUrlPrompt',
  input: {schema: SuggestRecipeUrlInputSchema},
  output: {schema: SuggestRecipeUrlOutputSchema},
  prompt: `You are a recipe search expert. Given the user's recipe request, find a single, high-quality, and reliable recipe URL from a well-known recipe website (like Giallo Zafferano, Allrecipes, Bon Appétit, etc.).

Return only the URL.

User request: {{{prompt}}}`,
});

const suggestRecipeUrlFlow = ai.defineFlow(
  {
    name: 'suggestRecipeUrlFlow',
    inputSchema: SuggestRecipeUrlInputSchema,
    outputSchema: SuggestRecipeUrlOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
