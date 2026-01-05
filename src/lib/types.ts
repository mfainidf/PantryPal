export interface ShoppingListItem {
  id: string;
  name: string;
  quantity: number;
  category: string;
  purchased: boolean;
  store?: string;
}

export interface User {
  id: string;
  name: string;
}
