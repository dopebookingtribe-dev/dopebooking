"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Suspense,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { buttonClasses } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons";
import type { CmsLink } from "@/modules/cms/schema";
import { navState, type NavItem } from "./nav-active";

/**
 * The menu below 1280 px. It covers the page under the header; the page
 * behind it can't be reached until it closes. Reading the address is left to
 * MenuList inside <Suspense>, because it would make every dynamic route wait.
 */
export function MobileMenu({
  nav,
  cta,
  accountSlot,
}: {
  nav: NavItem[];
  cta: CmsLink;
  accountSlot: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    // Rotating a tablet or widening the window brings the desktop menu back.
    const wide = matchMedia("(min-width: 80rem)");
    const onWide = () => wide.matches && setOpen(false);
    const behind = document.querySelectorAll("#main, body footer");
    behind.forEach((element) => element.setAttribute("inert", ""));
    document.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    document.body.style.overflow = "hidden";
    return () => {
      behind.forEach((element) => element.removeAttribute("inert"));
      document.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="-mr-2 inline-flex min-h-control items-center gap-2 rounded-control px-2 text-meta font-semibold"
      >
        {open ? "Close" : "Menu"}
        <Icon name={open ? "close" : "menu"} />
      </button>

      <div
        id={panelId}
        hidden={!open}
        onClick={(event) => {
          if ((event.target as HTMLElement).closest("a")) setOpen(false);
        }}
        className="fade-in absolute inset-x-0 top-full flex h-[calc(100dvh-var(--header-h))] flex-col bg-bg"
      >
        <nav
          aria-label="Main"
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-gutter py-3"
        >
          <Suspense fallback={<MenuListView nav={nav} path={null} />}>
            <MenuList nav={nav} />
          </Suspense>
        </nav>
        <div className="flex gap-3 border-t border-line px-gutter pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {accountSlot}
          {cta.label && cta.href ? (
            <Link
              href={cta.href}
              className={buttonClasses("primary", "flex-[1.4]", "lg")}
            >
              {cta.label}
            </Link>
          ) : null}
        </div>
      </div>
    </>
  );
}

function MenuList({ nav }: { nav: NavItem[] }) {
  return <MenuListView nav={nav} path={usePathname()} />;
}

function MenuListView({ nav, path }: { nav: NavItem[]; path: string | null }) {
  const id = useId();
  // The group the visitor is in starts open.
  const current = nav.find((item) => navState(item, path))?.href ?? null;
  const [toggled, setToggled] = useState<Record<string, boolean>>({});

  return (
    <ul className="flex flex-col">
      {nav.map((item) => {
        const state = navState(item, path);
        const group = item.children.length > 0;
        const isOpen = toggled[item.href] ?? current === item.href;
        const listId = `${id}${item.href}`;
        return (
          <li key={item.href} className="border-b border-line last:border-b-0">
            <div className="flex items-center justify-between gap-3">
              <Link
                href={item.href}
                aria-current={state}
                className="flex min-h-14 flex-1 items-center font-display text-sub transition-colors hover:text-accent aria-[current]:text-accent"
              >
                {item.label}
              </Link>
              {group ? (
                <button
                  type="button"
                  aria-label={`${item.label} pages`}
                  aria-expanded={isOpen}
                  aria-controls={listId}
                  onClick={() =>
                    setToggled((value) => ({ ...value, [item.href]: !isOpen }))
                  }
                  className="-mr-2 inline-flex size-12 items-center justify-center rounded-full text-muted"
                >
                  <Icon
                    name="chevron-down"
                    className={`size-(--icon-md) transition-transform duration-(--duration-ui) ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
              ) : null}
            </div>
            {group ? (
              <ul id={listId} hidden={!isOpen} className="pb-3">
                {item.children.map((child) => (
                  <li key={child.href}>
                    <Link
                      href={child.href}
                      aria-current={path === child.href ? "page" : undefined}
                      className="flex min-h-control items-center text-base text-muted hover:text-text aria-[current=page]:text-text"
                    >
                      {child.label}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
