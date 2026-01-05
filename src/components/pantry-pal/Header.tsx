import { PantryPalLogo } from '@/components/icons';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { User } from '@/lib/types';
import { Users } from 'lucide-react';

interface HeaderProps {
  users: User[];
  currentUser: User;
  onUserChange: (user: User) => void;
}

export function Header({ users, currentUser, onUserChange }: HeaderProps) {
  const handleUserChange = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (user) {
      onUserChange(user);
    }
  };

  return (
    <header className="border-b">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-8">
        <div className="flex items-center gap-2">
          <PantryPalLogo className="h-8 w-8 text-primary" />
          <h1 className="text-2xl font-bold font-headline text-foreground">
            Dispensa Amica
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-muted-foreground" />
          <Select onValueChange={handleUserChange} value={currentUser.id}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Seleziona utente" />
            </SelectTrigger>
            <SelectContent>
              {users.map((user) => (
                <SelectItem key={user.id} value={user.id}>
                  {user.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </header>
  );
}
