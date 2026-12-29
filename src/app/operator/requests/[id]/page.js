'use client';
import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CalendarCheck, Scale, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { TIME_SLOTS } from '@/lib/constants';
import { formatCurrency, formatDate, getErrorMessage } from '@/lib/utils';
import { PageLoader } from '@/components/shared/PageLoader';
import { ImageUploader } from '@/components/shared/ImageUploader';
import { RequestStatusBadge, PaymentStatusBadge } from '@/components/shared/StatusBadge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

export default function OperatorRequestDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [reqDoc, setReqDoc] = useState(null);
  const [loading, setLoading] = useState(true);

  const [confirmedDate, setConfirmedDate] = useState('');
  const [confirmedSlot, setConfirmedSlot] = useState(TIME_SLOTS[0]);
  const [savingSchedule, setSavingSchedule] = useState(false);

  const [weights, setWeights] = useState({});
  const [collectionNotes, setCollectionNotes] = useState('');
  const [proofImg, setProofImg] = useState('');
  const [savingCollect, setSavingCollect] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/operator/requests/${id}`);
      const r = data?.request;
      setReqDoc(r);
      setConfirmedDate(r?.confirmedPickupDate || r?.preferredDate || '');
      setConfirmedSlot(r?.confirmedTimeSlot || r?.preferredTimeSlot || TIME_SLOTS[0]);
      const initW = {};
      for (const item of r?.items || []) {
        initW[item.categoryId] = item.actualWeight > 0 ? String(item.actualWeight) : String(item.estimatedWeight);
      }
      setWeights(initW);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to load request.'));
      router.replace('/operator/requests');
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSchedule = async (e) => {
    e.preventDefault();
    setSavingSchedule(true);
    try {
      await api.patch(`/operator/requests/${reqDoc._id}/schedule`, {
        confirmedPickupDate: confirmedDate,
        confirmedTimeSlot: confirmedSlot,
      });
      toast.success('Pickup schedule confirmed! Customer notified.');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save schedule.'));
    } finally {
      setSavingSchedule(false);
    }
  };

  const handleCollect = async (e) => {
    e.preventDefault();
    setSavingCollect(true);
    try {
      const payload = {
        weights: reqDoc.items.map((it) => ({
          categoryId: it.categoryId,
          actualWeight: Number(weights[it.categoryId]),
        })),
        collectionNotes: collectionNotes.trim(),
        collectionProofImage: proofImg.trim(),
        collectionDate: new Date().toISOString(),
      };
      const { data } = await api.patch(`/operator/requests/${reqDoc._id}/collect`, payload);
      toast.success(
        `Collected! Backend computed Final Fee: ${formatCurrency(data?.request?.finalFee)}`
      );
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to record collection.'));
    } finally {
      setSavingCollect(false);
    }
  };

  if (loading || !reqDoc) return <PageLoader label="Loading request workflow..." />;

  const computedPreview = (reqDoc.items || []).reduce((acc, it) => {
    const w = Number(weights[it.categoryId]) || 0;
    return acc + w * it.unitPricePerKg;
  }, 0);

  return (
    <div className="space-y-6 max-w-4xl">
      <Link
        href="/operator/requests"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Assigned Requests
      </Link>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-bold">{reqDoc.requestNumber}</h1>
        <RequestStatusBadge status={reqDoc.status} />
        <PaymentStatusBadge status={reqDoc.paymentStatus} />
      </div>

      {/* Step 1: Request Information */}
      <Card>
        <CardHeader>
          <CardTitle>Customer &amp; Pickup Information</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 text-sm">
          <p><span className="text-muted-foreground">Customer:</span> <strong>{reqDoc.customerSnapshot?.name}</strong></p>
          <p><span className="text-muted-foreground">Phone:</span> {reqDoc.customerSnapshot?.phone || 'N/A'}</p>
          <p className="sm:col-span-2"><span className="text-muted-foreground">Address:</span> {reqDoc.pickupAddress} ({reqDoc.areaName}, {reqDoc.city})</p>
          <p><span className="text-muted-foreground">Preferred Date:</span> {formatDate(reqDoc.preferredDate)} ({reqDoc.preferredTimeSlot})</p>
          <p><span className="text-muted-foreground">Estimated Fee:</span> {formatCurrency(reqDoc.estimatedFee)}</p>
          {reqDoc.instructions && (
            <p className="sm:col-span-2"><span className="text-muted-foreground">Customer Notes:</span> {reqDoc.instructions}</p>
          )}
        </CardContent>
      </Card>

      {/* Step 2: Confirm Pickup Schedule */}
      {['APPROVED', 'SCHEDULED'].includes(reqDoc.status) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarCheck className="h-5 w-5 text-primary" /> Step 2: Confirm Pickup Schedule
            </CardTitle>
            <CardDescription>Saving schedule moves the request status to SCHEDULED and notifies the customer.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSchedule} className="grid gap-4 sm:grid-cols-3 items-end">
              <div className="space-y-1.5">
                <Label>Confirmed Pickup Date</Label>
                <Input type="date" required value={confirmedDate} onChange={(e) => setConfirmedDate(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Time Slot</Label>
                <select
                  value={confirmedSlot}
                  onChange={(e) => setConfirmedSlot(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-input bg-white px-3 text-sm"
                >
                  {TIME_SLOTS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <Button type="submit" disabled={savingSchedule}>
                {savingSchedule ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Confirm Schedule'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Record Actual Waste Collection & Trigger Backend Final Fee */}
      {reqDoc.status === 'SCHEDULED' && (
        <Card className="border-forest-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scale className="h-5 w-5 text-primary" /> Step 3: Record Collected Waste &amp; Final Fee
            </CardTitle>
            <CardDescription>
              Unit prices are locked from the customer&apos;s request. Backend computes Final Fee = &Sigma;(Actual Weight &times; Saved Price/KG) and sets status to AWAITING_PAYMENT.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCollect} className="space-y-5">
              <div className="space-y-3">
                {reqDoc.items.map((it) => (
                  <div key={it.categoryId} className="rounded-xl border border-border bg-alabaster/70 p-4 grid gap-3 sm:grid-cols-3 items-center">
                    <div>
                      <p className="font-semibold text-sm">{it.categoryName}</p>
                      <p className="text-xs text-muted-foreground">
                        Est: {it.estimatedWeight} kg &middot; Rate: {formatCurrency(it.unitPricePerKg)}/kg
                      </p>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Actual Collected (kg) *</Label>
                      <Input
                        type="number"
                        step="0.1"
                        min="0.1"
                        required
                        value={weights[it.categoryId] || ''}
                        onChange={(e) => setWeights((p) => ({ ...p, [it.categoryId]: e.target.value }))}
                      />
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Subtotal</p>
                      <p className="font-semibold text-primary">
                        {formatCurrency((Number(weights[it.categoryId]) || 0) * it.unitPricePerKg)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-xl bg-forest-50 border border-forest-200 p-4 flex items-center justify-between">
                <span className="text-sm font-semibold text-forest-900">Backend Final Fee Preview</span>
                <span className="font-display text-2xl font-bold text-primary">{formatCurrency(computedPreview)}</span>
              </div>

              <div className="space-y-1.5">
                <Label>Collection Notes (Optional)</Label>
                <Textarea
                  value={collectionNotes}
                  onChange={(e) => setCollectionNotes(e.target.value)}
                  placeholder="Condition of sorted bags, scale notes..."
                />
              </div>

              <div className="space-y-1.5">
                <Label>Collection Proof Photo (Optional)</Label>
                <ImageUploader
                  value={proofImg}
                  onChange={setProofImg}
                  folder="ecosort/proofs"
                  label="Upload collection proof photo"
                />
              </div>

              <Button type="submit" size="lg" disabled={savingCollect} className="w-full">
                {savingCollect ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Recording &amp; Computing Fee...
                  </>
                ) : (
                  'Submit Collection & Finalize Fee'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {reqDoc.status === 'PAID' && (
        <Card className="border-emerald-200 bg-emerald-50/50">
          <CardContent className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-lg font-bold text-emerald-900">Payment Verified!</h3>
              <p className="text-xs text-emerald-800">
                Proceed to Waste Sorting &amp; Recycling to record recyclable vs non-recyclable weights and mark COMPLETED.
              </p>
            </div>
            <Button asChild><Link href="/operator/recycling">Go to Recycling Sorting</Link></Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
