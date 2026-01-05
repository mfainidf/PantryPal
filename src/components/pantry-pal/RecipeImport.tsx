'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { importRecipeIngredients } from '@/ai/flows/import-recipe-ingredients';
import { suggestRecipeUrl } from '@/ai/flows/suggest-recipe-url';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Form, FormControl, FormField, FormItem, FormMessage, FormLabel } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Download, Loader2, PlusCircle, Search } from 'lucide-react';
import type { ShoppingListItem } from '@/lib/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface RecipeImportProps {
  categories: string[];
  onAddMultipleItems: (items: Omit<ShoppingListItem, 'id' | 'purchased'>[]) => void;
}

const urlFormSchema = z.object({
  url: z.string().url('Inserisci un URL valido.'),
});

const promptFormSchema = z.object({
  prompt: z.string().min(3, 'La ricerca deve contenere almeno 3 caratteri.'),
});

interface Ingredient {
  name: string;
  checked: boolean;
}

export function RecipeImport({ categories, onAddMultipleItems }: RecipeImportProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const { toast } = useToast();
  const [foundUrl, setFoundUrl] = useState('');

  const urlForm = useForm<z.infer<typeof urlFormSchema>>({
    resolver: zodResolver(urlFormSchema),
    defaultValues: { url: '' },
  });

  const promptForm = useForm<z.infer<typeof promptFormSchema>>({
    resolver: zodResolver(promptFormSchema),
    defaultValues: { prompt: '' },
  });

  async function fetchIngredients(url: string) {
    setIsLoading(true);
    setIngredients([]);
    setFoundUrl('');
    try {
      const result = await importRecipeIngredients({ recipeUrl: url });
      if (result.ingredients && result.ingredients.length > 0) {
        setIngredients(result.ingredients.map(name => ({ name, checked: true })));
        urlForm.setValue('url', url);
        setFoundUrl(url);
      } else {
        toast({
          variant: 'destructive',
          title: 'Nessun Ingrediente Trovato',
          description: "Non siamo riusciti a trovare nessun ingrediente a quell'URL.",
        });
      }
    } catch (error) {
      console.error('Failed to import recipe:', error);
      toast({
        variant: 'destructive',
        title: 'Importazione Fallita',
        description: 'C\'è stato un problema durante l\'importazione della ricetta. Controlla l\'URL e riprova.',
      });
    } finally {
      setIsLoading(false);
    }
  }
  
  async function onUrlSubmit(values: z.infer<typeof urlFormSchema>) {
    fetchIngredients(values.url);
  }

  async function onPromptSubmit(values: z.infer<typeof promptFormSchema>) {
    setIsLoading(true);
    setIngredients([]);
    setFoundUrl('');
    try {
        const urlResult = await suggestRecipeUrl({ prompt: values.prompt });
        if (urlResult && urlResult.url) {
            await fetchIngredients(urlResult.url);
        } else {
            toast({
                variant: "destructive",
                title: "URL non trovato",
                description: "Impossibile trovare una ricetta per la tua ricerca. Prova a essere più specifico."
            });
            setIsLoading(false);
        }
    } catch (error) {
        console.error('Failed to find recipe URL:', error);
        toast({
            variant: 'destructive',
            title: 'Ricerca Fallita',
            description: 'Si è verificato un problema durante la ricerca della ricetta.',
        });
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
        title: 'Nessun ingrediente selezionato',
        description: 'Seleziona alcuni ingredienti da aggiungere.',
      });
      return;
    }
    const itemsToAdd = selected.map(ing => ({
      name: ing.name,
      quantity: 1,
      category: 'Altro',
    }));
    onAddMultipleItems(itemsToAdd);
    setIngredients([]);
    urlForm.reset();
    promptForm.reset();
    setFoundUrl('');
  };

  return (
    <div className="p-4 space-y-4">
      <h3 className="font-headline font-semibold text-lg">Importa Ricetta</h3>
       <Tabs defaultValue="search" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="search">Cerca Ricetta</TabsTrigger>
          <TabsTrigger value="url">Usa URL</TabsTrigger>
        </TabsList>
        <TabsContent value="search" className="mt-4">
          <Form {...promptForm}>
            <form onSubmit={promptForm.handleSubmit(onPromptSubmit)} className="space-y-4">
              <FormField
                control={promptForm.control}
                name="prompt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cosa vuoi cucinare?</FormLabel>
                    <FormControl>
                      <Input placeholder="es. Spaghetti alla Carbonara" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
                {isLoading ? 'Ricerca...' : 'Trova Ricetta'}
              </Button>
            </form>
          </Form>
        </TabsContent>
        <TabsContent value="url" className="mt-4">
           <Form {...urlForm}>
              <form onSubmit={urlForm.handleSubmit(onUrlSubmit)} className="space-y-4">
                <FormField
                  control={urlForm.control}
                  name="url"
                  render={({ field }) => (
                    <FormItem>
                       <FormLabel>Incolla URL della ricetta</FormLabel>
                      <FormControl>
                        <Input placeholder="https://..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
                  {isLoading ? 'Importazione...' : 'Importa Ingredienti'}
                </Button>
              </form>
            </Form>
        </TabsContent>
      </Tabs>

      {foundUrl && ingredients.length > 0 && (
         <div className="text-sm text-center text-muted-foreground">
          Ingredienti trovati da: <a href={foundUrl} target="_blank" rel="noopener noreferrer" className="underline">{new URL(foundUrl).hostname}</a>
        </div>
      )}

      {ingredients.length > 0 && (
        <div className="space-y-4 pt-4 border-t">
          <h4 className="font-semibold">Ingredienti Trovati:</h4>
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
            Aggiungi Selezionati alla Lista
          </Button>
        </div>
      )}
    </div>
  );
}
