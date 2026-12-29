'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Truck, Recycle, ShieldCheck } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { FALLBACK_CATEGORY_IMAGE } from '@/lib/constants';
import { formatCurrency } from '@/lib/utils';
import { PublicShell } from '@/components/layout/PublicShell';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

export default function ServicesPage() {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/categories')
      .then((r) => setCategories(r.data?.categories || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const pickupHref =
    user?.role === 'customer'
      ? '/dashboard/request-pickup'
      : user
        ? '/waste-categories'
        : '/login?callbackUrl=/dashboard/request-pickup';

  return (
    <PublicShell>
      <div className="container py-14 lg:py-18 space-y-12">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
            Collection Services
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-foreground">
            Our Smart Waste &amp; Recycling Services
          </h1>
          <p className="text-muted-foreground">
            Powered directly by our Admin-managed active waste categories. Choose one or combine multiple categories inside a single doorstep pickup request.
          </p>
        </div>

        {/* Service Highlights */}
        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              icon: Truck,
              title: 'Doorstep Scheduled Pickup',
              desc: 'Pick your preferred area, date, and 2-hour window with operator assignment confirmation.',
            },
            {
              icon: ShieldCheck,
              title: 'Actual Weight Pricing',
              desc: 'Transparent per-kilogram billing computed from verified weights at collection.',
            },
            {
              icon: Recycle,
              title: 'Material Recovery Reporting',
              desc: 'Every collection is sorted at certified recycling centers with full breakdown.',
            },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-border bg-white p-6 shadow-card">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-forest-50 text-primary">
                <item.icon className="h-5 w-5" />
              </div>
              <h2 className="font-display text-lg font-bold">{item.title}</h2>
              <p className="mt-1.5 text-sm text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Dynamic Services from Active Waste Categories */}
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="rounded-2xl border border-border bg-white overflow-hidden">
                <Skeleton className="aspect-[16/10] w-full rounded-none" />
                <div className="p-5 space-y-3">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-9 w-36" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <div
                key={cat._id}
                className="flex flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-card hover:shadow-elevated transition-all"
              >
                <div className="relative aspect-[16/10] bg-muted overflow-hidden">
                  <img
                    src={cat.image || FALLBACK_CATEGORY_IMAGE}
                    alt={cat.name}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_CATEGORY_IMAGE;
                    }}
                    className="h-full w-full object-cover"
                  />
                  <Badge className="absolute right-3 top-3 bg-white/95 text-forest-900">
                    {formatCurrency(cat.pricePerKg)} / kg
                  </Badge>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-xl font-bold text-foreground">{cat.name}</h3>
                  <p className="mt-2 text-sm text-muted-foreground flex-1">{cat.description}</p>
                  {cat.acceptedExamples?.length > 0 && (
                    <ul className="mt-4 space-y-1 text-xs text-muted-foreground">
                      {cat.acceptedExamples.slice(0, 3).map((ex) => (
                        <li key={ex} className="flex items-center gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-secondary shrink-0" /> {ex}
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-5 pt-4 border-t border-border/70">
                    <Button className="w-full" asChild>
                      <Link href={pickupHref}>
                        Request Pickup <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
