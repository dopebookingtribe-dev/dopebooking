import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PageTitle } from "@/components/ui/page-title";
import { hasPayments, isStripeTestMode } from "@/lib/env.server";
import { CartView } from "@/modules/marketplace/components/cart-view";
import { CheckoutButton } from "@/modules/orders/components/checkout-button";

export const metadata: Metadata = { title: "Cart", robots: { index: false } };

export default function CartPage() {
  return (
    <Container className="pb-section">
      <PageTitle title="Cart" />
      <CartView
        checkout={
          hasPayments() ? (
            <CheckoutButton testMode={isStripeTestMode()} />
          ) : (
            <p className="rounded-panel bg-surface-1 p-4 text-meta">
              <strong className="font-semibold">Checkout opens soon.</strong>{" "}
              Your cart is saved on this device until then.
            </p>
          )
        }
      />
    </Container>
  );
}
