import Link from "next/link";
import { Badge, DemoBadge } from "@/components/ui/demo-badge";
import { Meta } from "@/components/ui/meta";
import { Picture } from "@/components/ui/picture";
import { CONTAINERS } from "@/modules/media/image-specs";
import type { ShopCard } from "../queries";
import { formatCents } from "../schemas";

export function ProductCard({
  product,
  priority = false,
  showSeller = true,
  showDemo = true,
}: {
  product: ShopCard;
  priority?: boolean;
  showSeller?: boolean;
  showDemo?: boolean;
}) {
  return (
    <Link href={`/shop/${product.slug}`} className="group block">
      <div
        className={`relative ${CONTAINERS.productCard} overflow-hidden rounded-media bg-surface-2`}
      >
        {product.cover ? (
          <Picture
            image={product.cover}
            decorative
            priority={priority}
            sizes="(min-width: 1280px) 20rem, (min-width: 768px) 31vw, 46vw"
            className={`zoom-on-hover ${product.inStock ? "" : "opacity-60"}`}
          />
        ) : null}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {product.productType === "digital" ? <Badge>Digital</Badge> : null}
          {!product.inStock ? <Badge tone="quiet">Sold out</Badge> : null}
          {product.isDemo && showDemo ? <DemoBadge /> : null}
        </div>
      </div>
      <h3 className="mt-3 text-[1.0625rem] leading-snug font-semibold text-balance transition-colors duration-(--duration-micro) group-hover:text-accent sm:text-card">
        {product.title}
      </h3>
      {product.fromPrice !== null ? (
        <p className="mt-1 font-label text-body">
          {formatCents(product.fromPrice, product.currency)}
        </p>
      ) : null}
      <Meta className="mt-0.5">
        {[showSeller ? product.seller.name : null, product.category?.name]
          .filter(Boolean)
          .join(", ")}
      </Meta>
    </Link>
  );
}

/** The one product grid: two on phones, three on tablets, four from 1280 px. */
export function ProductGrid({
  products,
  priority = false,
  showSeller = true,
  showDemo = true,
}: {
  products: ShopCard[];
  priority?: boolean;
  showSeller?: boolean;
  showDemo?: boolean;
}) {
  return (
    <ul className="grid grid-cols-2 gap-x-gap gap-y-9 md:grid-cols-3 xl:grid-cols-4">
      {products.map((product, index) => (
        <li key={product.id}>
          <ProductCard
            product={product}
            priority={priority && index < 4}
            showSeller={showSeller}
            showDemo={showDemo}
          />
        </li>
      ))}
    </ul>
  );
}
