import type { User } from './types';

export const CATEGORIES = [
  "Frutta e Verdura",
  "Latticini e Uova",
  "Colazione",
  "Carne e Pesce",
  "Forno e Pane",
  "Dispensa",
  "Surgelati",
  "Bevande",
  "Snack",
  "Casalinghi",
  "Altro"
];

export const COMMON_ITEMS = [
  "Latte", "Pane", "Uova", "Burro", "Formaggio", "Mele", "Banane", "Petto di Pollo", "Carne Macinata", "Pasta", "Riso", "Cereali", "Caffè", "Carta Igienica", "Olio d'oliva"
];

export const USERS: User[] = [
  { id: 'user1', name: 'Anna' },
  { id: 'user2', name: 'Marco' },
  { id: 'user3', name: 'Lore' },
];

export const INITIAL_HISTORY: { [key: string]: string[] } = {
  user1: ["Avocado", "Pomodorini", "Yogurt Greco"],
  user2: ["Filetto di Salmone", "Latte di Mandorla"],
  user3: ["Cereali per la colazione", "Succo d'arancia"],
};
