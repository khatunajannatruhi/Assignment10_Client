'use client';
import { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { formatCurrency, formatDate, getErrorMessage } from '@/lib/utils';
import { PageLoader } from '@/components/shared/PageLoader';
import { PaymentStatusBadge } from '@/components/shared/StatusBadge';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export default function CustomerPaymentsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api
      .get('/customer/payments')
      .then((r) => setTransactions(r.data?.transactions || []))
      .catch((err) => toast.error(getErrorMessage(err, 'Failed to load payment history.')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader label="Loading your payment records..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">Payment History</h1>
        <p className="text-sm text-muted-foreground mt-1">
          View all Stripe payment receipts and verified collection fee records.
        </p>
      </div>

      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Request #</TableHead>
              <TableHead>Transaction ID</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Method</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-12 text-center text-muted-foreground">
                  No payment records yet.
                </TableCell>
              </TableRow>
            ) : (
              transactions.map((tx) => (
                <TableRow key={tx._id}>
                  <TableCell className="font-semibold text-primary">{tx.requestNumber}</TableCell>
                  <TableCell className="text-xs font-mono text-muted-foreground">
                    {tx.transactionId || tx.stripeSessionId?.slice(0, 18) + '...'}
                  </TableCell>
                  <TableCell className="font-semibold">{formatCurrency(tx.amount, tx.currency || 'USD')}</TableCell>
                  <TableCell>{tx.paymentMethod || 'Stripe'}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{formatDate(tx.paidAt || tx.createdAt)}</TableCell>
                  <TableCell><PaymentStatusBadge status={tx.status} /></TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="outline" onClick={() => setSelected(tx)}>
                      <Eye className="h-3.5 w-3.5" /> View Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Payment Receipt Details</DialogTitle>
            <DialogDescription>Server-verified Stripe transaction details.</DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between py-1.5 border-b border-border/60">
                <span className="text-muted-foreground">Request #</span>
                <strong>{selected.requestNumber}</strong>
              </div>
              <div className="flex justify-between py-1.5 border-b border-border/60">
                <span className="text-muted-foreground">Amount</span>
                <strong className="text-primary">{formatCurrency(selected.amount, selected.currency || 'USD')}</strong>
              </div>
              <div className="flex justify-between py-1.5 border-b border-border/60">
                <span className="text-muted-foreground">Payment Method</span>
                <span>{selected.paymentMethod || 'Stripe'}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-border/60">
                <span className="text-muted-foreground">Status</span>
                <PaymentStatusBadge status={selected.status} />
              </div>
              <div className="flex justify-between py-1.5 border-b border-border/60">
                <span className="text-muted-foreground">Date</span>
                <span>{formatDate(selected.paidAt || selected.createdAt)}</span>
              </div>
              <div className="pt-1">
                <p className="text-xs text-muted-foreground">Transaction Reference</p>
                <p className="text-xs font-mono break-all mt-0.5">{selected.transactionId || selected.stripeSessionId}</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelected(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
