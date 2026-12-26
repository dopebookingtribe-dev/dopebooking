import { ButtonLink } from "@/components/ui/button";
import { PageSection } from "@/components/ui/section";
import { getCurrentUser } from "@/lib/auth/dal";
import { COUNTRIES } from "@/lib/countries";
import { applyToSell } from "../actions";
import { getMySeller } from "../queries";
import { SellerApplicationForm } from "./seller-forms";
import { SellerStatusBadge } from "./seller-status-badge";

export function SellApply({ children }: { children: React.ReactNode }) {
  return (
    <PageSection label="Apply to open a shop">
      <div className="section-rule page-grid gap-y-6">
        <h2 className="col-span-full font-display text-section text-balance lg:col-span-4">
          Apply to open a shop
        </h2>
        <div className="col-span-full lg:col-span-7 lg:col-start-6">
          {children}
        </div>
      </div>
    </PageSection>
  );
}

export async function SellApplyArea() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <div>
        <p className="max-w-[56ch] text-lead text-muted">
          Create a free account or sign in to apply.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href="/signup?next=%2Fsell">Create account</ButtonLink>
          <ButtonLink href="/login?next=%2Fsell" variant="secondary">
            Sign in
          </ButtonLink>
        </div>
      </div>
    );
  }
  const { seller } = await getMySeller();
  if (seller) {
    return (
      <div className="flex flex-col items-start gap-5">
        <p className="flex items-center gap-3 text-lead">
          {seller.display_name} <SellerStatusBadge status={seller.status} />
        </p>
        <ButtonLink href="/dashboard/seller">
          Go to your shop dashboard
        </ButtonLink>
      </div>
    );
  }
  return (
    <div>
      <SellerApplicationForm action={applyToSell} countries={COUNTRIES} />
    </div>
  );
}
