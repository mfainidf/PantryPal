'use server';

/**
 * @fileOverview AI agent that suggests shopping items based on past purchases and commonly bought items.
 *
 * - suggestShoppingItems - A function that suggests shopping items.
 * - SuggestShoppingItemsInput - The input type for the suggestShoppingItems function.
 * - SuggestShoppingItemsOutput - The return type for the suggestShoppingItems function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestShoppingItemsInputSchema = z.object({
  pastPurchases: z
    .array(z.string())
    .describe('A list of items the user has purchased in the past.'),
  commonlyBoughtItems: z
    .array(z.string())
    .describe('A list of items that are commonly bought.'),
  searchTerm: z
    .string()
    .optional()
    .describe('Optional search term to filter suggestions.'),
});

export type SuggestShoppingItemsInput = z.infer<typeof SuggestShoppingItemsInputSchema>;

const SuggestShoppingItemsOutputSchema = z.object({
  suggestedItems: z
    .array(z.string())
    .describe('A list of suggested shopping items.'),
});

export type SuggestShoppingItemsOutput = z.infer<typeof SuggestShoppingItemsOutputSchema>;

export async function suggestShoppingItems(
  input: SuggestShoppingItemsInput
): Promise<SuggestShoppingItemsOutput> {
  return suggestShoppingItemsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestShoppingItemsPrompt',
  input: {schema: SuggestShoppingItemsInputSchema},
  output: {schema: SuggestShoppingItemsOutputSchema},
  prompt: `You are a helpful shopping assistant. Based on the user's past purchases and a list of commonly bought items, suggest items they might need to add to their shopping list.

Past Purchases:
{{#each pastPurchases}}- {{this}}\n{{/each}}

Commonly Bought Items:
{{#each commonlyBoughtItems}}- {{this}}\n{{/each}}

{{#if searchTerm}}
The user is also searching for: {{searchTerm}}
{{/if}}

Suggest items that the user is likely to need, and format the output as a list of strings.
Do not repeat any items that are already in the past purchases list.
Do not include categories of food like "Snacks", only specific items.
`,
});

const suggestShoppingItemsFlow = ai.defineFlow(
  {
    name: 'suggestShoppingItemsFlow',
    inputSchema: SuggestShoppingItemsInputSchema,
    outputSchema: SuggestShoppingItemsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
