'use client';

import type { ShoppingListItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea } from '../ui/scroll-area';

interface ShoppingListProps {
  items: ShoppingListItem[];
  onDeleteItem: (id: string) => void;
  onTogglePurchased: (id: string) => void;
}

export function ShoppingList({ items, onDeleteItem, onTogglePurchased }: ShoppingListProps) {
  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">La tua lista della spesa è vuota.</p>
        <p className="text-sm text-muted-foreground/80">Aggiungi alcuni articoli per iniziare!</p>
      </div>
    );
  }

  const groupedItems = items.reduce((acc, item) => {
    (acc[item.category] = acc[item.category] || []).push(item);
    return acc;
  }, {} as Record<string, ShoppingListItem[]>);

  const defaultOpen = Object.keys(groupedItems);

  return (
    <Accordion type="multiple" defaultValue={defaultOpen} className="w-full">
      {Object.entries(groupedItems).map(([category, categoryItems]) => (
        <AccordionItem value={category} key={category}>
          <AccordionTrigger className="font-headline text-lg hover:no-underline">
            {category}
          </AccordionTrigger>
          <AccordionContent>
            <ul className="space-y-3">
              {categoryItems.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center gap-4 p-3 rounded-lg bg-muted/50 transition-colors"
                >
                  <Checkbox
                    id={item.id}
                    checked={item.purchased}
                    onCheckedChange={() => onTogglePurchased(item.id)}
                    aria-label={`Contrassegna ${item.name} come acquistato`}
                  />
                  <div className="flex-1 grid grid-cols-3 items-center gap-2">
                     <label
                      htmlFor={item.id}
                      className={cn(
                        "font-medium col-span-2 cursor-pointer",
                        item.purchased && "line-through text-muted-foreground"
                      )}
                    >
                      {item.name}
                    </label>
                    <span
                      className={cn(
                        "text-sm text-muted-foreground",
                        item.purchased && "line-through"
                      )}
                    >
                      Qtà: {item.quantity}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={() => onDeleteItem(item.id)}
                    aria-label={`Elimina ${item.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </li>
              ))}
            </ul>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
