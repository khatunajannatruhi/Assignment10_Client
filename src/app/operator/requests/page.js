'use client';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Search, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { REQUEST_STATUS_MAP } from '@/lib/constants';
import { formatDate, getErrorMessage } from '@/lib/utils';
import { PageLoader } from '@/components/shared/PageLoader';
import { RequestStatusBadge } from '@/components/shared/StatusBadge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export default function OperatorRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/operator/requests', {
        params: { search: search.trim() || undefined, status, page, limit: 10 },
      });
      setRequests(data?.requests || []);
      setPagination(data?.pagination || { totalPages: 1, total: 0 });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load assigned requests.'));
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">My Assigned Requests</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Schedule pickups and record actual collected waste weights for jobs assigned to you.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search request #, customer, or address..."
            className="pl-10"
          />
        </div>
        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          className="h-10 rounded-lg border border-input bg-white px-3 text-sm"
        >
          <option value="all">All Statuses</option>
          {Object.keys(REQUEST_STATUS_MAP).map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <PageLoader label="Loading assigned collection requests..." />
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Request #</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Pickup Address</TableHead>
                <TableHead>Preferred Date</TableHead>
                <TableHead>Est. Weight</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Manage</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-12 text-center text-muted-foreground">
                    No assigned requests match your criteria.
                  </TableCell>
                </TableRow>
              ) : (
                requests.map((r) => {
                  const estTotal = (r.items || []).reduce((a, b) => a + (b.estimatedWeight || 0), 0);
                  return (
                    <TableRow key={r._id}>
                      <TableCell className="font-semibold text-primary whitespace-nowrap">
                        {r.requestNumber}
                      </TableCell>
                      <TableCell>{r.customerSnapshot?.name}</TableCell>
                      <TableCell className="text-xs text-muted-foreground max-w-[220px] truncate">
                        {r.pickupAddress} ({r.areaName})
                      </TableCell>
                      <TableCell className="text-xs whitespace-nowrap">
                        {formatDate(r.confirmedPickupDate || r.preferredDate)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap font-medium">{estTotal} kg</TableCell>
                      <TableCell><RequestStatusBadge status={r.status} /></TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" asChild>
                          <Link href={`/operator/requests/${r._id}`}>
                            Open <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </Card>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Page {page} of {pagination.totalPages}</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Previous
            </Button>
            <Button variant="outline" size="sm" disabled={page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)}>
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
