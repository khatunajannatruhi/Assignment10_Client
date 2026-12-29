'use client';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Search, PlusCircle, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { REQUEST_STATUS_MAP } from '@/lib/constants';
import { formatCurrency, formatDate, getErrorMessage } from '@/lib/utils';
import { PageLoader } from '@/components/shared/PageLoader';
import { RequestStatusBadge, PaymentStatusBadge } from '@/components/shared/StatusBadge';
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

export default function CustomerRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/customer/requests', {
        params: { search: search.trim() || undefined, status, sort, page, limit: 10 },
      });
      setRequests(data?.requests || []);
      setPagination(data?.pagination || { totalPages: 1, total: 0 });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load requests.'));
    } finally {
      setLoading(false);
    }
  }, [search, status, sort, page]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">My Collection Requests</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Search by request number, filter by status, or complete pending payments.
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/request-pickup">
            <PlusCircle className="h-4 w-4" /> New Request
          </Link>
        </Button>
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
            placeholder="Search by request number (e.g. ECO-2026)..."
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
          <option value="all">All Statuses</option>
          {Object.keys(REQUEST_STATUS_MAP).map((k) => (
            <option key={k} value={k}>{k}</option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="md:col-span-3 h-10 rounded-lg border border-input bg-white px-3 text-sm"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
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
                <TableHead>Categories</TableHead>
                <TableHead>Pickup Date</TableHead>
                <TableHead>Fee</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead className="text-right">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-12 text-center text-muted-foreground">
                    No collection requests found.
                  </TableCell>
                </TableRow>
              ) : (
                requests.map((r) => (
                  <TableRow key={r._id}>
                    <TableCell className="font-semibold text-primary whitespace-nowrap">
                      {r.requestNumber}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate">
                      {(r.items || []).map((i) => i.categoryName).join(', ')}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs">
                      {formatDate(r.confirmedPickupDate || r.preferredDate)}
                    </TableCell>
                    <TableCell className="font-semibold whitespace-nowrap">
                      {r.finalFee > 0 ? formatCurrency(r.finalFee) : `${formatCurrency(r.estimatedFee)} (est)`}
                    </TableCell>
                    <TableCell><RequestStatusBadge status={r.status} /></TableCell>
                    <TableCell><PaymentStatusBadge status={r.paymentStatus} /></TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="outline" asChild>
                        <Link href={`/dashboard/requests/${r._id}`}>
                          <Eye className="h-3.5 w-3.5" /> View
                        </Link>
                      </Button>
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
