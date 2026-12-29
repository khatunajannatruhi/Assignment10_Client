'use client';
import { useEffect, useState, useCallback } from 'react';
import { Search, Check, X, RefreshCw, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { REQUEST_STATUS_MAP, PAYMENT_STATUS_MAP } from '@/lib/constants';
import { formatCurrency, formatDate, getErrorMessage } from '@/lib/utils';
import { PageLoader } from '@/components/shared/PageLoader';
import { RequestStatusBadge, PaymentStatusBadge } from '@/components/shared/StatusBadge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [operators, setOperators] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [paymentStatus, setPaymentStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const [approveTarget, setApproveTarget] = useState(null);
  const [reassignTarget, setReassignTarget] = useState(null);
  const [selectedOperatorId, setSelectedOperatorId] = useState('');
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [reqRes, opRes] = await Promise.all([
        api.get('/admin/requests', {
          params: { search: search.trim() || undefined, status, paymentStatus, page, limit: 10 },
        }),
        api.get('/admin/operators'),
      ]);
      setRequests(reqRes.data?.requests || []);
      setPagination(reqRes.data?.pagination || { totalPages: 1, total: 0 });
      const activeOps = (opRes.data?.operators || []).filter((o) => o.isActive);
      setOperators(activeOps);
      if (activeOps.length > 0 && !selectedOperatorId) {
        setSelectedOperatorId(activeOps[0].id);
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load collection requests.'));
    } finally {
      setLoading(false);
    }
  }, [search, status, paymentStatus, page, selectedOperatorId]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const handleApprove = async (e) => {
    e.preventDefault();
    if (!selectedOperatorId) {
      toast.error('Please select an active operator.');
      return;
    }
    setBusy(true);
    try {
      await api.patch(`/admin/requests/${approveTarget._id}/approve`, {
        operatorId: selectedOperatorId,
      });
      toast.success('Request approved and assigned to operator!');
      setApproveTarget(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Approval failed.'));
    } finally {
      setBusy(false);
    }
  };

  const handleReassign = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.patch(`/admin/requests/${reassignTarget._id}/reassign`, {
        operatorId: selectedOperatorId,
      });
      toast.success('Operator reassigned successfully.');
      setReassignTarget(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Reassignment failed.'));
    } finally {
      setBusy(false);
    }
  };

  const handleReject = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.patch(`/admin/requests/${rejectTarget._id}/reject`, {
        reason: rejectReason.trim(),
      });
      toast.success('Request rejected and customer notified.');
      setRejectTarget(null);
      setRejectReason('');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Rejection failed.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">Manage Collection Requests</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Approve incoming requests, assign or reassign operators, and filter by collection or payment status.
        </p>
      </div>

      {/* Filters */}
      <div className="grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search request #, customer name, or area..."
            className="pl-10"
          />
        </div>
        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          className="md:col-span-4 h-10 rounded-lg border border-input bg-white px-3 text-sm"
        >
          <option value="all">All Request Statuses</option>
          {Object.keys(REQUEST_STATUS_MAP).map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          value={paymentStatus}
          onChange={(e) => {
            setPage(1);
            setPaymentStatus(e.target.value);
          }}
          className="md:col-span-3 h-10 rounded-lg border border-input bg-white px-3 text-sm"
        >
          <option value="all">All Payment Statuses</option>
          {Object.keys(PAYMENT_STATUS_MAP).map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <PageLoader label="Loading collection requests..." />
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Request #</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Area</TableHead>
                <TableHead>Operator</TableHead>
                <TableHead>Fee</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-12 text-center text-muted-foreground">
                    No matching collection requests.
                  </TableCell>
                </TableRow>
              ) : (
                requests.map((r) => (
                  <TableRow key={r._id}>
                    <TableCell className="font-semibold text-primary whitespace-nowrap">
                      {r.requestNumber}
                      <p className="text-[11px] font-normal text-muted-foreground">{formatDate(r.createdAt)}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm font-medium">{r.customerSnapshot?.name}</p>
                      <p className="text-xs text-muted-foreground">{r.customerSnapshot?.email}</p>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{r.areaName}, {r.city}</TableCell>
                    <TableCell className="text-xs">
                      {r.operatorSnapshot?.name || <span className="text-muted-foreground italic">Unassigned</span>}
                    </TableCell>
                    <TableCell className="font-semibold whitespace-nowrap">
                      {r.finalFee > 0 ? formatCurrency(r.finalFee) : `${formatCurrency(r.estimatedFee)} (est)`}
                    </TableCell>
                    <TableCell><RequestStatusBadge status={r.status} /></TableCell>
                    <TableCell><PaymentStatusBadge status={r.paymentStatus} /></TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        {r.status === 'REQUESTED' && (
                          <Button
                            size="sm"
                            onClick={() => setApproveTarget(r)}
                            className="h-8 px-2.5 text-xs"
                          >
                            <Check className="h-3.5 w-3.5" /> Approve
                          </Button>
                        )}
                        {['APPROVED', 'SCHEDULED'].includes(r.status) && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedOperatorId(r.assignedOperatorId || operators[0]?.id || '');
                              setReassignTarget(r);
                            }}
                            className="h-8 px-2.5 text-xs"
                          >
                            <RefreshCw className="h-3 w-3" /> Reassign
                          </Button>
                        )}
                        {['REQUESTED', 'APPROVED', 'SCHEDULED'].includes(r.status) && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setRejectTarget(r)}
                            className="h-8 px-2 text-xs text-red-600 hover:bg-red-50"
                          >
                            <X className="h-3.5 w-3.5" /> Reject
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Page {page} of {pagination.totalPages} ({pagination.total} requests)</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
            <Button variant="outline" size="sm" disabled={page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
          </div>
        </div>
      )}

      {/* Approve & Assign Operator Dialog */}
      <Dialog open={Boolean(approveTarget)} onOpenChange={(o) => !o && setApproveTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve &amp; Assign Operator</DialogTitle>
            <DialogDescription>
              Approve request <strong>{approveTarget?.requestNumber}</strong> and dispatch an active operator.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleApprove} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Select Active Operator</Label>
              <select
                value={selectedOperatorId}
                onChange={(e) => setSelectedOperatorId(e.target.value)}
                className="flex h-10 w-full rounded-lg border border-input bg-white px-3 text-sm"
              >
                {operators.map((op) => (
                  <option key={op.id} value={op.id}>{op.name} ({op.email})</option>
                ))}
              </select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setApproveTarget(null)}>Cancel</Button>
              <Button type="submit" disabled={busy}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Approve & Assign'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Reassign Operator Dialog */}
      <Dialog open={Boolean(reassignTarget)} onOpenChange={(o) => !o && setReassignTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reassign Operator</DialogTitle>
            <DialogDescription>Choose a new active operator for {reassignTarget?.requestNumber}.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleReassign} className="space-y-4">
            <select
              value={selectedOperatorId}
              onChange={(e) => setSelectedOperatorId(e.target.value)}
              className="flex h-10 w-full rounded-lg border border-input bg-white px-3 text-sm"
            >
              {operators.map((op) => (
                <option key={op.id} value={op.id}>{op.name} ({op.email})</option>
              ))}
            </select>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setReassignTarget(null)}>Cancel</Button>
              <Button type="submit" disabled={busy}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Assignment'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={Boolean(rejectTarget)} onOpenChange={(o) => !o && setRejectTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Collection Request</DialogTitle>
            <DialogDescription>Provide a clear reason for rejecting {rejectTarget?.requestNumber}.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleReject} className="space-y-4">
            <Textarea
              required
              minLength={5}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g., Outside active pickup window or unsupported hazardous material."
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setRejectTarget(null)}>Cancel</Button>
              <Button type="submit" variant="destructive" disabled={busy}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Reject Request'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
