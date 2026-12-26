import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackLink } from "@/components/ui/back-link";
import { Container } from "@/components/ui/container";
import { DemoBadge } from "@/components/ui/demo-badge";
import { PageSection, SectionHeader } from "@/components/ui/section";
import { DetailSkeleton } from "@/components/ui/skeletons";
import { FactList } from "@/components/ui/facts";
import { getSiteSettings } from "@/modules/cms/queries";
import { Meta } from "@/components/ui/meta";
import { AddToCart } from "@/modules/marketplace/components/add-to-cart";
import { ProductImages } from "@/modules/marketplace/components/product-images";
import { ProductGrid } from "@/modules/marketplace/components/product-card";
import {
  getShopProduct,
  getShopProducts,
  type ShopCard,
} from "@/modules/marketplace/queries";
import { formatCents } from "@/modules/marketplace/schemas";

type Props = PageProps<"/shop/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getShopProduct(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.seoTitle ?? product.title,
    description:
      product.seoDescription ??
      product.description?.slice(0, 155) ??
      `${product.title} by ${product.seller.name}`,
    alternates: { canonical: `/shop/${product.slug}` },
    ...(product.isDemo ? { robots: { index: false } } : {}),
    openGraph: {
      images: product.cover
        ? [{ url: product.cover.url, alt: product.cover.alt }]
        : undefined,
    },
  };
}

export default function ProductPage({ params }: Props) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <Product params={params} />
    </Suspense>
  );
}

async function Product({ params }: { params: Props["params"] }) {
  const { slug } = await params;
  const [product, settings, all] = await Promise.all([
    getShopProduct(slug),
    getSiteSettings(),
    getShopProducts(),
  ]);
  if (!product) notFound();
  // Things of the same kind first, then whatever else is on sale.
  const others = all.filter((other) => other.id !== product.id);
  const alike = (other: ShopCard) =>
    other.category?.slug === product.category?.slug;
  const more = [
    ...others.filter(alike),
    ...others.filter((other) => !alike(other)),
  ].slice(0, 4);
  const paragraphs = (product.description ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    image: product.images.map((image) => image.url),
    description: product.description ?? undefined,
    brand: { "@type": "Brand", name: product.seller.name },
    offers: product.variants.map((variant) => ({
      "@type": "Offer",
      name: variant.name,
      price: (variant.price / 100).toFixed(2),
      priceCurrency: product.currency,
      availability: variant.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url: new URL(`/shop/${product.slug}`, siteUrl).toString(),
    })),
  };

  return (
    <>
      {product.isDemo ? null : (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <Container className="pt-4 pb-section sm:pt-6">
        <BackLink href="/shop">Domino Market</BackLink>
        <div className="mt-3 page-grid gap-y-6">
          <ProductImages
            title={product.title}
            images={product.images}
            className="col-span-full lg:col-span-7"
          />
          <div className="col-span-full lg:sticky lg:top-24 lg:col-span-5 lg:self-start lg:pl-6">
            <h1 className="font-display text-section text-balance">
              {product.title}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
              <Meta>
                Sold by{" "}
                <Link
                  href={`/shop/sellers/${product.seller.slug}`}
                  className="text-text underline decoration-line-strong underline-offset-4 hover:decoration-accent"
                >
                  {product.seller.name}
                </Link>
              </Meta>
              {product.isDemo && settings.showDemoLabels ? <DemoBadge /> : null}
            </div>
            <div className="mt-6">
              {product.isDemo ? (
                <>
                  <p className="font-display text-section">
                    {formatCents(
                      Math.min(...product.variants.map((v) => v.price)),
                      product.currency,
                    )}
                  </p>
                  <p className="mt-4 max-w-[46ch] border-l-2 border-uv pl-4 text-muted">
                    This is a sample listing that shows how products appear in
                    Domino Market. It isn&apos;t for sale.
                  </p>
                </>
              ) : (
                <>
                  {!product.inStock ? (
                    <p className="mb-4 font-semibold text-muted">Sold out</p>
                  ) : null}
                  <AddToCart
                    variants={product.variants}
                    currency={product.currency}
                  />
                </>
              )}
            </div>
            {paragraphs.length ? (
              <div className="mt-8 flex max-w-[60ch] flex-col gap-4 text-text/90">
                {paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            ) : null}
            <FactList
              className="mt-8"
              facts={[
                [
                  "Category",
                  product.category ? (
                    <Link
                      href={`/shop?category=${product.category.slug}`}
                      className="underline decoration-line-strong underline-offset-4 hover:decoration-accent"
                    >
                      {product.category.name}
                    </Link>
                  ) : null,
                ],
                [
                  "Type",
                  product.productType === "digital"
                    ? "Digital download"
                    : "Physical item",
                ],
                [
                  "Options",
                  product.variants.length > 1
                    ? product.variants.map((variant) => variant.name).join(", ")
                    : null,
                ],
              ]}
            />
          </div>
        </div>
      </Container>
      {more.length ? (
        <PageSection label="More from Domino Market" band>
          <SectionHeader
            heading="More from Domino Market"
            link={{ label: "All products", href: "/shop" }}
          />
          <ProductGrid products={more} showDemo={settings.showDemoLabels} />
        </PageSection>
      ) : null}
    </>
  );
}
