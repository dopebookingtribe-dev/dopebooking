"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/icons";
import { useCart, useMusicCart } from "../cart-store";

export function CartLink({ className = "" }: { className?: string }) {
  const items = useCart();
  const music = useMusicCart();
  const count =
    items.reduce((sum, item) => sum + item.quantity, 0) + music.length;
  return (
    <Link
      href="/cart"
      title="Cart"
      className={`relative inline-flex size-control items-center justify-center rounded-full text-text transition-colors duration-(--duration-micro) hover:bg-text/10 ${className}`}
    >
      <Icon name="bag" className="size-6" />
      <span className="sr-only">Cart</span>
      {count ? (
        <span className="absolute top-0.5 right-0 inline-flex min-w-5 items-center justify-center rounded-full bg-accent px-1 font-label text-xs leading-5 font-semibold text-accent-ink">
          {count}
          <span className="sr-only">{count === 1 ? " item" : " items"}</span>
        </span>
      ) : null}
    </Link>
  );
}
