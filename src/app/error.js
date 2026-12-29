'use client';
import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function GlobalError({ error, reset }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="max-w-md w-full rounded-2xl border border-red-200 bg-white p-8 text-center shadow-elevated space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
          <AlertTriangle className="h-7 w-7" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-600">Error 500</p>
        <h1 className="font-display text-2xl font-bold">Something Went Wrong</h1>
        <p className="text-sm text-muted-foreground">
          {error?.message || 'An unexpected server error occurred. Please try again.'}
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Button onClick={() => reset?.()}>Try Again</Button>
          <Button variant="outline" asChild><Link href="/">Home</Link></Button>
        </div>
      </div>
    </div>
  );
}
