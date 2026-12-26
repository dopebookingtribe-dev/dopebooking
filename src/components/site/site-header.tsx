import Link from "next/link";
import { Suspense } from "react";
import { buttonClasses } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { CartLink } from "@/modules/marketplace/components/cart-link";
import { getImagesByIds, getSiteSettings } from "@/modules/cms/queries";
import { AccountLink, SignInLink } from "./account-link";
import { MainNav, MainNavView } from "./main-nav";
import { MobileMenu } from "./mobile-menu";

function Account({ variant }: { variant: "header" | "panel" }) {
  return (
    <Suspense fallback={<SignInLink variant={variant} />}>
      <AccountLink variant={variant} />
    </Suspense>
  );
}

export async function SiteHeader() {
  const { nav, cta, brand } = await getSiteSettings();
  const logo = brand.logo
    ? (await getImagesByIds([brand.logo]))[brand.logo]
    : undefined;

  return (
    <header className="sticky top-0 z-(--z-header) border-b border-line bg-bg">
      <Container className="flex h-header items-center gap-x-3 sm:gap-x-6">
        <Link
          href="/"
          className="mr-auto inline-flex h-control items-center font-display text-[1.375rem] leading-none transition-colors duration-(--duration-micro) hover:text-accent sm:text-[1.5rem] xl:mr-4"
        >
          {logo ? (
            // Shown whole at 36 px high; the name stays for screen readers.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logo.url}
              alt={brand.name}
              width={Math.round((logo.width / logo.height) * 36)}
              height={36}
              className="h-9 w-auto max-w-48 object-contain"
            />
          ) : (
            brand.name
          )}
        </Link>

        <div className="mr-auto hidden xl:block">
          <Suspense fallback={<MainNavView nav={nav} path={null} />}>
            <MainNav nav={nav} />
          </Suspense>
        </div>

        <div className="flex items-center gap-x-1 sm:gap-x-3 xl:gap-x-5">
          <CartLink />
          <div className="hidden items-center gap-x-5 xl:flex">
            <Account variant="header" />
            {cta.label && cta.href ? (
              <Link href={cta.href} className={buttonClasses("primary")}>
                {cta.label}
              </Link>
            ) : null}
          </div>
          <div className="xl:hidden">
            <MobileMenu
              nav={nav}
              cta={cta}
              accountSlot={<Account variant="panel" />}
            />
          </div>
        </div>
      </Container>
    </header>
  );
}
