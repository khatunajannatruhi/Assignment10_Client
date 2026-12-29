import { PublicShell } from '@/components/layout/PublicShell';

export default function PrivacyPolicyPage() {
  return (
    <PublicShell>
      <div className="container max-w-3xl py-16 space-y-6">
        <h1 className="font-display text-4xl font-bold text-foreground">Privacy Policy</h1>
        <p className="text-sm text-muted-foreground">Last updated: 2026</p>
        <div className="space-y-4 text-sm text-foreground/85 leading-relaxed">
          <p>
            EcoSort collects only the information needed to coordinate safe doorstep waste collection, operator dispatch, payment verification via Stripe, and recycling material reporting.
          </p>
          <p>
            Customer addresses and contact phone numbers are shared strictly with the administrator reviewing your request and the assigned field operator responsible for collecting your waste.
          </p>
          <p>
            Payment details are processed directly by Stripe over encrypted connections. EcoSort never stores your credit or debit card numbers.
          </p>
        </div>
      </div>
    </PublicShell>
  );
}
