import Link from 'next/link';
import { Leaf } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <PublicShell>
      <div className="container py-24 text-center space-y-5">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-50 text-primary">
          <Leaf className="h-7 w-7" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-secondary">404</p>
        <h1 className="font-display text-4xl font-bold">Page Not Found</h1>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          The page you are trying to visit does not exist or has been relocated.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Button asChild><Link href="/">Back to Home</Link></Button>
          <Button variant="outline" asChild><Link href="/services">Explore Services</Link></Button>
        </div>
      </div>
    </PublicShell>
  );
}
