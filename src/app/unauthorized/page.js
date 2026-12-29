import Link from 'next/link';
import { Lock } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { Button } from '@/components/ui/button';

export default function UnauthorizedPage() {
  return (
    <PublicShell>
      <div className="container py-24 text-center space-y-5">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-700">
          <Lock className="h-7 w-7" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">401 Unauthorized</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">Authentication Required</h1>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          Please log in with your EcoSort account to view this protected page.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Button asChild><Link href="/login">Go to Login</Link></Button>
          <Button variant="outline" asChild><Link href="/">Back Home</Link></Button>
        </div>
      </div>
    </PublicShell>
  );
}
