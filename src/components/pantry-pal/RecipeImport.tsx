'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { importRecipeIngredients } from '@/ai/flows/import-recipe-ingredients';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Download, Loader2, PlusCircle } from 'lucide-react';
import type { ShoppingListItem } from '@/lib/types';

interface RecipeImportProps {
  categories: string[];
  onAddMultipleItems: (items: Omit<ShoppingListItem, 'id' | 'purchased'>[]) => void;
}

const formSchema = z.object({
  url: z.string().url('Please enter a valid URL.'),
});

interface Ingredient {
  name: string;
  checked: boolean;
}

export function RecipeImport({ categories, onAddMultipleItems }: RecipeImportProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { url: '' },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setIngredients([]);
    try {
      const result = await importRecipeIngredients({ recipeUrl: values.url });
      if (result.ingredients && result.ingredients.length > 0) {
        setIngredients(result.ingredients.map(name => ({ name, checked: true })));
      } else {
        toast({
          variant: 'destructive',
          title: 'No Ingredients Found',
          description: "We couldn't find any ingredients at that URL.",
        });
      }
    } catch (error) {
      console.error('Failed to import recipe:', error);
      toast({
        variant: 'destructive',
        title: 'Import Failed',
        description: 'There was a problem importing the recipe. Please check the URL and try again.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  const handleToggleIngredient = (index: number) => {
    setIngredients(prev => 
      prev.map((ing, i) => i === index ? { ...ing, checked: !ing.checked } : ing)
    );
  };

  const handleAddSelected = () => {
    const selected = ingredients.filter(ing => ing.checked);
    if (selected.length === 0) {
      toast({
        variant: 'destructive',
        title: 'No ingredients selected',
        description: 'Please select some ingredients to add.',
      });
      return;
    }
    const itemsToAdd = selected.map(ing => ({
      name: ing.name,
      quantity: 1,
      category: 'Other',
    }));
    onAddMultipleItems(itemsToAdd);
    setIngredients([]);
    form.reset();
  };

  return (
    <div className="p-4 space-y-4">
      <h3 className="font-headline font-semibold text-lg">Import from Recipe URL</h3>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="url"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input placeholder="https://example.com/your-favorite-recipe" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" disabled={isLoading} className="w-full">
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
            {isLoading ? 'Importing...' : 'Import Ingredients'}
          </Button>
        </form>
      </Form>

      {ingredients.length > 0 && (
        <div className="space-y-4">
          <h4 className="font-semibold">Ingredients Found:</h4>
          <ScrollArea className="h-48 w-full rounded-md border p-4">
            <div className="space-y-2">
              {ingredients.map((ingredient, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <Checkbox
                    id={`ingredient-${index}`}
                    checked={ingredient.checked}
                    onCheckedChange={() => handleToggleIngredient(index)}
                  />
                  <Label htmlFor={`ingredient-${index}`} className="flex-1">{ingredient.name}</Label>
                </div>
              ))}
            </div>
          </ScrollArea>
          <Button onClick={handleAddSelected} className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
             <PlusCircle className="mr-2 h-4 w-4" />
            Add Selected to List
          </Button>
        </div>
      )}
    </div>
  );
}
