'use client';
import { useEffect, useState, useCallback } from 'react';
import { Recycle, CheckCircle2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { formatDate, getErrorMessage } from '@/lib/utils';
import { PageLoader } from '@/components/shared/PageLoader';
import { RequestStatusBadge } from '@/components/shared/StatusBadge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function OperatorRecyclingPage() {
  const [requests, setRequests] = useState([]);
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formState, setFormState] = useState({});
  const [submittingId, setSubmittingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [recRes, cenRes] = await Promise.all([
        api.get('/operator/recycling'),
        api.get('/centers'),
      ]);
      const list = recRes.data?.requests || [];
      setRequests(list);
      setCenters(cenRes.data?.centers || []);

      const init = {};
      for (const r of list) {
        init[r._id] = {};
        for (const it of r.items || []) {
          init[r._id][it.categoryId] = {
            recyclableWeight: it.recyclableWeight > 0 ? String(it.recyclableWeight) : String(it.actualWeight),
            nonRecyclableWeight: it.nonRecyclableWeight > 0 ? String(it.nonRecyclableWeight) : '0',
            recyclingCenterId: it.recyclingCenterId || cenRes.data?.centers?.[0]?._id || '',
            processingNotes: it.processingNotes || '',
          };
        }
      }
      setFormState(init);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load recycling queue.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateField = (reqId, catId, field, value) => {
    setFormState((prev) => ({
      ...prev,
      [reqId]: {
        ...prev[reqId],
        [catId]: {
          ...prev[reqId][catId],
          [field]: value,
        },
      },
    }));
  };

  const handleSubmit = async (reqDoc) => {
    const reqMap = formState[reqDoc._id] || {};
    const records = [];

    for (const it of reqDoc.items) {
      const entry = reqMap[it.categoryId] || {};
      const recW = Number(entry.recyclableWeight);
      const nonW = Number(entry.nonRecyclableWeight);
      if (!Number.isFinite(recW) || recW < 0 || !Number.isFinite(nonW) || nonW < 0) {
        toast.error(`Enter valid weights for ${it.categoryName}.`);
        return;
      }
      if (Math.abs(recW + nonW - it.actualWeight) > 0.01) {
        toast.error(
          `${it.categoryName}: Recyclable (${recW} kg) + Non-Recyclable (${nonW} kg) must equal Actual Collected Weight (${it.actualWeight} kg).`
        );
        return;
      }
      records.push({
        categoryId: it.categoryId,
        recyclableWeight: recW,
        nonRecyclableWeight: nonW,
        recyclingCenterId: entry.recyclingCenterId || '',
        processingNotes: entry.processingNotes || '',
      });
    }

    setSubmittingId(reqDoc._id);
    try {
      await api.patch(`/operator/requests/${reqDoc._id}/recycle`, {
        records,
        markCompleted: true,
      });
      toast.success(`Sorting saved & request ${reqDoc.requestNumber} marked COMPLETED!`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save recycling details.'));
    } finally {
      setSubmittingId(null);
    }
  };

  if (loading) return <PageLoader label="Loading paid requests for sorting..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">Waste Sorting &amp; Recycling</h1>
        <p className="text-sm text-muted-foreground mt-1">
          After customer payment is verified (PAID), split collected weights into Recyclable + Non-Recyclable = Actual Weight and mark requests COMPLETED.
        </p>
      </div>

      {requests.length === 0 ? (
        <Card className="p-12 text-center text-sm text-muted-foreground">
          No paid requests waiting for sorting right now.
        </Card>
      ) : (
        <div className="space-y-6">
          {requests.map((r) => {
            const isDone = r.status === 'COMPLETED';
            return (
              <Card key={r._id} className={isDone ? 'border-emerald-200 bg-emerald-50/20' : ''}>
                <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <CardTitle>{r.requestNumber}</CardTitle>
                      <RequestStatusBadge status={r.status} />
                    </div>
                    <CardDescription>
                      Customer: {r.customerSnapshot?.name} &middot; Collected: {formatDate(r.collectionDate || r.updatedAt)}
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {r.items.map((it) => {
                    const st = formState[r._id]?.[it.categoryId] || {};
                    return (
                      <div key={it.categoryId} className="rounded-xl border border-border bg-white p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="font-semibold text-sm">{it.categoryName}</p>
                            <p className="text-xs text-muted-foreground">
                              Actual Collected Weight: <strong className="text-foreground">{it.actualWeight} kg</strong>
                            </p>
                          </div>
                          <Badge variant={it.processingStatus === 'PROCESSED' ? 'success' : 'warning'}>
                            {it.processingStatus}
                          </Badge>
                        </div>

                        {isDone ? (
                          <div className="text-xs text-muted-foreground space-y-1">
                            <p>
                              Recyclable: <strong className="text-emerald-700">{it.recyclableWeight} kg</strong> &middot; Non-Recyclable: <strong>{it.nonRecyclableWeight} kg</strong>
                            </p>
                            {it.recyclingCenterName && <p>Center: {it.recyclingCenterName}</p>}
                            {it.processingNotes && <p>Notes: {it.processingNotes}</p>}
                          </div>
                        ) : (
                          <div className="grid gap-3 sm:grid-cols-4">
                            <div className="space-y-1">
                              <Label className="text-xs">Recyclable (kg)</Label>
                              <Input
                                type="number"
                                step="0.1"
                                min="0"
                                value={st.recyclableWeight ?? ''}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  const num = Number(val);
                                  updateField(r._id, it.categoryId, 'recyclableWeight', val);
                                  if (Number.isFinite(num) && num >= 0 && num <= it.actualWeight) {
                                    updateField(
                                      r._id,
                                      it.categoryId,
                                      'nonRecyclableWeight',
                                      String(Math.round((it.actualWeight - num) * 100) / 100)
                                    );
                                  }
                                }}
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs">Non-Recyclable (kg)</Label>
                              <Input
                                type="number"
                                step="0.1"
                                min="0"
                                value={st.nonRecyclableWeight ?? ''}
                                onChange={(e) => updateField(r._id, it.categoryId, 'nonRecyclableWeight', e.target.value)}
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs">Recycling Center</Label>
                              <select
                                value={st.recyclingCenterId || ''}
                                onChange={(e) => updateField(r._id, it.categoryId, 'recyclingCenterId', e.target.value)}
                                className="flex h-10 w-full rounded-lg border border-input bg-white px-2.5 text-xs"
                              >
                                <option value="">None (Direct Sorting)</option>
                                {centers.map((c) => (
                                  <option key={c._id} value={c._id}>{c.name}</option>
                                ))}
                              </select>
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs">Processing Notes</Label>
                              <Input
                                value={st.processingNotes || ''}
                                onChange={(e) => updateField(r._id, it.categoryId, 'processingNotes', e.target.value)}
                                placeholder="Sorted / compressed"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {!isDone ? (
                    <div className="flex justify-end">
                      <Button disabled={submittingId === r._id} onClick={() => handleSubmit(r)}>
                        {submittingId === r._id ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" /> Saving...
                          </>
                        ) : (
                          <>
                            <Recycle className="h-4 w-4" /> Save Sorting &amp; Mark Completed
                          </>
                        )}
                      </Button>
                    </div>
                  ) : (
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" /> All waste categories PROCESSED and collection COMPLETED.
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
