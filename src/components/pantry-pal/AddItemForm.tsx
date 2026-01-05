'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Loader2, LocateFixed, PlusCircle } from 'lucide-react';
import type { ShoppingListItem } from '@/lib/types';
import { suggestStores } from '@/ai/flows/suggest-stores';
import { useToast } from '@/hooks/use-toast';

interface AddItemFormProps {
  categories: string[];
  onAddItem: (item: Omit<ShoppingListItem, 'id' | 'purchased'>) => void;
}

const formSchema = z.object({
  name: z.string().min(1, 'Il nome dell\'articolo è obbligatorio.'),
  quantity: z.coerce.number().min(1, 'La quantità deve essere almeno 1.'),
  category: z.string().min(1, 'Seleziona una categoria.'),
  store: z.string().optional(),
});

export function AddItemForm({ categories, onAddItem }: AddItemFormProps) {
  const [isLocating, setIsLocating] = useState(false);
  const [suggestedStores, setSuggestedStores] = useState<string[]>([]);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      quantity: 1,
      category: categories[0] || '',
      store: '',
    },
  });

  const handleSuggestStores = () => {
    setIsLocating(true);
    if (!navigator.geolocation) {
      toast({
        variant: 'destructive',
        title: 'Geolocalizzazione non supportata',
        description: 'Il tuo browser non supporta la geolocalizzazione.',
      });
      setIsLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const result = await suggestStores({ latitude, longitude });
          setSuggestedStores(result.stores);
          if (result.stores.length > 0) {
             form.setValue('store', result.stores[0]);
          }
        } catch (error) {
          console.error('Failed to suggest stores:', error);
          toast({
            variant: 'destructive',
            title: 'Suggerimento Negozi Fallito',
            description: 'Impossibile ottenere suggerimenti per i negozi in questo momento.',
          });
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        console.error('Geolocation error:', error);
        toast({
          variant: 'destructive',
          title: 'Errore di Geolocalizzazione',
          description: 'Impossibile ottenere la tua posizione. Assicurati di aver concesso le autorizzazioni.',
        });
        setIsLocating(false);
      }
    );
  };


  function onSubmit(values: z.infer<typeof formSchema>) {
    onAddItem(values);
    form.reset({
        ...form.getValues(),
        name: '',
        quantity: 1,
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Aggiungi un Nuovo Articolo</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
             <FormField
              control={form.control}
              name="store"
              render={({ field }) => (
                <FormItem className="md:col-span-6">
                  <FormLabel>Negozio (Opzionale)</FormLabel>
                  <div className="flex gap-2">
                    <FormControl>
                      <Input placeholder="es. Supermercato ABC" {...field} list="store-suggestions" />
                    </FormControl>
                     <Button type="button" variant="outline" size="icon" onClick={handleSuggestStores} disabled={isLocating}>
                      {isLocating ? <Loader2 className="animate-spin" /> : <LocateFixed />}
                    </Button>
                  </div>
                  {suggestedStores.length > 0 && (
                    <datalist id="store-suggestions">
                      {suggestedStores.map(store => <option key={store} value={store} />)}
                    </datalist>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="md:col-span-3">
                  <FormLabel>Nome Articolo</FormLabel>
                  <FormControl>
                    <Input placeholder="es. Mele Biologiche" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="quantity"
              render={({ field }) => (
                <FormItem className="md:col-span-1">
                  <FormLabel>Qtà</FormLabel>
                  <FormControl>
                    <Input type="number" min="1" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel>Categoria</FormLabel>
                   <Select onValueChange={field.onChange} value={field.value} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleziona una categoria" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full md:col-span-6 bg-accent text-accent-foreground hover:bg-accent/90">
              <PlusCircle className="mr-2 h-4 w-4" />
              Aggiungi alla Lista
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
