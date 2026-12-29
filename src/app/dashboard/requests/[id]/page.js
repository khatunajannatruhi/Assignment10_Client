'use client';
import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  CreditCard,
  XCircle,
  Loader2,
  CheckCircle2,
  Clock,
  Truck,
  Recycle,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { WORKFLOW_TIMELINE } from '@/lib/constants';
import { formatCurrency, formatDate, getErrorMessage } from '@/lib/utils';
import { PageLoader } from '@/components/shared/PageLoader';
import { RequestStatusBadge, PaymentStatusBadge } from '@/components/shared/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const CANCELLABLE = ['REQUESTED', 'APPROVED', 'SCHEDULED'];

export default function CustomerRequestDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [reqDoc, setReqDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/customer/requests/${id}`);
      setReqDoc(data?.request || null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to load request details.'));
      router.replace('/dashboard/requests');
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    load();
  }, [load]);

  const handlePayNow = async () => {
    setPaying(true);
    try {
      const { data } = await api.post('/payments/create-checkout-session', {
        requestId: reqDoc._id,
      });
      if (data?.url) {
        window.location.href = data.url;
      } else {
        throw new Error('Stripe did not return a checkout URL.');
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to start Stripe Checkout.'));
      setPaying(false);
    }
  };

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await api.patch(`/customer/requests/${reqDoc._id}/cancel`);
      toast.success('Collection request cancelled.');
      setCancelOpen(false);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not cancel request.'));
    } finally {
      setCancelling(false);
    }
  };

  if (loading || !reqDoc) return <PageLoader label="Loading collection timeline..." />;

  const currentIdx = WORKFLOW_TIMELINE.indexOf(reqDoc.status);
  const canPay =
    reqDoc.status === 'AWAITING_PAYMENT' &&
    reqDoc.paymentStatus !== 'PAID' &&
    reqDoc.finalFee > 0;
  const canCancel = CANCELLABLE.includes(reqDoc.status);

  return (
    <div className="space-y-6 max-w-5xl">
      <Link
        href="/dashboard/requests"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" /> Back to My Requests
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-3xl font-bold">{reqDoc.requestNumber}</h1>
            <RequestStatusBadge status={reqDoc.status} />
            <PaymentStatusBadge status={reqDoc.paymentStatus} />
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Submitted on {formatDate(reqDoc.createdAt)} &middot; {reqDoc.areaName}, {reqDoc.city}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {canPay && (
            <Button onClick={handlePayNow} disabled={paying}>
              {paying ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Opening Stripe...
                </>
              ) : (
                <>
                  <CreditCard className="h-4 w-4" />
                  {reqDoc.paymentStatus === 'FAILED' ? 'Retry Payment' : 'Pay Now'} ({formatCurrency(reqDoc.finalFee)})
                </>
              )}
            </Button>
          )}
          {canCancel && (
            <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50" onClick={() => setCancelOpen(true)}>
              <XCircle className="h-4 w-4" /> Cancel Request
            </Button>
          )}
        </div>
      </div>

      {/* Progress Timeline */}
      {reqDoc.status !== 'REJECTED' && reqDoc.status !== 'CANCELLED' ? (
        <Card>
          <CardHeader>
            <CardTitle>Collection Progress Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
              {WORKFLOW_TIMELINE.map((st, idx) => {
                const reached = currentIdx >= idx;
                return (
                  <div
                    key={st}
                    className={`rounded-xl border p-3 text-center text-[11px] font-semibold ${
                      reached
                        ? 'border-primary bg-forest-50 text-primary'
                        : 'border-border bg-white text-muted-foreground'
                    }`}
                  >
                    {reached ? (
                      <CheckCircle2 className="h-4 w-4 mx-auto mb-1 text-primary" />
                    ) : (
                      <Clock className="h-4 w-4 mx-auto mb-1 text-muted-foreground/60" />
                    )}
                    {st.replace('_', ' ')}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-red-200 bg-red-50/60">
          <CardContent className="p-5 text-sm text-red-800">
            <strong>Status: {reqDoc.status}</strong>
            {reqDoc.rejectionReason && <p className="mt-1">Reason: {reqDoc.rejectionReason}</p>}
          </CardContent>
        </Card>
      )}

      {/* Details Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Truck className="h-4 w-4 text-primary" /> Pickup &amp; Operator Info
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm">
            <p><span className="text-muted-foreground">Pickup Address:</span> {reqDoc.pickupAddress}</p>
            <p><span className="text-muted-foreground">Area:</span> {reqDoc.areaName}, {reqDoc.city}</p>
            <p><span className="text-muted-foreground">Preferred Date:</span> {formatDate(reqDoc.preferredDate)} ({reqDoc.preferredTimeSlot})</p>
            {reqDoc.confirmedPickupDate && (
              <p><span className="text-muted-foreground">Confirmed Schedule:</span> <strong className="text-primary">{formatDate(reqDoc.confirmedPickupDate)} ({reqDoc.confirmedTimeSlot})</strong></p>
            )}
            <p>
              <span className="text-muted-foreground">Assigned Operator:</span>{' '}
              {reqDoc.operatorSnapshot?.name
                ? `${reqDoc.operatorSnapshot.name} (${reqDoc.operatorSnapshot.phone || reqDoc.operatorSnapshot.email})`
                : 'Awaiting Admin assignment'}
            </p>
            {reqDoc.collectionNotes && (
              <p><span className="text-muted-foreground">Collection Notes:</span> {reqDoc.collectionNotes}</p>
            )}
            {reqDoc.collectionProofImage && (
              <div className="pt-2">
                <p className="text-xs text-muted-foreground mb-1">Collection Proof:</p>
                <img src={reqDoc.collectionProofImage} alt="Collection proof" className="h-32 rounded-xl object-cover border border-border" />
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Pricing Breakdown</CardTitle>
            <CardDescription>Final fee uses actual measured weight &times; locked unit price.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Estimated Collection Fee</span>
              <span className="font-semibold">{formatCurrency(reqDoc.estimatedFee)}</span>
            </div>
            <div className="flex justify-between border-t border-border pt-3">
              <span className="font-semibold">Final Collection Fee</span>
              <span className="font-display text-2xl font-bold text-primary">
                {reqDoc.finalFee > 0 ? formatCurrency(reqDoc.finalFee) : 'Pending weighing'}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Items & Recycling Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Recycle className="h-5 w-5 text-primary" /> Waste Items &amp; Recycling Summary
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {(reqDoc.items || []).map((item) => (
            <div
              key={item._id || item.categoryId}
              className="rounded-xl border border-border bg-alabaster/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
            >
              <div>
                <p className="font-semibold text-foreground">{item.categoryName}</p>
                <p className="text-xs text-muted-foreground">
                  Rate: {formatCurrency(item.unitPricePerKg)}/kg &middot; Estimated: {item.estimatedWeight} kg
                  {item.actualWeight > 0 && <> &middot; <strong className="text-foreground">Actual: {item.actualWeight} kg</strong></>}
                </p>
                {item.processingStatus === 'PROCESSED' && (
                  <p className="text-xs text-emerald-700 mt-1">
                    Recyclable: <strong>{item.recyclableWeight} kg</strong> &middot; Non-Recyclable: <strong>{item.nonRecyclableWeight} kg</strong>
                    {item.recyclingCenterName && <> &middot; Center: {item.recyclingCenterName}</>}
                  </p>
                )}
              </div>
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Sorting: {item.processingStatus}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>

      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Collection Request?</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel <strong>{reqDoc.requestNumber}</strong>? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelOpen(false)}>Keep Request</Button>
            <Button variant="destructive" disabled={cancelling} onClick={handleCancel}>
              {cancelling ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Confirm Cancellation'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
