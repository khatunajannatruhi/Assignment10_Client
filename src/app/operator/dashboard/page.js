'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ClipboardList,
  Sparkles,
  CalendarCheck,
  Scale,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { PageLoader } from '@/components/shared/PageLoader';
import { RequestStatusBadge } from '@/components/shared/StatusBadge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';

const COLORS = ['#14532D', '#217144', '#318E58', '#58AC79', '#90CAA6', '#B89352'];

export default function OperatorDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/operator/overview')
      .then((r) => setData(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader label="Loading operator dashboard..." />;

  const stats = data?.stats || {};
  const catChart = data?.categoryDistribution || [];
  const statusChart = data?.statusDistribution || [];
  const recent = data?.recentAssigned || [];

  const cards = [
    { label: 'Total Assigned', value: stats.totalAssigned ?? 0, icon: ClipboardList, tint: 'bg-forest-50 text-primary' },
    { label: 'New Assigned', value: stats.newAssigned ?? 0, icon: Sparkles, tint: 'bg-sky-50 text-sky-700' },
    { label: 'Scheduled Pickups', value: stats.scheduledPickups ?? 0, icon: CalendarCheck, tint: 'bg-amber-50 text-amber-700' },
    { label: 'Collected / Paying', value: stats.collectedRequests ?? 0, icon: Scale, tint: 'bg-indigo-50 text-indigo-700' },
    { label: 'Completed', value: stats.completedRequests ?? 0, icon: CheckCircle2, tint: 'bg-emerald-50 text-emerald-700' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Operator Portal &mdash; {user?.name}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Total Collected: <strong>{stats.totalCollectedKg ?? 0} kg</strong> &middot; Recycled: <strong className="text-primary">{stats.totalRecycledKg ?? 0} kg</strong>
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild><Link href="/operator/recycling">Sorting &amp; Recycling</Link></Button>
          <Button asChild><Link href="/operator/requests">Assigned Pickups <ArrowRight className="h-4 w-4" /></Link></Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map(({ label, value, icon: Icon, tint }) => (
          <Card key={label}>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
                <p className="font-display text-3xl font-bold mt-1">{value}</p>
              </div>
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${tint}`}>
                <Icon className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Waste Weight by Category (kg)</CardTitle>
            <CardDescription>Collected vs recycled volume across assigned jobs.</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            {catChart.length === 0 ? (
              <p className="py-20 text-center text-sm text-muted-foreground">No collected weight data yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={catChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="collectedKg" name="Collected (kg)" fill="#14532D" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="recycledKg" name="Recycled (kg)" fill="#318E58" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Assigned Request Statuses</CardTitle>
            <CardDescription>Distribution of requests assigned to your queue.</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            {statusChart.length === 0 ? (
              <p className="py-20 text-center text-sm text-muted-foreground">No assigned requests yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusChart} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={90} label>
                    {statusChart.map((entry, idx) => (
                      <Cell key={entry.status} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Assigned Pickups</CardTitle>
        </CardHeader>
        <CardContent>
          {recent.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No assigned requests yet.</p>
          ) : (
            <div className="divide-y divide-border/70">
              {recent.map((r) => (
                <Link
                  key={r._id}
                  href={`/operator/requests/${r._id}`}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-forest-50/40 rounded-lg px-2"
                >
                  <div>
                    <p className="text-sm font-semibold">{r.requestNumber} &middot; {r.customerSnapshot?.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {r.pickupAddress} &middot; Preferred: {formatDate(r.preferredDate)}
                    </p>
                  </div>
                  <RequestStatusBadge status={r.status} />
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
