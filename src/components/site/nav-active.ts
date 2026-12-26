import type { SiteSettings } from "@/modules/cms/schema";

export type NavItem = SiteSettings["nav"][number];

const within = (path: string, href: string) =>
  href.startsWith("/") &&
  href !== "/" &&
  (path === href || path.startsWith(`${href}/`));

/**
 * Marks where the visitor is: the open page itself, or the group it belongs
 * to. Detail pages count as their list ("/artists/elvan" is in Artists).
 */
export function navState(item: NavItem, path: string | null) {
  if (path === null) return undefined;
  if (path === item.href) return "page" as const;
  return within(path, item.href) ||
    item.children.some((child) => within(path, child.href))
    ? ("true" as const)
    : undefined;
}
