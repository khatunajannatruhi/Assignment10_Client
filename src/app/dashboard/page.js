'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ClipboardList,
  Clock,
  CalendarCheck,
  CheckCircle2,
  Scale,
  DollarSign,
  PlusCircle,
  ArrowRight,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { PageLoader } from '@/components/shared/PageLoader';
import { RequestStatusBadge, PaymentStatusBadge } from '@/components/shared/StatusBadge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function CustomerDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/customer/overview')
      .then((r) => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader label="Loading your waste collection dashboard..." />;

  const stats = data?.stats || {};
  const recent = data?.recentRequests || [];
  const breakdown = data?.statusBreakdown || [];

  const cards = [
    { label: 'Total Requests', value: stats.totalRequests ?? 0, icon: ClipboardList, tint: 'bg-forest-50 text-primary' },
    { label: 'Pending Requests', value: stats.pendingRequests ?? 0, icon: Clock, tint: 'bg-amber-50 text-amber-700' },
    { label: 'Scheduled Pickups', value: stats.scheduledPickups ?? 0, icon: CalendarCheck, tint: 'bg-sky-50 text-sky-700' },
    { label: 'Completed Collections', value: stats.completedCollections ?? 0, icon: CheckCircle2, tint: 'bg-emerald-50 text-emerald-700' },
    { label: 'Total Waste Collected', value: `${stats.totalWasteCollectedKg ?? 0} kg`, icon: Scale, tint: 'bg-indigo-50 text-indigo-700' },
    { label: 'Total Amount Paid', value: formatCurrency(stats.totalAmountPaid ?? 0), icon: DollarSign, tint: 'bg-emerald-50 text-emerald-700' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">
            Welcome, {user?.name}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Schedule pickups, pay verified fees, and monitor your recycling footprint.
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/request-pickup">
            <PlusCircle className="h-4 w-4" /> Request Pickup
          </Link>
        </Button>
      </div>

      {/* 6 Required Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ label, value, icon: Icon, tint }) => (
          <Card key={label}>
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
                <p className="font-display text-3xl font-bold text-foreground mt-1">{value}</p>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${tint}`}>
                <Icon className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recent Collection Requests */}
        <Card className="lg:col-span-8">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Collection Requests</CardTitle>
              <CardDescription>Track progress or jump straight into payment/details.</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/requests">
                View All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {recent.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <p className="text-sm text-muted-foreground">No collection requests yet.</p>
                <Button size="sm" asChild><Link href="/dashboard/request-pickup">Request Your First Pickup</Link></Button>
              </div>
            ) : (
              <div className="divide-y divide-border/70">
                {recent.map((r) => (
                  <Link
                    key={r._id}
                    href={`/dashboard/requests/${r._id}`}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-forest-50/40 rounded-xl px-2 transition-colors"
                  >
                    <div>
                      <p className="font-semibold text-sm text-foreground">
                        {r.requestNumber} &middot; {r.areaName}, {r.city}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {r.items?.length || 0} categories &middot; Preferred: {formatDate(r.preferredDate)} &middot; Est: {formatCurrency(r.estimatedFee)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <RequestStatusBadge status={r.status} />
                      <PaymentStatusBadge status={r.paymentStatus} />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Status Overview */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Request Status Overview</CardTitle>
            <CardDescription>Breakdown across all lifecycle stages.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {breakdown.length === 0 ? (
              <p className="text-xs text-muted-foreground py-6 text-center">No status activity yet.</p>
            ) : (
              breakdown.map((b) => (
                <div key={b.status} className="flex items-center justify-between rounded-xl border border-border/70 px-3.5 py-2.5">
                  <RequestStatusBadge status={b.status} />
                  <span className="font-display text-lg font-bold text-foreground">{b.count}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
