"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { ButtonLink } from "@/components/ui/button";
import {
  priceMusicCart,
  type MusicCartLine,
} from "@/modules/music/cart-actions";
import { priceCart } from "../cart-actions";
import {
  removeMusicFromCart,
  replaceCart,
  replaceMusicCart,
  setCartQuantity,
  useCart,
  useMusicCart,
} from "../cart-store";
import type { PricedLine } from "../queries";
import { formatCents } from "../schemas";

export function CartView({ checkout }: { checkout: React.ReactNode }) {
  const items = useCart();
  const music = useMusicCart();
  const [lines, setLines] = useState<PricedLine[] | null>(null);
  const [musicLines, setMusicLines] = useState<MusicCartLine[] | null>(null);
  const [pending, startTransition] = useTransition();
  const key = JSON.stringify(items);
  const musicKey = JSON.stringify(music);

  useEffect(() => {
    startTransition(async () => {
      const priced = await priceCart(JSON.parse(key));
      setLines(priced);
      // Drop items that no longer exist or are hidden.
      const known = new Set(priced.map((line) => line.variantId));
      const current = JSON.parse(key) as {
        variantId: string;
        quantity: number;
      }[];
      if (current.some((item) => !known.has(item.variantId))) {
        replaceCart(current.filter((item) => known.has(item.variantId)));
      }
    });
  }, [key]);

  useEffect(() => {
    startTransition(async () => {
      const ids = JSON.parse(musicKey) as string[];
      const priced = await priceMusicCart(ids);
      setMusicLines(priced);
      const known = new Set(priced.map((line) => line.releaseId));
      if (ids.some((id) => !known.has(id))) {
        replaceMusicCart(ids.filter((id) => known.has(id)));
      }
    });
  }, [musicKey]);

  if (!items.length && !music.length) {
    return (
      <div className="mt-6">
        <p className="max-w-[52ch] text-lead">Your cart is empty.</p>
        <p className="mt-1 max-w-[52ch] text-lead text-muted">
          Things you add from Domino Market or the music store are kept here, on
          this device.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href="/shop">Browse Domino Market</ButtonLink>
          <ButtonLink href="/music" variant="secondary">
            Music store
          </ButtonLink>
        </div>
      </div>
    );
  }
  if (!lines || !musicLines)
    return (
      <div className="mt-8" role="status">
        <div aria-hidden className="flex flex-col gap-4">
          <div className="skeleton h-24" />
          <div className="skeleton h-24" />
        </div>
        <span className="sr-only">Loading prices…</span>
      </div>
    );

  const byCurrency = new Map<string, number>();
  for (const line of lines) {
    if (!line.available) continue;
    byCurrency.set(
      line.currency,
      (byCurrency.get(line.currency) ?? 0) + line.unitPrice * line.quantity,
    );
  }
  for (const line of musicLines) {
    byCurrency.set(
      line.currency,
      (byCurrency.get(line.currency) ?? 0) + line.price,
    );
  }

  return (
    <div className="mt-8 page-grid gap-y-block" aria-busy={pending}>
      <ul className="col-span-full divide-y divide-line border-y border-line lg:col-span-8">
        {lines.map((line) => (
          <li
            key={line.variantId}
            className="grid grid-cols-[5rem_1fr] gap-4 py-4 sm:grid-cols-[6rem_1fr_auto]"
          >
            <div className="relative aspect-square overflow-hidden rounded-media bg-surface-2">
              {line.image ? (
                <Image
                  src={line.image.url}
                  alt=""
                  fill
                  sizes="6rem"
                  className="object-cover"
                />
              ) : null}
            </div>
            <div>
              <Link
                href={`/shop/${line.productSlug}`}
                className="font-display text-card hover:text-accent"
              >
                {line.productTitle}
              </Link>
              <p className="text-meta text-muted">{line.variantName}</p>
              {!line.available ? (
                <p className="mt-1 text-meta text-danger">Sold out</p>
              ) : null}
              <p className="mt-1 text-meta">
                {formatCents(line.unitPrice, line.currency)} each
              </p>
            </div>
            <div className="col-span-2 flex items-center gap-3 sm:col-span-1 sm:flex-col sm:items-end">
              <label className="flex items-center gap-2 text-meta">
                <span className="sr-only">
                  Quantity for {line.productTitle}
                </span>
                <select
                  value={line.quantity}
                  onChange={(event) =>
                    setCartQuantity(line.variantId, Number(event.target.value))
                  }
                  className="min-h-control rounded-control border border-line-strong bg-surface-1 px-3"
                >
                  {Array.from(
                    { length: Math.max(line.maxQuantity, 1) },
                    (_, index) => index + 1,
                  ).map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onClick={() => setCartQuantity(line.variantId, 0)}
                className="min-h-control text-meta text-muted underline-offset-4 hover:text-text hover:underline"
              >
                Remove
              </button>
            </div>
          </li>
        ))}
        {musicLines.map((line) => (
          <li
            key={line.releaseId}
            className="grid grid-cols-[5rem_1fr] gap-4 py-4 sm:grid-cols-[6rem_1fr_auto]"
          >
            <div className="relative aspect-square overflow-hidden rounded-media bg-surface-2">
              {line.coverUrl ? (
                <Image
                  src={line.coverUrl}
                  alt=""
                  fill
                  sizes="6rem"
                  className="object-cover"
                />
              ) : null}
            </div>
            <div>
              <Link
                href={line.href}
                className="font-display text-card hover:text-accent"
              >
                {line.title}
              </Link>
              <p className="text-meta text-muted">
                {line.artistName}, {line.typeLabel.toLowerCase()}, download
              </p>
              <p className="mt-1 text-meta">
                {formatCents(line.price, line.currency)}
              </p>
            </div>
            <div className="col-span-2 flex items-center gap-3 sm:col-span-1 sm:flex-col sm:items-end">
              <button
                type="button"
                onClick={() => removeMusicFromCart(line.releaseId)}
                className="min-h-control text-meta text-muted underline-offset-4 hover:text-text hover:underline"
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
      <aside className="col-span-full flex flex-col gap-3 lg:sticky lg:top-24 lg:col-span-4 lg:self-start lg:pl-6">
        <h2 className="text-lead font-semibold">Subtotal</h2>
        {[...byCurrency.entries()].map(([currency, total]) => (
          <p key={currency} className="font-display text-section">
            {formatCents(total, currency)}
          </p>
        ))}
        <p className="text-meta text-muted">
          Shipping and taxes are calculated at checkout.
        </p>
        {checkout}
      </aside>
    </div>
  );
}
