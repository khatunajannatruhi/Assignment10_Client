'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { formatCurrency, getErrorMessage } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const requestId = searchParams.get('request_id');

  const [state, setState] = useState('verifying'); // verifying | paid | error
  const [tx, setTx] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!sessionId) {
      setState('error');
      setErrorMsg('Missing Stripe session ID.');
      return;
    }
    api
      .post('/payments/verify-session', { sessionId })
      .then(({ data }) => {
        if (data?.verified) {
          setTx(data.transaction);
          setState('paid');
        } else {
          setState('error');
          setErrorMsg(data?.message || 'Payment has not been verified by Stripe yet.');
        }
      })
      .catch((err) => {
        setState('error');
        setErrorMsg(getErrorMessage(err, 'Could not verify payment with Stripe.'));
      });
  }, [sessionId]);

  return (
    <div className="py-12 flex justify-center">
      <Card className="max-w-md w-full text-center p-8 shadow-elevated">
        <CardContent className="p-0 space-y-5">
          {state === 'verifying' && (
            <>
              <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
              <h1 className="font-display text-2xl font-bold">Verifying Payment with Stripe</h1>
              <p className="text-sm text-muted-foreground">
                Confirming transaction authenticity directly from the Express backend...
              </p>
            </>
          )}

          {state === 'paid' && (
            <>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <h1 className="font-display text-3xl font-bold">Payment Verified!</h1>
              <p className="text-sm text-muted-foreground">
                Your collection fee has been confirmed. Our operator can now complete recycling sorting for your waste items.
              </p>
              {tx && (
                <div className="rounded-xl bg-alabaster border border-border p-4 text-left text-sm space-y-1.5">
                  <div className="flex justify-between"><span className="text-muted-foreground">Request</span><strong>{tx.requestNumber}</strong></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Amount Paid</span><strong className="text-primary">{formatCurrency(tx.amount)}</strong></div>
                </div>
              )}
              <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
                {requestId && (
                  <Button asChild><Link href={`/dashboard/requests/${requestId}`}>View Request</Link></Button>
                )}
                <Button variant="outline" asChild><Link href="/dashboard/payments">Payment History</Link></Button>
              </div>
            </>
          )}

          {state === 'error' && (
            <>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600">
                <AlertCircle className="h-9 w-9" />
              </div>
              <h1 className="font-display text-2xl font-bold">Verification Incomplete</h1>
              <p className="text-sm text-muted-foreground">{errorMsg}</p>
              <Button asChild>
                <Link href={requestId ? `/dashboard/requests/${requestId}` : '/dashboard/requests'}>
                  Back to Requests
                </Link>
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function CustomerPaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-muted-foreground">Verifying payment...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
