import Link from 'next/link';
import { Leaf, ShieldCheck, Recycle, Users, ArrowRight } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { Button } from '@/components/ui/button';

export default function AboutPage() {
  return (
    <PublicShell>
      <div className="container py-14 lg:py-20 space-y-16">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-forest-50 border border-forest-200 px-3.5 py-1 text-xs font-semibold text-primary">
              <Leaf className="h-3.5 w-3.5" /> About EcoSort
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-foreground leading-tight">
              Reimagining Urban Waste Management Through Accountability
            </h1>
            <p className="text-muted-foreground leading-relaxed">
              EcoSort bridges the gap between conscientious households, trained waste collection operators, and regional recycling hubs. Every pickup is weighed, priced fairly on verified backend rules, sorted transparently, and tracked end-to-end.
            </p>
            <div className="flex gap-3 pt-2">
              <Button asChild><Link href="/services">Explore Services</Link></Button>
              <Button variant="outline" asChild><Link href="/waste-categories">View Categories</Link></Button>
            </div>
          </div>
          <div className="lg:col-span-6">
            <img
              src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=85&w=1200"
              alt="EcoSort environmental mission"
              className="w-full rounded-3xl border border-border object-cover aspect-[16/10] shadow-card"
            />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Users,
              title: 'Three Coordinated Portals',
              desc: 'Dedicated dashboards empower Customers, Field Operators, and Administrators without clutter or confusion.',
            },
            {
              icon: ShieldCheck,
              title: 'Server-Verified Pricing & Payments',
              desc: 'Final fees are calculated strictly from real collected weights and locked Admin prices, paid safely via Stripe.',
            },
            {
              icon: Recycle,
              title: 'Traceable Material Diversion',
              desc: 'Operators record recyclable vs non-recyclable outcomes for every material category after payment verification.',
            },
          ].map((card) => (
            <div key={card.title} className="rounded-2xl border border-border bg-white p-7 shadow-card">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-forest-50 text-primary">
                <card.icon className="h-5 w-5" />
              </div>
              <h2 className="font-display text-xl font-bold text-foreground">{card.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </div>

        <div className="rounded-3xl bg-forest-900 text-white p-10 text-center space-y-4">
          <h2 className="font-display text-3xl font-bold">Ready to Make a Measurable Difference?</h2>
          <p className="text-sm text-emerald-100/80 max-w-xl mx-auto">
            Browse our active waste categories or create a free customer account to request your first pickup.
          </p>
          <Button variant="secondary" size="lg" asChild>
            <Link href="/dashboard/request-pickup">
              Request Pickup <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </PublicShell>
  );
}
