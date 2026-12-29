'use client';
import { Suspense, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { XCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

function CancelContent() {
  const searchParams = useSearchParams();
  const requestId = searchParams.get('request_id');
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    if (requestId || sessionId) {
      api.post('/payments/mark-cancelled', { requestId, sessionId }).catch(() => {});
    }
  }, [requestId, sessionId]);

  return (
    <div className="py-12 flex justify-center">
      <Card className="max-w-md w-full text-center p-8 shadow-elevated">
        <CardContent className="p-0 space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600">
            <XCircle className="h-9 w-9" />
          </div>
          <h1 className="font-display text-3xl font-bold">Payment Cancelled</h1>
          <p className="text-sm text-muted-foreground">
            Your card was not charged. You can safely retry payment anytime from your collection request details page.
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
            <Button asChild>
              <Link href={requestId ? `/dashboard/requests/${requestId}` : '/dashboard/requests'}>
                Retry Payment
              </Link>
            </Button>
            <Button variant="outline" asChild><Link href="/dashboard">Dashboard</Link></Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function CustomerPaymentCancelPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-muted-foreground">Loading...</div>}>
      <CancelContent />
    </Suspense>
  );
}
