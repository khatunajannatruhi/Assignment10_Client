'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Leaf,
  Recycle,
  ShieldCheck,
  Truck,
  CreditCard,
  CheckCircle2,
  ClipboardCheck,
  Sparkles,
  TreePine,
  HelpCircle,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { FALLBACK_CATEGORY_IMAGE } from '@/lib/constants';
import { formatCurrency } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: ClipboardCheck,
    title: 'Submit Request',
    desc: 'Select waste categories, estimate weights, and pick your preferred collection slot.',
  },
  {
    step: '02',
    icon: ShieldCheck,
    title: 'Admin Approves',
    desc: 'Our operations team verifies your pickup zone and assigns a certified field operator.',
  },
  {
    step: '03',
    icon: Truck,
    title: 'Operator Collects',
    desc: 'The operator arrives on schedule, weighs each waste stream accurately, and logs proof.',
  },
  {
    step: '04',
    icon: CreditCard,
    title: 'Pay Transparent Fee',
    desc: 'Final fee is auto-calculated from actual weight and locked unit rates via Stripe.',
  },
  {
    step: '05',
    icon: Recycle,
    title: 'Sorted & Recycled',
    desc: 'Materials are separated into recyclable & non-recyclable streams at certified hubs.',
  },
];

export function HomeView() {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [impact, setImpact] = useState({ completedCollections: 0, totalCollectedKg: 0, totalRecycledKg: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([api.get('/categories'), api.get('/impact')])
      .then(([catRes, impRes]) => {
        if (catRes.status === 'fulfilled') setCategories(catRes.value.data?.categories || []);
        if (impRes.status === 'fulfilled') setImpact(impRes.value.data || {});
      })
      .finally(() => setLoading(false));
  }, []);

  const pickupHref = user?.role === 'customer' ? '/dashboard/request-pickup' : user ? '/services' : '/login?callbackUrl=/dashboard/request-pickup';

  return (
    <div className="overflow-x-clip">
      {/* Section 1: Hero */}
      <section className="relative bg-forest-900 text-white overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=85&w=1800"
          alt="Smart waste sorting and recycling"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-900/95 via-forest-900/80 to-forest-900/50" />

        <div className="container relative z-10 py-20 lg:py-28 grid lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-7 space-y-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-200">
              <Leaf className="h-3.5 w-3.5" /> Smart Waste Collection &amp; Recycling
            </span>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1]">
              Turn Household &amp; Business Waste Into{' '}
              <span className="text-emerald-300">Verified Recycling Impact</span>
            </h1>
            <p className="text-base sm:text-lg text-emerald-100/85 max-w-2xl leading-relaxed">
              Schedule doorstep pickups, pay strictly for actual measured weight after collection, and trace how much plastic, paper, glass, metal, and e-waste stays out of landfills.
            </p>
            <div className="flex flex-col sm:flex-row gap-3.5 pt-2">
              <Button size="lg" variant="secondary" asChild>
                <Link href={pickupHref}>
                  Request Waste Pickup <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                asChild
                className="border-white/35 bg-white/10 text-white hover:bg-white hover:text-forest-900"
              >
                <Link href="/services">Explore Services</Link>
              </Button>
            </div>
          </motion.div>

          <div className="lg:col-span-5 hidden lg:block">
            <div className="rounded-3xl border border-white/15 bg-white/10 p-7 backdrop-blur-md space-y-5">
              <p className="text-xs uppercase tracking-[0.2em] text-emerald-200 font-semibold">
                Live Platform Snapshot
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-forest-900/60 p-4 border border-white/10">
                  <p className="font-display text-3xl font-bold text-emerald-300">
                    {impact.totalCollectedKg || 0} kg
                  </p>
                  <p className="text-xs text-emerald-100/75 mt-1">Total Waste Collected</p>
                </div>
                <div className="rounded-2xl bg-forest-900/60 p-4 border border-white/10">
                  <p className="font-display text-3xl font-bold text-emerald-300">
                    {impact.totalRecycledKg || 0} kg
                  </p>
                  <p className="text-xs text-emerald-100/75 mt-1">Verified Recycled</p>
                </div>
              </div>
              <p className="text-xs text-emerald-100/80 leading-relaxed">
                Every completed pickup generates real recycling recovery records across certified regional recycling hubs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Dynamic Waste Categories from MongoDB */}
      <section className="container py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary mb-2">
              Managed Dynamically from Database
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground">
              Active Waste Categories
            </h2>
            <p className="text-muted-foreground mt-2 max-w-xl">
              Explore active waste streams accepted for scheduled doorstep pickup and responsible recycling.
            </p>
          </div>
          <Button variant="outline" asChild>
            <Link href="/waste-categories">
              View All Categories <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="rounded-2xl border border-border bg-white overflow-hidden">
                <Skeleton className="aspect-[16/10] w-full rounded-none" />
                <div className="p-5 space-y-3">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-9 w-32" />
                </div>
              </div>
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-white p-12 text-center text-muted-foreground">
            No active waste categories available at the moment.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <motion.article
                key={cat._id}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                className="flex flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-card transition-all hover:-translate-y-1 hover:shadow-elevated"
              >
                <div className="relative aspect-[16/10] bg-muted overflow-hidden">
                  <img
                    src={cat.image || FALLBACK_CATEGORY_IMAGE}
                    alt={cat.name}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_CATEGORY_IMAGE;
                    }}
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                  <Badge className="absolute right-3 top-3 bg-white/95 text-forest-900 shadow-sm">
                    {formatCurrency(cat.pricePerKg)} / kg
                  </Badge>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-xl font-bold text-foreground">{cat.name}</h3>
                  <p className="mt-2 text-sm text-muted-foreground line-clamp-3 flex-1">
                    {cat.description}
                  </p>
                  <div className="mt-5 pt-4 border-t border-border/70 flex items-center justify-between">
                    <Link
                      href={`/waste-categories?highlight=${cat._id}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                    >
                      Learn More <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Button size="sm" variant="outline" asChild>
                      <Link href={pickupHref}>Request</Link>
                    </Button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </section>

      {/* Section 3: Why Choose Us? */}
      <section className="bg-sage/60 border-y border-border py-20">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary mb-2">
              Why Choose EcoSort
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground">
              Built for Transparency, Speed &amp; Real Recycling
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: 'Fair Actual-Weight Billing',
                desc: 'Pay strictly after pickup using backend-verified unit rates and real measured weights.',
              },
              {
                icon: Truck,
                title: 'Verified Area Operators',
                desc: 'Every collection is dispatched to trained operators covering active city zones.',
              },
              {
                icon: Recycle,
                title: 'Certified Material Recovery',
                desc: 'Track exact recyclable vs non-recyclable kilograms sent to regional recycling centers.',
              },
              {
                icon: Sparkles,
                title: 'Gemini AI Guidance',
                desc: 'Get instant sorting advice and category suggestions through our integrated AI assistant.',
              },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-border bg-white p-6 shadow-card">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-forest-50 text-primary">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: How It Works (5-Step Collection Process) */}
      <section className="container py-20">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary mb-2">
            End-to-End Lifecycle
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground">
            How EcoSort Works
          </h2>
          <p className="text-muted-foreground mt-2">
            Five transparent steps from doorstep pickup inquiry to verified circular recycling.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {HOW_IT_WORKS.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-border bg-white p-6 shadow-card flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-display text-2xl font-bold text-forest-300">{item.step}</span>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-50 text-primary">
                    <item.icon className="h-5 w-5" />
                  </div>
                </div>
                <h3 className="font-display text-lg font-bold text-foreground">{item.title}</h3>
                <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 5: Recycling Awareness */}
      <section className="bg-forest-900 text-white py-20">
        <div className="container grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-emerald-200">
              <TreePine className="h-3.5 w-3.5" /> Environmental Awareness
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
              Why Separating Waste at the Source Matters
            </h2>
            <p className="text-sm sm:text-base text-emerald-100/80 leading-relaxed">
              When organic food waste mixes with dry plastics and cardboard, over 60% of otherwise recyclable materials become contaminated and end up in landfills.
            </p>
            <ul className="space-y-3 text-sm text-emerald-100">
              {[
                'Rinse PET bottles and aluminum cans briefly before pickup.',
                'Keep paper and corrugated boxes dry to preserve fiber quality.',
                'Dispose of batteries, chargers, and e-waste separately to keep toxins out of soil.',
              ].map((tip) => (
                <li key={tip} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-300 mt-0.5 shrink-0" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-6">
            <img
              src="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=85&w=1200"
              alt="Recycling awareness and environmental conservation"
              className="w-full rounded-3xl border border-white/15 object-cover aspect-[16/10] shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* Section 6A: Environmental Impact Stats (Additional Section 1) */}
      <section className="container py-16 border-b border-border">
        <div className="grid gap-6 sm:grid-cols-3 text-center">
          <div className="rounded-2xl border border-border bg-white p-8 shadow-card">
            <p className="font-display text-4xl font-bold text-primary">{impact.completedCollections || 0}+</p>
            <p className="text-sm font-medium text-muted-foreground mt-1">Completed Collections</p>
          </div>
          <div className="rounded-2xl border border-border bg-white p-8 shadow-card">
            <p className="font-display text-4xl font-bold text-primary">{impact.totalCollectedKg || 0} kg</p>
            <p className="text-sm font-medium text-muted-foreground mt-1">Measured Waste Collected</p>
          </div>
          <div className="rounded-2xl border border-border bg-white p-8 shadow-card">
            <p className="font-display text-4xl font-bold text-secondary">{impact.totalRecycledKg || 0} kg</p>
            <p className="text-sm font-medium text-muted-foreground mt-1">Materials Diverted to Recycling</p>
          </div>
        </div>
      </section>

      {/* Section 6B: Common Questions + CTA (Additional Section 2) */}
      <section className="container py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary mb-2">
            Quick Answers
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2 max-w-4xl mx-auto mb-14">
          {[
            {
              q: 'When do I pay the collection fee?',
              a: 'You never pay upfront guesswork fees. After our operator weighs your collected items, the backend computes the exact fee and enables Stripe payment.',
            },
            {
              q: 'Can I include multiple waste categories in one pickup?',
              a: 'Yes! Select as many active categories as you need in one pickup request and enter estimated weights for each.',
            },
            {
              q: 'Can I cancel a pickup request if plans change?',
              a: 'Yes, you can cancel directly from your dashboard anytime while the status is REQUESTED, APPROVED, or SCHEDULED.',
            },
            {
              q: 'How do I know my waste was actually recycled?',
              a: 'Once payment is verified, the operator logs recyclable vs non-recyclable kilograms and selects the destination recycling center, visible in your request details.',
            },
          ].map((faq) => (
            <div key={faq.q} className="rounded-2xl border border-border bg-white p-6 shadow-card">
              <h3 className="font-semibold text-foreground flex items-start gap-2">
                <HelpCircle className="h-4 w-4 text-primary shrink-0 mt-1" />
                <span>{faq.q}</span>
              </h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed pl-6">{faq.a}</p>
            </div>
          ))}
        </div>

        <div className="rounded-3xl bg-forest-50 border border-forest-200 p-8 sm:p-12 text-center space-y-4">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-forest-900">
            Ready to Schedule Your Next Responsible Pickup?
          </h2>
          <p className="text-sm text-muted-foreground max-w-xl mx-auto">
            Join households and offices turning everyday waste into measurable environmental progress.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <Button size="lg" asChild>
              <Link href={pickupHref}>Request Waste Pickup</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/register">Create Customer Account</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
