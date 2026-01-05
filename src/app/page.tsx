'use client';

import { useState, useEffect } from 'react';
import type { ShoppingListItem } from '@/lib/types';
import { CATEGORIES, COMMON_ITEMS, INITIAL_HISTORY } from '@/lib/data';

import { Header } from '@/components/pantry-pal/Header';
import { AddItemForm } from '@/components/pantry-pal/AddItemForm';
import { ShoppingList } from '@/components/pantry-pal/ShoppingList';
import { Suggestions } from '@/components/pantry-pal/Suggestions';
import { RecipeImport } from '@/components/pantry-pal/RecipeImport';
import { ShoppingHistory } from '@/components/pantry-pal/ShoppingHistory';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { History, Lightbulb, UtensilsCrossed, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Home() {
  const { toast } = useToast();
  const [shoppingList, setShoppingList] = useState<ShoppingListItem[]>([]);
  const [history, setHistory] = useState<string[]>(INITIAL_HISTORY);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    // In a real app, you'd fetch this from a DB or local storage
    // For now, we just ensure it runs on client
  }, []);

  const handleAddItem = (newItem: Omit<ShoppingListItem, 'id' | 'purchased'>) => {
    const itemToAdd: ShoppingListItem = {
      ...newItem,
      id: `${Date.now()}-${Math.random()}`,
      purchased: false,
    };
    setShoppingList((prev) => [...prev, itemToAdd]);
    toast({
      title: 'Articolo Aggiunto',
      description: `${newItem.name} è stato aggiunto alla tua lista.`,
    });
  };
  
  const handleAddMultipleItems = (items: Omit<ShoppingListItem, 'id' | 'purchased'>[]) => {
    const itemsToAdd: ShoppingListItem[] = items.map(item => ({
      ...item,
      id: `${Date.now()}-${Math.random()}-${item.name}`,
      purchased: false,
    }));
    setShoppingList(prev => [...prev, ...itemsToAdd]);
     toast({
      title: `${items.length} Articoli Aggiunti`,
      description: `Nuovi ingredienti sono stati aggiunti alla tua lista.`,
    });
  }

  const handleDeleteItem = (id: string) => {
    setShoppingList((prev) => prev.filter((item) => item.id !== id));
  };

  const handleTogglePurchased = (id: string) => {
    setShoppingList((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, purchased: !item.purchased } : item
      )
    );
  };

  const handleClearPurchased = () => {
    const purchasedItems = shoppingList.filter((item) => item.purchased);
    if(purchasedItems.length === 0) {
      toast({
        variant: "destructive",
        title: "Nessun articolo da cancellare",
        description: "Non hai contrassegnato nessun articolo come acquistato.",
      });
      return;
    }
    const newHistory = [...new Set([...purchasedItems.map(i => i.name), ...history])];
    setHistory(newHistory);
    setShoppingList((prev) => prev.filter((item) => !item.purchased));
    toast({
      title: "Lista Pulita!",
      description: "Gli articoli acquistati sono stati spostati nella tua cronologia.",
    });
  };

  if (!isMounted) {
    return null; // or a loading spinner
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-body">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          <div className="lg:col-span-3 space-y-6">
            <AddItemForm categories={CATEGORIES} onAddItem={handleAddItem} />
            <Card>
              <CardContent className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-headline font-bold">La Tua Lista della Spesa</h2>
                  <Button variant="ghost" size="sm" onClick={handleClearPurchased} disabled={!shoppingList.some(i => i.purchased)}>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Cancella Acquistati
                  </Button>
                </div>
                <ShoppingList
                  items={shoppingList}
                  onDeleteItem={handleDeleteItem}
                  onTogglePurchased={handleTogglePurchased}
                />
              </CardContent>
            </Card>
          </div>
          <div className="lg:col-span-2 space-y-6 lg:sticky lg:top-8">
            <Card>
              <CardContent className="p-2 sm:p-4">
                <Tabs defaultValue="suggestions">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="suggestions"><Lightbulb className="w-4 h-4 mr-1.5 hidden sm:inline-block"/>Suggerimenti</TabsTrigger>
                    <TabsTrigger value="recipe"><UtensilsCrossed className="w-4 h-4 mr-1.5 hidden sm:inline-block"/>Ricetta</TabsTrigger>
                    <TabsTrigger value="history"><History className="w-4 h-4 mr-1.5 hidden sm:inline-block"/>Cronologia</TabsTrigger>
                  </TabsList>
                  <TabsContent value="suggestions" className="mt-4">
                    <Suggestions
                      pastPurchases={history}
                      commonlyBoughtItems={COMMON_ITEMS}
                      onAddItem={handleAddItem}
                      categories={CATEGORIES}
                    />
                  </TabsContent>
                  <TabsContent value="recipe" className="mt-4">
                    <RecipeImport onAddMultipleItems={handleAddMultipleItems} categories={CATEGORIES} />
                  </TabsContent>
                  <TabsContent value="history" className="mt-4">
                    <ShoppingHistory history={history} onAddItem={handleAddItem} categories={CATEGORIES} />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
