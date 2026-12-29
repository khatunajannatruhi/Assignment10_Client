'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Users,
  Truck,
  ClipboardList,
  Clock,
  CalendarCheck,
  CheckCircle2,
  Scale,
  Recycle,
  DollarSign,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { api } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { PageLoader } from '@/components/shared/PageLoader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const PIE_COLORS = ['#14532D', '#318E58', '#58AC79', '#B89352', '#0EA5E9', '#94A3B8', '#DC2626'];

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/overview')
      .then((r) => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader label="Aggregating platform analytics..." />;

  const stats = data?.stats || {};
  const charts = data?.charts || {};

  // All 9 required Admin summary cards
  const cards = [
    { label: 'Total Customers', value: stats.totalCustomers ?? 0, icon: Users, tint: 'bg-forest-50 text-primary' },
    { label: 'Total Operators', value: stats.totalOperators ?? 0, icon: Truck, tint: 'bg-sky-50 text-sky-700' },
    { label: 'Collection Requests', value: stats.totalCollectionRequests ?? 0, icon: ClipboardList, tint: 'bg-indigo-50 text-indigo-700' },
    { label: 'Pending Requests', value: stats.pendingRequests ?? 0, icon: Clock, tint: 'bg-amber-50 text-amber-700' },
    { label: 'Scheduled Pickups', value: stats.scheduledPickups ?? 0, icon: CalendarCheck, tint: 'bg-sky-50 text-sky-700' },
    { label: 'Completed Requests', value: stats.completedRequests ?? 0, icon: CheckCircle2, tint: 'bg-emerald-50 text-emerald-700' },
    { label: 'Waste Collected', value: `${stats.totalWasteCollectedKg ?? 0} kg`, icon: Scale, tint: 'bg-forest-50 text-primary' },
    { label: 'Recycled Waste', value: `${stats.totalRecycledWasteKg ?? 0} kg`, icon: Recycle, tint: 'bg-emerald-50 text-emerald-700' },
    { label: 'Total Revenue', value: formatCurrency(stats.totalRevenue ?? 0), icon: DollarSign, tint: 'bg-emerald-50 text-emerald-700' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Admin Control &amp; Analytics</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Real-time metrics calculated via MongoDB aggregation pipelines across all collections.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/requests">
            Review Requests <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      {/* 9 Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ label, value, icon: Icon, tint }) => (
          <Card key={label}>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
                <p className="font-display text-3xl font-bold mt-1">{value}</p>
              </div>
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${tint}`}>
                <Icon className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row 1: Monthly Requests & Monthly Revenue */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Collection Requests</CardTitle>
            <CardDescription>Volume of pickup requests submitted each month.</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            {(charts.monthlyCollections || []).length === 0 ? (
              <p className="py-20 text-center text-sm text-muted-foreground">No monthly request data yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.monthlyCollections}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="requests" name="Requests" fill="#14532D" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Monthly Revenue (USD)</CardTitle>
            <CardDescription>Verified Stripe payment revenue per month.</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            {(charts.monthlyRevenue || []).length === 0 ? (
              <p className="py-20 text-center text-sm text-muted-foreground">No verified revenue yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={charts.monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="revenue" name="Revenue ($)" stroke="#217144" strokeWidth={3} dot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2: Waste Category Distribution + Recycled vs Non-Recycled + Status Distribution */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Recycled vs Non-Recycled</CardTitle>
            <CardDescription>Overall landfill diversion split (kg).</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={charts.recycledVsNonRecycled || []} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={80} label>
                  <Cell fill="#14532D" />
                  <Cell fill="#CBD5E1" />
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Waste by Category (kg)</CardTitle>
            <CardDescription>Collected vs recycled across categories.</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.wasteByCategory || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="category" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="collectedKg" name="Collected" fill="#14532D" radius={[4, 4, 0, 0]} />
                <Bar dataKey="recycledKg" name="Recycled" fill="#58AC79" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Request Status Distribution</CardTitle>
            <CardDescription>Live breakdown across lifecycle stages.</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={charts.statusDistribution || []} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={80} label>
                  {(charts.statusDistribution || []).map((entry, idx) => (
                    <Cell key={entry.status} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Area-Wise & Recycling Center Performance */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Area-Wise Collection Stats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm">
            {(charts.areaStats || []).length === 0 ? (
              <p className="text-xs text-muted-foreground">No area stats yet.</p>
            ) : (
              charts.areaStats.map((a) => (
                <div key={`${a.areaName}-${a.city}`} className="flex items-center justify-between rounded-xl border border-border/70 px-4 py-2.5">
                  <div>
                    <p className="font-semibold">{a.areaName}, {a.city}</p>
                    <p className="text-xs text-muted-foreground">{a.requests} requests &middot; {a.collectedKg} kg</p>
                  </div>
                  <span className="font-semibold text-primary">{formatCurrency(a.revenue)}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recycling Center Performance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm">
            {(charts.recyclingCenterPerformance || []).length === 0 ? (
              <p className="text-xs text-muted-foreground">No recycling center records yet.</p>
            ) : (
              charts.recyclingCenterPerformance.map((rc) => (
                <div key={rc.centerName} className="flex items-center justify-between rounded-xl border border-border/70 px-4 py-2.5">
                  <div>
                    <p className="font-semibold">{rc.centerName}</p>
                    <p className="text-xs text-muted-foreground">{rc.processedBatches} processed batches</p>
                  </div>
                  <span className="font-semibold text-emerald-700">{rc.recycledKg} kg recycled</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
