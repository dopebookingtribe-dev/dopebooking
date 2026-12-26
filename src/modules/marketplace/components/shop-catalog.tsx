import { Container } from "@/components/ui/container";
import { FilterBar, FilterChip, FilterGroup } from "@/components/ui/filters";
import { EmptyState } from "@/components/ui/section";
import { getSiteSettings } from "@/modules/cms/queries";
import { getShopCategories, getShopProducts } from "../queries";
import { ProductGrid } from "./product-card";

const TYPES = [
  { key: "physical", label: "Physical" },
  { key: "digital", label: "Digital" },
] as const;

export async function ShopCatalog({
  searchParams,
}: {
  searchParams: Promise<{
    type?: string | string[];
    category?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const [products, categories, settings] = await Promise.all([
    getShopProducts(),
    getShopCategories(),
    getSiteSettings(),
  ]);
  if (!products.length) {
    return (
      <Container className="py-section">
        <EmptyState
          title="The first shops are opening soon"
          body="Prints, merch, sample packs and handmade pieces from the scene will be on sale here."
          primary={{ label: "Sell with us", href: "/sell" }}
        />
      </Container>
    );
  }

  const type = TYPES.find((item) => item.key === params.type)?.key ?? null;
  const used = categories.filter((category) =>
    products.some((product) => product.category?.slug === category.slug),
  );
  const category = used.find((item) => item.slug === params.category) ?? null;
  const shown = products.filter(
    (product) =>
      (!type || product.productType === type) &&
      (!category || product.category?.slug === category.slug),
  );
  const href = (next: { type?: string | null; category?: string | null }) => {
    const query = new URLSearchParams();
    const t = next.type === undefined ? type : next.type;
    const c = next.category === undefined ? category?.slug : next.category;
    if (c) query.set("category", c);
    if (t) query.set("type", t);
    const qs = query.toString();
    return qs ? `/shop?${qs}` : "/shop";
  };

  return (
    <Container className="pb-section">
      <FilterBar
        result={`${shown.length} ${shown.length === 1 ? "product" : "products"}`}
        clearHref={type || category ? "/shop" : null}
      >
        {used.length ? (
          <FilterGroup label="Categories">
            <li>
              <FilterChip href={href({ category: null })} active={!category}>
                All products
              </FilterChip>
            </li>
            {used.map((item) => (
              <li key={item.id}>
                <FilterChip
                  href={href({ category: item.slug })}
                  active={category?.slug === item.slug}
                >
                  {item.name}
                </FilterChip>
              </li>
            ))}
          </FilterGroup>
        ) : null}
        {/* A second choice on top of the category, so it looks lighter. */}
        <div className="border-line lg:border-l lg:pl-6">
          <FilterGroup label="Product type">
            {[{ key: null, label: "Any type" }, ...TYPES].map((item) => (
              <li key={item.label}>
                <FilterChip
                  href={href({ type: item.key })}
                  active={type === item.key}
                  quiet
                >
                  {item.label}
                </FilterChip>
              </li>
            ))}
          </FilterGroup>
        </div>
      </FilterBar>
      {category?.description && shown.length ? (
        <p className="mb-6 max-w-[60ch] text-muted">{category.description}</p>
      ) : null}
      {shown.length ? (
        <ProductGrid
          products={shown}
          priority
          showDemo={settings.showDemoLabels}
        />
      ) : (
        <EmptyState
          title="Nothing in this selection right now"
          body="Try another category or product type."
          primary={{ label: "Show all products", href: "/shop" }}
        />
      )}
    </Container>
  );
}
