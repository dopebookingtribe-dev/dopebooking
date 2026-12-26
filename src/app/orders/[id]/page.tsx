import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/ui/container";
import { PageTitle } from "@/components/ui/page-title";
import {
  OrderStatusBadge,
  OrderView,
} from "@/modules/orders/components/order-view";
import { getOrderWithToken } from "@/modules/orders/queries";

export const metadata: Metadata = {
  title: "Your order",
  robots: { index: false },
};

// Guest orders: access with the private link from the confirmation email.
export default function GuestOrderPage({
  params,
  searchParams,
}: PageProps<"/orders/[id]">) {
  return (
    <Container className="pb-section">
      <Suspense
        fallback={
          <PageTitle title="Your order" note={<p role="status">Loading…</p>} />
        }
      >
        <Order params={params} searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}

async function Order({
  params,
  searchParams,
}: Pick<PageProps<"/orders/[id]">, "params" | "searchParams">) {
  const [{ id }, { token }] = await Promise.all([params, searchParams]);
  const view = await getOrderWithToken(
    id,
    typeof token === "string" ? token : undefined,
  );
  if (!view) notFound();
  return (
    <>
      <PageTitle
        title="Your order"
        note={<p>Order {view.order.reference}</p>}
        aside={<OrderStatusBadge status={view.order.status} />}
      />
      <div className="mt-9">
        <OrderView view={view} />
      </div>
    </>
  );
}
