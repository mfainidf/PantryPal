'use client';

import { useState, useEffect } from 'react';
import type { ShoppingListItem, User } from '@/lib/types';
import { CATEGORIES, COMMON_ITEMS, USERS } from '@/lib/data';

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

// Helper to initialize state from data
const initializeUserStates = <T,>(initialData: { [key: string]: T[] }): { [key: string]: T[] } => {
  const state: { [key: string]: T[] } = {};
  USERS.forEach(user => {
    state[user.id] = initialData[user.id] || [];
  });
  return state;
};

export default function Home() {
  const { toast } = useToast();
  const [isMounted, setIsMounted] = useState(false);
  const [currentUser, setCurrentUser] = useState<User>(USERS[0]);
  
  // Initialize state for all users
  const [shoppingLists, setShoppingLists] = useState<{ [key: string]: ShoppingListItem[] }>(() => initializeUserStates<{ [key: string]: ShoppingListItem[] } | any>({}));
  const [histories, setHistories] = useState<{ [key: string]: string[] }>(() => initializeUserStates<{ [key: string]: string[] } | any>({ user1: ["Avocado", "Pomodorini"], user2: ["Yogurt Greco", "Filetto di Salmone"], user3: ["Latte di Mandorla"] }));

  useEffect(() => {
    setIsMounted(true);
    // In a real app, you'd fetch this from a DB or local storage
  }, []);

  const currentShoppingList = shoppingLists[currentUser.id] || [];
  const currentHistory = histories[currentUser.id] || [];

  const handleAddItem = (newItem: Omit<ShoppingListItem, 'id' | 'purchased'>) => {
    const itemToAdd: ShoppingListItem = {
      ...newItem,
      id: `${Date.now()}-${Math.random()}`,
      purchased: false,
    };
    setShoppingLists(prev => ({
      ...prev,
      [currentUser.id]: [...(prev[currentUser.id] || []), itemToAdd],
    }));
    toast({
      title: 'Articolo Aggiunto',
      description: `${newItem.name} è stato aggiunto alla lista di ${currentUser.name}.`,
    });
  };
  
  const handleAddMultipleItems = (items: Omit<ShoppingListItem, 'id' | 'purchased'>[]) => {
    const itemsToAdd: ShoppingListItem[] = items.map(item => ({
      ...item,
      id: `${Date.now()}-${Math.random()}-${item.name}`,
      purchased: false,
    }));
    setShoppingLists(prev => ({
      ...prev,
      [currentUser.id]: [...(prev[currentUser.id] || []), ...itemsToAdd],
    }));
     toast({
      title: `${items.length} Articoli Aggiunti`,
      description: `Nuovi ingredienti sono stati aggiunti alla lista di ${currentUser.name}.`,
    });
  }

  const handleDeleteItem = (id: string) => {
     setShoppingLists(prev => ({
      ...prev,
      [currentUser.id]: (prev[currentUser.id] || []).filter((item) => item.id !== id),
    }));
  };

  const handleTogglePurchased = (id: string) => {
     setShoppingLists(prev => ({
      ...prev,
      [currentUser.id]: (prev[currentUser.id] || []).map((item) =>
        item.id === id ? { ...item, purchased: !item.purchased } : item
      ),
    }));
  };

  const handleClearPurchased = () => {
    const purchasedItems = currentShoppingList.filter((item) => item.purchased);
    if(purchasedItems.length === 0) {
      toast({
        variant: "destructive",
        title: "Nessun articolo da cancellare",
        description: "Non hai contrassegnato nessun articolo come acquistato.",
      });
      return;
    }
    const newHistoryItems = purchasedItems.map(i => i.name);
    setHistories(prev => ({
        ...prev,
        [currentUser.id]: [...new Set([...newHistoryItems, ...(prev[currentUser.id] || [])])],
    }));
    setShoppingLists(prev => ({
        ...prev,
        [currentUser.id]: (prev[currentUser.id] || []).filter((item) => !item.purchased)
    }));
    
    toast({
      title: "Lista Pulita!",
      description: `Gli articoli acquistati sono stati spostati nella cronologia di ${currentUser.name}.`,
    });
  };

  if (!isMounted) {
    return null; // or a loading spinner
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-body">
      <Header 
        users={USERS}
        currentUser={currentUser}
        onUserChange={setCurrentUser}
      />
      <main className="container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          <div className="lg:col-span-3 space-y-6">
            <AddItemForm categories={CATEGORIES} onAddItem={handleAddItem} />
            <Card>
              <CardContent className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-headline font-bold">Lista di {currentUser.name}</h2>
                  <Button variant="ghost" size="sm" onClick={handleClearPurchased} disabled={!currentShoppingList.some(i => i.purchased)}>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Cancella Acquistati
                  </Button>
                </div>
                <ShoppingList
                  items={currentShoppingList}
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
                      pastPurchases={currentHistory}
                      commonlyBoughtItems={COMMON_ITEMS}
                      onAddItem={handleAddItem}
                      categories={CATEGORIES}
                    />
                  </TabsContent>
                  <TabsContent value="recipe" className="mt-4">
                    <RecipeImport onAddMultipleItems={handleAddMultipleItems} categories={CATEGORIES} />
                  </TabsContent>
                  <TabsContent value="history" className="mt-4">
                    <ShoppingHistory history={currentHistory} onAddItem={handleAddItem} categories={CATEGORIES} />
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
