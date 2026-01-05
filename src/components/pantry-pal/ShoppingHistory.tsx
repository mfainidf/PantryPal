'use client';

import type { ShoppingListItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Plus } from 'lucide-react';

interface ShoppingHistoryProps {
  history: string[];
  categories: string[];
  onAddItem: (item: Omit<ShoppingListItem, 'id' | 'purchased'>) => void;
}

export function ShoppingHistory({ history, categories, onAddItem }: ShoppingHistoryProps) {
  const handleReAdd = (itemName: string) => {
    onAddItem({
      name: itemName,
      quantity: 1,
      category: 'Altro',
    });
  };

  return (
    <div className="p-4 space-y-4">
      <h3 className="font-headline font-semibold text-lg">Acquistati di Recente</h3>
      {history.length > 0 ? (
        <ScrollArea className="h-72 w-full">
          <div className="space-y-2 pr-4">
            {history.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-2 rounded-md bg-muted/50">
                <span className="text-sm">{item}</span>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleReAdd(item)}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </ScrollArea>
      ) : (
        <p className="text-sm text-muted-foreground text-center py-8">La tua cronologia acquisti è vuota.</p>
      )}
    </div>
  );
}
