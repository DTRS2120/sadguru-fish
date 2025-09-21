import { Fish } from 'lucide-react';

export default function Header() {
  return (
    <header className="bg-primary text-primary-foreground shadow-md">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center gap-3">
          <Fish className="w-8 h-8" />
          <h1 className="text-3xl font-headline tracking-wider">Sadguru Fish</h1>
        </div>
      </div>
    </header>
  );
}
