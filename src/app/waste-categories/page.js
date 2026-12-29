'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, Info, ArrowRight } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { FALLBACK_CATEGORY_IMAGE } from '@/lib/constants';
import { formatCurrency } from '@/lib/utils';
import { PublicShell } from '@/components/layout/PublicShell';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

function WasteCategoriesContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const highlightId = searchParams.get('highlight');

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api
      .get('/categories')
      .then((r) => {
        const list = r.data?.categories || [];
        setCategories(list);
        if (highlightId) {
          const found = list.find((c) => c._id === highlightId);
          if (found) setSelected(found);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [highlightId]);

  const pickupHref =
    user?.role === 'customer'
      ? '/dashboard/request-pickup'
      : user
        ? '/dashboard'
        : '/login?callbackUrl=/dashboard/request-pickup';

  return (
    <div className="container py-14 space-y-10">
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
          Accepted Materials &amp; Pricing
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-foreground">
          Waste Categories
        </h1>
        <p className="text-muted-foreground">
          Review every active waste category, accepted item examples, and current per-kilogram collection pricing.
        </p>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="rounded-2xl border border-border bg-white overflow-hidden">
              <Skeleton className="aspect-[16/10] w-full rounded-none" />
              <div className="p-5 space-y-3">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-white p-14 text-center text-muted-foreground">
          No active waste categories found.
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
                <h2 className="font-display text-xl font-bold">{cat.name}</h2>
                <p className="mt-2 text-sm text-muted-foreground line-clamp-3 flex-1">
                  {cat.description}
                </p>

                {cat.acceptedExamples?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {cat.acceptedExamples.map((ex) => (
                      <Badge key={ex} variant="outline" className="text-[11px] font-normal">
                        {ex}
                      </Badge>
                    ))}
                  </div>
                )}

                <div className="mt-5 pt-4 border-t border-border/70 flex items-center gap-2">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => setSelected(cat)}>
                    <Info className="h-3.5 w-3.5" /> Details
                  </Button>
                  <Button size="sm" className="flex-1" asChild>
                    <Link href={pickupHref}>
                      Request Pickup <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Category Details Modal */}
      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-lg">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{selected.name}</DialogTitle>
                <DialogDescription>
                  Collection rate: <strong className="text-primary">{formatCurrency(selected.pricePerKg)} / kg</strong>
                </DialogDescription>
              </DialogHeader>
              <img
                src={selected.image || FALLBACK_CATEGORY_IMAGE}
                alt={selected.name}
                className="w-full h-48 object-cover rounded-xl border border-border"
              />
              <p className="text-sm text-muted-foreground leading-relaxed">{selected.description}</p>
              {selected.acceptedExamples?.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-foreground mb-2">
                    Accepted Waste Examples
                  </p>
                  <ul className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                    {selected.acceptedExamples.map((item) => (
                      <li key={item} className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-secondary shrink-0" /> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <DialogFooter>
                <Button variant="outline" onClick={() => setSelected(null)}>Close</Button>
                <Button asChild>
                  <Link href={pickupHref}>Request Pickup</Link>
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function WasteCategoriesPage() {
  return (
    <PublicShell>
      <Suspense fallback={<div className="container py-20 text-center text-muted-foreground">Loading waste categories...</div>}>
        <WasteCategoriesContent />
      </Suspense>
    </PublicShell>
  );
}
