'use client';
import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getRoleDashboardPath } from '@/lib/utils';
import { PublicShell } from '@/components/layout/PublicShell';
import { Button } from '@/components/ui/button';

export default function AccessDeniedPage() {
  const { user } = useAuth();
  return (
    <PublicShell>
      <div className="container py-24 text-center space-y-5">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-red-600">403 Access Denied</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">Permission Denied</h1>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          Your current role does not have permission to open that dashboard or resource.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Button asChild>
            <Link href={user ? getRoleDashboardPath(user.role) : '/login'}>
              {user ? 'Go to My Dashboard' : 'Login'}
            </Link>
          </Button>
          <Button variant="outline" asChild><Link href="/">Back Home</Link></Button>
        </div>
      </div>
    </PublicShell>
  );
}
