import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DetailHero } from "@/components/site/detail-hero";
import { Container } from "@/components/ui/container";
import { ExternalLink } from "@/components/ui/external-link";
import { Meta } from "@/components/ui/meta";
import { EmptyState } from "@/components/ui/section";
import { DetailSkeleton } from "@/components/ui/skeletons";
import { countryName } from "@/lib/countries";
import { ProductGrid } from "@/modules/marketplace/components/product-card";
import { getStorefront } from "@/modules/marketplace/queries";

type Props = PageProps<"/shop/sellers/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const store = await getStorefront(slug);
  if (!store) return { title: "Shop not found" };
  return {
    title: store.seller.display_name,
    description:
      store.seller.bio?.slice(0, 155) ??
      `Products by ${store.seller.display_name}`,
    alternates: { canonical: `/shop/sellers/${store.seller.slug}` },
  };
}

export default function StorefrontPage({ params }: Props) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <Store params={params} />
    </Suspense>
  );
}

async function Store({ params }: { params: Props["params"] }) {
  const { slug } = await params;
  const store = await getStorefront(slug);
  if (!store) notFound();
  const { seller, logo, products } = store;

  return (
    <>
      <DetailHero
        back={{ href: "/shop", label: "Domino Market" }}
        title={seller.display_name}
        facts={
          <Meta>
            {[
              countryName(seller.country),
              `${products.length} ${products.length === 1 ? "product" : "products"}`,
            ]
              .filter(Boolean)
              .join(", ")}
          </Meta>
        }
        lead={seller.bio ? <p>{seller.bio}</p> : null}
        actions={
          seller.website ? (
            <ExternalLink
              href={seller.website}
              rel="noopener noreferrer nofollow"
            >
              Seller&apos;s website
            </ExternalLink>
          ) : null
        }
        media={
          logo ? (
            <div className="relative size-28 overflow-hidden rounded-full bg-surface-2 md:ml-auto md:size-40 lg:size-48">
              <Image
                src={logo.url}
                alt=""
                fill
                priority
                sizes="12rem"
                className="object-cover"
              />
            </div>
          ) : null
        }
      />
      <Container className="pt-block pb-section">
        <h2 className="sr-only">Products</h2>
        {products.length ? (
          <ProductGrid products={products} priority showSeller={false} />
        ) : (
          <EmptyState
            title="Nothing on sale right now"
            primary={{ label: "Browse Domino Market", href: "/shop" }}
          />
        )}
      </Container>
    </>
  );
}
