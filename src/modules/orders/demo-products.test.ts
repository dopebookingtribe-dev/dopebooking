import { beforeEach, describe, expect, it, vi } from "vitest";
import { priceCartLines } from "@/modules/marketplace/queries";
import { createCheckout } from "./server";

type Row = Record<string, unknown>;

// Sample products show how the market looks. Nobody may ever pay for one.
let tables: Record<string, Row[]> = {};
const openCheckout = vi.fn();

function fakeClient() {
  return {
    from(table: string) {
      let rows = tables[table] ?? [];
      const query = {
        select: () => query,
        in: (column: string, values: unknown[]) => {
          rows = rows.filter((row) => values.includes(row[column]));
          return query;
        },
        eq: (column: string, value: unknown) => {
          rows = rows.filter((row) => row[column] === value);
          return query;
        },
        insert: () => {
          throw new Error("No order may be recorded for a sample product");
        },
        then: (resolve: (value: { data: Row[] }) => void) =>
          resolve({ data: rows }),
      };
      return query;
    },
  };
}

vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: fakeClient }));
vi.mock("@/lib/supabase/public", () => ({ createPublicClient: fakeClient }));
vi.mock("@/lib/stripe", () => ({
  getStripe: () => ({ checkout: { sessions: { create: openCheckout } } }),
}));

const variant = (id: string, product: string): Row => ({
  id,
  product_id: product,
  name: "M",
  price_amount: 2500,
  stock: 10,
  active: true,
});

const product = (id: string, demo: boolean): Row => ({
  id,
  slug: id,
  title: `Product ${id}`,
  status: "published",
  product_type: "physical",
  currency: "EUR",
  seller_id: "seller",
  cover_asset_id: null,
  is_demo: demo,
});

beforeEach(() => {
  openCheckout.mockReset();
  tables = {
    product_variants: [variant("v-real", "real"), variant("v-demo", "demo")],
    products: [product("real", false), product("demo", true)],
    sellers: [
      {
        id: "seller",
        display_name: "Seller",
        status: "approved",
        shipping_flat_amount: 0,
      },
    ],
    seller_private: [{ seller_id: "seller", commission_rate_bps: 1000 }],
    seller_stripe: [
      {
        seller_id: "seller",
        stripe_account_id: "acct_test",
        transfers_status: "active",
      },
    ],
  };
});

describe("sample products", () => {
  it("can't be priced in a cart", async () => {
    const lines = await priceCartLines([
      { variantId: "v-real", quantity: 1 },
      { variantId: "v-demo", quantity: 1 },
    ]);
    expect(lines.map((line) => line.variantId)).toEqual(["v-real"]);
  });

  it("stop the checkout before an order or payment exists", async () => {
    const result = await createCheckout(
      [{ variantId: "v-demo", quantity: 1 }],
      null,
    );
    expect(result).toEqual({
      error: "An item in your cart is no longer available.",
    });
    expect(openCheckout).not.toHaveBeenCalled();
  });
});
