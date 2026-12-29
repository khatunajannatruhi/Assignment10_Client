import { PublicShell } from '@/components/layout/PublicShell';

export default function TermsPage() {
  return (
    <PublicShell>
      <div className="container max-w-3xl py-16 space-y-6">
        <h1 className="font-display text-4xl font-bold text-foreground">Terms &amp; Conditions</h1>
        <p className="text-sm text-muted-foreground">Last updated: 2026</p>
        <div className="space-y-4 text-sm text-foreground/85 leading-relaxed">
          <p>
            By submitting a waste collection request through EcoSort, you confirm that listed materials belong to active accepted categories and exclude hazardous biomedical or explosive waste.
          </p>
          <p>
            Estimated weights entered during pickup creation are used solely for planning. Final collection fees are computed strictly from actual measured weights using the unit rates saved at request submission.
          </p>
          <p>
            Customers may cancel collection requests anytime before collection starts (while status is REQUESTED, APPROVED, or SCHEDULED).
          </p>
        </div>
      </div>
    </PublicShell>
  );
}
