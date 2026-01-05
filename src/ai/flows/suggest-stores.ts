'use server';

/**
 * @fileOverview An AI agent that suggests nearby stores based on geolocation.
 *
 * - suggestStores - A function that suggests nearby stores.
 * - SuggestStoresInput - The input type for the suggestStores function.
 * - SuggestStoresOutput - The return type for the suggestStores function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestStoresInputSchema = z.object({
  latitude: z.number().describe('The latitude of the user.'),
  longitude: z.number().describe('The longitude of the user.'),
});
export type SuggestStoresInput = z.infer<typeof SuggestStoresInputSchema>;

const SuggestStoresOutputSchema = z.object({
  stores: z.array(z.string()).describe('A list of suggested nearby store names.'),
});
export type SuggestStoresOutput = z.infer<typeof SuggestStoresOutputSchema>;

export async function suggestStores(input: SuggestStoresInput): Promise<SuggestStoresOutput> {
  return suggestStoresFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestStoresPrompt',
  input: {schema: SuggestStoresInputSchema},
  output: {schema: SuggestStoresOutputSchema},
  prompt: `You are a helpful assistant. Based on the user's location (latitude: {{{latitude}}}, longitude: {{{longitude}}}), suggest a list of 5 nearby grocery stores or supermarkets. 

Provide only the names of the stores.`,
});

const suggestStoresFlow = ai.defineFlow(
  {
    name: 'suggestStoresFlow',
    inputSchema: SuggestStoresInputSchema,
    outputSchema: SuggestStoresOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
