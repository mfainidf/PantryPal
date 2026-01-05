import { PantryPalLogo } from '@/components/icons';

export function Header() {
  return (
    <header className="border-b">
      <div className="container mx-auto flex h-16 items-center px-4 md:px-8">
        <div className="flex items-center gap-2">
          <PantryPalLogo className="h-8 w-8 text-primary" />
          <h1 className="text-2xl font-bold font-headline text-foreground">
            Dispensa Amica
          </h1>
        </div>
      </div>
    </header>
  );
}
