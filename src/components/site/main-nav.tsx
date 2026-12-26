"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Icon } from "@/components/ui/icons";
import { navState, type NavItem } from "./nav-active";

/** One menu open at a time; closes on Escape, outside click and focus out. */
function useMenu<T extends HTMLElement>() {
  const [open, setOpen] = useState<string | null>(null);
  const root = useRef<T>(null);
  const timer = useRef(0);

  const show = useCallback((key: string | null, delay = 0) => {
    window.clearTimeout(timer.current);
    if (!delay) return setOpen(key);
    timer.current = window.setTimeout(() => setOpen(key), delay);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (open === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      // Return to the control that opened it, not to the top of the page.
      const inside = root.current?.contains(document.activeElement);
      if (inside) {
        root.current
          ?.querySelector<HTMLElement>("[aria-expanded=true]")
          ?.focus();
      }
      show(null);
    };
    const onOutside = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) show(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onOutside);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("focusin", onOutside);
    };
  }, [open, show]);

  return { open, show, root };
}

const panelClass =
  "panel-in rounded-panel border border-line-strong/60 bg-surface-1 p-2 shadow-float";
const itemClass =
  "block rounded-control px-3 py-2.5 transition-colors duration-(--duration-micro) hover:bg-surface-2 aria-[current=page]:bg-surface-2";

/** The desktop menu. `path` is null until the address is known. */
export function MainNavView({
  nav,
  path,
}: {
  nav: NavItem[];
  path: string | null;
}) {
  const { open, show, root } = useMenu<HTMLUListElement>();
  const id = useId();

  return (
    <nav aria-label="Main">
      <ul ref={root} className="flex items-center">
        {nav.map((item) => {
          const state = navState(item, path);
          const isOpen = open === item.href;
          const panelId = `${id}${item.href}`;
          const group = item.children.length > 0;
          return (
            <li
              key={item.href}
              className="relative flex items-center"
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") {
                  show(group ? item.href : null, group ? 60 : 0);
                }
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === "mouse") show(null, 160);
              }}
            >
              <Link
                href={item.href}
                aria-current={state}
                onClick={() => show(null)}
                className={`relative inline-flex h-header items-center text-meta font-medium whitespace-nowrap text-muted transition-colors duration-(--duration-micro) after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:rounded-t-sm hover:text-text aria-[current]:text-text aria-[current]:after:bg-accent ${group ? "pr-0.5 pl-3 after:right-0.5" : "px-3"}`}
              >
                {item.label}
              </Link>
              {group ? (
                <>
                  <button
                    type="button"
                    aria-label={`${item.label} menu`}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => show(isOpen ? null : item.href)}
                    className="mr-1 inline-flex h-10 w-6 items-center justify-center rounded-control text-muted hover:text-text"
                  >
                    <Icon
                      name="chevron-down"
                      className={`size-(--icon-sm) transition-transform duration-(--duration-ui) ${isOpen ? "rotate-180" : ""}`}
                    />
                  </button>
                  <div
                    id={panelId}
                    hidden={!isOpen}
                    className="absolute top-full left-0 w-72 pt-2"
                  >
                    <ul className={panelClass}>
                      {item.children.map((child) => (
                        <li key={child.href}>
                          <Link
                            href={child.href}
                            aria-current={
                              path === child.href ? "page" : undefined
                            }
                            onClick={() => show(null)}
                            className={itemClass}
                          >
                            <span className="block text-meta font-semibold">
                              {child.label}
                            </span>
                            {child.description ? (
                              <span className="block text-label text-muted">
                                {child.description}
                              </span>
                            ) : null}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              ) : null}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Reads the address, so it belongs inside <Suspense>. */
export function MainNav({ nav }: { nav: NavItem[] }) {
  return <MainNavView nav={nav} path={usePathname()} />;
}

/** Account links behind one control, for people who have several. */
export function AccountMenu({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const { open, show, root } = useMenu<HTMLDivElement>();
  const id = useId();
  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-expanded={open !== null}
        aria-controls={id}
        onClick={() => show(open === null ? "account" : null)}
        className="inline-flex min-h-control items-center gap-1 text-meta font-medium text-muted transition-colors duration-(--duration-micro) hover:text-text"
      >
        {label}
        <Icon
          name="chevron-down"
          className={`size-(--icon-sm) transition-transform duration-(--duration-ui) ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div
        id={id}
        hidden={open === null}
        onClick={(event) => {
          if ((event.target as HTMLElement).closest("a")) show(null);
        }}
        className={`absolute top-full right-0 mt-2 w-48 ${panelClass}`}
      >
        {children}
      </div>
    </div>
  );
}
