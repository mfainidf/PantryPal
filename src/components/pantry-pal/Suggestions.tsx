'use client';

import { useState, useTransition } from 'react';
import { suggestShoppingItems } from '@/ai/flows/suggest-shopping-items';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { Plus, Sparkles, Loader2, Search } from 'lucide-react';
import type { ShoppingListItem } from '@/lib/types';

interface SuggestionsProps {
  pastPurchases: string[];
  commonlyBoughtItems: string[];
  categories: string[];
  onAddItem: (item: Omit<ShoppingListItem, 'id' | 'purchased'>) => void;
}

export function Suggestions({ pastPurchases, commonlyBoughtItems, categories, onAddItem }: SuggestionsProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [suggestedItems, setSuggestedItems] = useState<string[]>([]);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleGetSuggestions = (term: string) => {
    startTransition(async () => {
      try {
        const result = await suggestShoppingItems({
          pastPurchases,
          commonlyBoughtItems,
          searchTerm: term,
        });
        setSuggestedItems(result.suggestedItems);
      } catch (error) {
        console.error('Failed to get suggestions:', error);
        toast({
          variant: 'destructive',
          title: 'Suggerimento Fallito',
          description: 'Impossibile recuperare i suggerimenti in questo momento.',
        });
      }
    });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleGetSuggestions(searchTerm);
  };
  
  const handleQuickSuggest = () => {
    setSearchTerm('');
    handleGetSuggestions('');
  }

  const handleAddItem = (itemName: string) => {
    onAddItem({
      name: itemName,
      quantity: 1,
      category: 'Altro',
    });
  };

  return (
    <div className="p-4 space-y-4">
      <h3 className="font-headline font-semibold text-lg">Hai bisogno di qualche idea?</h3>
      <form onSubmit={handleSearchSubmit} className="flex gap-2">
        <Input
          placeholder="Cerca un articolo..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <Button type="submit" size="icon" variant="outline" aria-label="Cerca" disabled={isPending}>
          {isPending && searchTerm ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
        </Button>
      </form>
       <Button onClick={handleQuickSuggest} disabled={isPending} className="w-full">
        {isPending && !searchTerm ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
        Suggerisci Articoli
      </Button>

      {suggestedItems.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-semibold text-sm">Suggerimenti:</h4>
          <ScrollArea className="h-48 w-full">
             <div className="space-y-2 pr-4">
                {suggestedItems.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-2 rounded-md bg-muted/50">
                    <span className="text-sm">{item}</span>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleAddItem(item)}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
            </div>
          </ScrollArea>
        </div>
      )}
    </div>
  );
}
